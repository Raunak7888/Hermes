import { Client, type StompSubscription, type IMessage } from "@stomp/stompjs";
import SockJS from "sockjs-client";
import { WS_URL } from "@/constants/api";
import { HEARTBEAT_MS, WS_DESTINATIONS, WS_TOPICS } from "@/constants/app";
import { TOKEN_KEY } from "@/constants/app";

type MessageHandler = (msg: IMessage) => void;

interface SocketCallbacks {
  onConnect?: () => void;
  onDisconnect?: () => void;
  onError?: (err: unknown) => void;
  onPrivateMessage?: MessageHandler;
  onAck?: MessageHandler;
  onGroupMessage?: (groupId: number, msg: IMessage) => void;
  // Fix: removed separate onGroupAck — group acks now arrive on the same ACK topic
  onGroupJoin?: MessageHandler;  // Fix: new — notified when added to a group
  onStatus?: MessageHandler;
}

class SocketService {
  private client: Client | null = null;
  private subscriptions: Map<string, StompSubscription> = new Map();
  private userId: number | null = null;
  private callbacks: SocketCallbacks = {};
  private groupSubs: Map<number, StompSubscription> = new Map();
  private isActivating = false;
  private pendingGroupIds: Set<number> = new Set();

  connect(userId: number, callbacks: SocketCallbacks) {
    if (
      (this.client?.connected || this.isActivating) &&
      this.userId === userId
    ) {
      this.callbacks = callbacks;
      return;
    }

    if (this.client && this.userId !== userId) {
      this.disconnect();
    }

    this.userId = userId;
    this.callbacks = callbacks;

    const token = localStorage.getItem(TOKEN_KEY);
    if (!token) return;

    this.isActivating = true;
    this.client = new Client({
      webSocketFactory: () => new SockJS(WS_URL) as WebSocket,

      connectHeaders: {
        Authorization: `Bearer ${token}`,
      },

      heartbeatIncoming: HEARTBEAT_MS,
      heartbeatOutgoing: HEARTBEAT_MS,
      reconnectDelay: 3000,

      onConnect: () => {
        this.isActivating = false;
        this.clearSubscriptions();
        this.setupSubscriptions(userId);
        const pending = [...this.pendingGroupIds];
        this.pendingGroupIds.clear();
        pending.forEach(gid => this.subscribeToGroup(gid));
        callbacks.onConnect?.();
      },

      onDisconnect: () => {
        this.isActivating = false;
        this.groupSubs.forEach((_, gid) => this.pendingGroupIds.add(gid));
        this.clearSubscriptions();
        callbacks.onDisconnect?.();
      },

      onStompError: (frame) => {
        this.isActivating = false;
        callbacks.onError?.(frame);
      },

      onWebSocketError: (err) => {
        this.isActivating = false;
        callbacks.onError?.(err);
      },
    });

    this.client.activate();
  }

  private clearSubscriptions() {
    this.subscriptions.forEach((sub) => {
      try { sub.unsubscribe(); } catch { /* ignore */ }
    });
    this.subscriptions.clear();
    this.groupSubs.forEach((sub) => {
      try { sub.unsubscribe(); } catch { /* ignore */ }
    });
    this.groupSubs.clear();
  }

  private setupSubscriptions(userId: number) {
    const client = this.client;
    if (!client?.connected) return;

    // Private messages
    const privateSub = client.subscribe(WS_TOPICS.PRIVATE(userId), (msg) =>
      this.callbacks.onPrivateMessage?.(msg),
    );
    this.subscriptions.set("private", privateSub);

    // Fix: single ACK subscription covers both private and group acks
    const ackSub = client.subscribe(WS_TOPICS.ACK(userId), (msg) =>
      this.callbacks.onAck?.(msg),
    );
    this.subscriptions.set("ack", ackSub);

    // Fix: dedicated group-join notification topic
    const groupJoinSub = client.subscribe(
      WS_TOPICS.GROUP_JOIN(userId),
      (msg) => this.callbacks.onGroupJoin?.(msg),
    );
    this.subscriptions.set("groupJoin", groupJoinSub);

    // Presence
    const statusSub = client.subscribe(WS_TOPICS.STATUS, (msg) =>
      this.callbacks.onStatus?.(msg),
    );
    this.subscriptions.set("status", statusSub);
  }

  subscribeToGroup(groupId: number) {
    if (!this.client?.connected) {
      this.pendingGroupIds.add(groupId);
      return;
    }
    if (this.groupSubs.has(groupId)) return;
    const sub = this.client.subscribe(WS_TOPICS.GROUP(groupId), (msg) =>
      this.callbacks.onGroupMessage?.(groupId, msg),
    );
    this.groupSubs.set(groupId, sub);
  }

  unsubscribeFromGroup(groupId: number) {
    const sub = this.groupSubs.get(groupId);
    if (sub) {
      try { sub.unsubscribe(); } catch { /* ignore */ }
      this.groupSubs.delete(groupId);
    }
    this.pendingGroupIds.delete(groupId);
  }

  sendMessage(payload: object, destination: string) {
    if (!this.client?.connected) throw new Error("Not connected");
    this.client.publish({
      destination,
      body: JSON.stringify(payload),
    });
  }

  sendPrivateMessage(payload: {
    senderId: number;
    receiverId: number;
    content: string;
    tempId: number;
  }) {
    this.sendMessage(payload, WS_DESTINATIONS.SEND_MESSAGE);
  }

  sendGroupMessage(payload: {
    content: string;
    senderId: number;
    groupId: number;
    tempId: number;
  }) {
    this.sendMessage(payload, WS_DESTINATIONS.GROUP_MESSAGE);
  }

  sendImage(payload: object) {
    this.sendMessage(payload, WS_DESTINATIONS.SEND_IMAGE);
  }

  updateStatus(userId: number) {
    if (!this.client?.connected) return;
    this.sendMessage({ userId }, WS_DESTINATIONS.STATUS_UPDATE);
  }

  disconnect() {
    this.isActivating = false;
    this.pendingGroupIds.clear();
    this.clearSubscriptions();
    this.client?.deactivate();
    this.client = null;
    this.userId = null;
  }

  get isConnected() {
    return this.client?.connected ?? false;
  }
}

export const socketService = new SocketService();