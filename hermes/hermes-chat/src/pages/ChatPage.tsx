import { useEffect, useRef, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
    UserGroupIcon,
    ArrowLeft01Icon,
    Search01Icon,
    Add01Icon,
    Settings04Icon,
    InformationCircleIcon,
    Comment01Icon,
    CallIcon,
    Video01Icon,
} from "hugeicons-react";
import { useAuthStore } from "@/stores/auth.store";
import { useChatStore } from "@/stores/chat.store";
import { useMessageStore } from "@/stores/message.store";
import { useSocketStore } from "@/stores/socket.store";
import { usePresenceStore } from "@/stores/presence.store";
import { useUIStore } from "@/stores/ui.store";
import { useIsMobile } from "@/hooks/useMediaQuery";
import { ChatList } from "@/features/chat/ChatList";
import { ChatSearch } from "@/features/chat/ChatSearch";
import { MessageList } from "@/features/messages/MessageList";
import { MessageInput } from "@/features/messages/MessageInput";
import { CreateGroupModal } from "@/features/groups/CreateGroupModal";
import { Settings } from "@/features/settings/Settings";
import { Avatar } from "@/ui/Avatar/Avatar";
import { makeConversationId } from "@/utils/format";
import { fadeIn, slideInLeft, slideInRight } from "@/animations/variants";
import { APP_NAME } from "@/constants/app";
import styles from "./ChatPage.module.css";
import { HermesLogo } from "@/components/HermesLogo";

export default function ChatPage() {
    const { type, id } = useParams<{ type?: string; id?: string }>();
    const navigate = useNavigate();
    const user = useAuthStore((state) => state.user);
    const setActiveConv = useChatStore((state) => state.setActiveConv);
    const activeConv = useChatStore((state) =>
        state.activeConvId
            ? state.conversations.find((conversation) => conversation.id === state.activeConvId)
            : undefined,
    );
    const fetchMessages = useMessageStore((state) => state.fetchMessages);
    const subscribeToGroup = useSocketStore((state) => state.subscribeToGroup);
    const wsStatus = useSocketStore((state) => state.status);
    const isOnline = usePresenceStore((state) => state.isOnline);
    const isSidebarOpen = useUIStore((state) => state.isSidebarOpen);
    const setSidebarOpen = useUIStore((state) => state.setSidebarOpen);
    const isMobile = useIsMobile();

    const [showSettings, setShowSettings] = useState(false);
    const [createGroupOpen, setCreateGroupOpen] = useState(false);
    const abortRef = useRef<AbortController | null>(null);

    useEffect(() => {
        if (type && id) {
            const convId = makeConversationId(Number(id), type === "group");
            setActiveConv(convId);
        }
    }, [type, id, setActiveConv]);

    useEffect(() => {
        if (!activeConv || !user) return;
        abortRef.current?.abort();
        const ctrl = new AbortController();
        abortRef.current = ctrl;
        fetchMessages({
            convId: activeConv.id,
            senderId: user.id,
            receiverId: activeConv.partnerId,
            isGroup: Boolean(activeConv.isGroup),
            days: 7,
            signal: ctrl.signal,
        });
        if (activeConv.isGroup) subscribeToGroup(activeConv.partnerId);
        const p = activeConv.isGroup ? "group" : "user";
        navigate(`/chat/${p}/${activeConv.partnerId}`, { replace: true });
    }, [activeConv, user, fetchMessages, subscribeToGroup, navigate]);

    const partnerOnline =
        activeConv && !activeConv.isGroup
            ? isOnline(activeConv.partnerName)
            : false;

    const wsColor =
        wsStatus === "connected"
            ? "var(--success)"
            : wsStatus === "connecting"
              ? "var(--warning)"
              : "var(--text-muted)";

    const showSidebar = !isMobile || isSidebarOpen;

    return (
        <div className={styles.root}>
            {/* ── Sidebar ── */}
            <AnimatePresence initial={false}>
                {showSidebar && (
                    <motion.aside
                        className={styles.sidebar}
                        variants={isMobile ? slideInLeft : fadeIn}
                        initial="hidden"
                        animate="visible"
                        exit="exit"
                    >
                        {showSettings ? (
                            <>
                                <div className={styles.sidebarHeader}>
                                    <button
                                        className={styles.iconBtn}
                                        onClick={() => setShowSettings(false)}
                                        aria-label="Back"
                                    >
                                        <ArrowLeft01Icon size={17} />
                                    </button>
                                    <span
                                        style={{
                                            fontWeight: 600,
                                            fontSize: "var(--text-md)",
                                            letterSpacing: "-0.03em",
                                        }}
                                    >
                                        Settings
                                    </span>
                                    <div style={{ width: 30 }} />
                                </div>
                                <div style={{ flex: 1, overflowY: "auto" }}>
                                    <Settings />
                                </div>
                            </>
                        ) : (
                            <>
                                {/* Header */}
                                <div className={styles.sidebarHeader}>
                                    <div className={styles.sidebarBrand}>
                                        <HermesLogo/>
                                        {APP_NAME}
                                    </div>
                                    <div className={styles.sidebarActions}>
                                        <button
                                            className={styles.iconBtn}
                                            onClick={() =>
                                                setCreateGroupOpen(true)
                                            }
                                            title="New group"
                                            aria-label="Create group"
                                        >
                                            <Add01Icon size={17} />
                                        </button>
                                        <button
                                            className={styles.iconBtn}
                                            onClick={() =>
                                                setShowSettings(true)
                                            }
                                            title="Settings"
                                            aria-label="Settings"
                                        >
                                            <Settings04Icon size={17} />
                                        </button>
                                    </div>
                                </div>

                                {/* Search */}
                                <div className={styles.searchBox}>
                                    <ChatSearch
                                        onSelect={() =>
                                            isMobile && setSidebarOpen(false)
                                        }
                                    />
                                </div>

                                {/* List */}
                                <ChatList
                                    onSelect={() =>
                                        isMobile && setSidebarOpen(false)
                                    }
                                />

                                {/* User footer */}
                                {user && (
                                    <div className={styles.sidebarFooter}>
                                        <div className={styles.userProfile}>
                                            <Avatar
                                                name={user.username}
                                                size="sm"
                                                online
                                            />
                                            <div className={styles.userInfo}>
                                                <div
                                                    className={styles.userName}
                                                >
                                                    {user.username}
                                                </div>
                                                <div
                                                    className={styles.userEmail}
                                                >
                                                    {user.email}
                                                </div>
                                            </div>
                                            <div
                                                title={`WS: ${wsStatus}`}
                                                style={{
                                                    width: 7,
                                                    height: 7,
                                                    borderRadius: "50%",
                                                    background: wsColor,
                                                    flexShrink: 0,
                                                    boxShadow:
                                                        wsStatus === "connected"
                                                            ? "0 0 5px var(--success)"
                                                            : "none",
                                                    transition:
                                                        "background 0.3s",
                                                }}
                                            />
                                        </div>
                                    </div>
                                )}
                            </>
                        )}
                    </motion.aside>
                )}
            </AnimatePresence>

            {/* ── Main ── */}
            <main className={styles.main}>
                {activeConv ? (
                    <motion.div
                        className={styles.chatArea}
                        key={activeConv.id}
                        variants={slideInRight}
                        initial="hidden"
                        animate="visible"
                    >
                        {/* Header */}
                        <div className={styles.chatHeader}>
                            {isMobile && (
                                <button
                                    className={styles.iconBtn}
                                    onClick={() => {
                                        setActiveConv(null);
                                        setSidebarOpen(true);
                                    }}
                                    aria-label="Back"
                                >
                                    <ArrowLeft01Icon size={19} />
                                </button>
                            )}

                            <Avatar
                                name={activeConv.partnerName}
                                size="sm"
                                online={
                                    !activeConv.isGroup
                                        ? partnerOnline
                                        : undefined
                                }
                            />

                            <div className={styles.chatHeaderInfo}>
                                <div className={styles.chatHeaderName}>
                                    {activeConv.isGroup && (
                                        <UserGroupIcon
                                            size={13}
                                            style={{
                                                color: "var(--text-muted)",
                                                flexShrink: 0,
                                            }}
                                        />
                                    )}
                                    {activeConv.partnerName}
                                </div>
                                <div className={styles.chatHeaderStatus}>
                                    {activeConv.isGroup ? (
                                        <span>Group chat</span>
                                    ) : partnerOnline ? (
                                        <>
                                            <div className={styles.onlineDot} />
                                            <span
                                                style={{
                                                    color: "var(--success)",
                                                }}
                                            >
                                                Online
                                            </span>
                                        </>
                                    ) : (
                                        <span>Offline</span>
                                    )}
                                </div>
                            </div>

                            <div className={styles.chatHeaderActions}>
                                <button
                                    className={styles.iconBtn}
                                    aria-label="Voice call"
                                    title="Voice call"
                                >
                                    <CallIcon size={17} />
                                </button>
                                <button
                                    className={styles.iconBtn}
                                    aria-label="Video call"
                                    title="Video call"
                                >
                                    <Video01Icon size={17} />
                                </button>
                                <button
                                    className={styles.iconBtn}
                                    aria-label="Search"
                                    title="Search"
                                >
                                    <Search01Icon size={17} />
                                </button>
                                <button
                                    className={styles.iconBtn}
                                    aria-label="Info"
                                    title="Info"
                                >
                                    <InformationCircleIcon size={17} />
                                </button>
                            </div>
                        </div>

                        {/* Messages */}
                        <MessageList
                            convId={activeConv.id}
                            isGroup={activeConv.isGroup}
                            typing={activeConv.typing}
                            typingName={activeConv.partnerName}
                        />

                        {/* Input */}
                        <MessageInput
                            receiverId={activeConv.partnerId}
                            isGroup={activeConv.isGroup}
                        />
                    </motion.div>
                ) : (
                    <motion.div
                        className={styles.emptyChatArea}
                        variants={fadeIn}
                        initial="hidden"
                        animate="visible"
                    >
                        <div className={styles.hermesBrand}>
                            <h1 className={styles.hermesTitle}>{APP_NAME}</h1>
                            <p className={styles.hermesSubtitle}>
                                Search for a user or select a conversation to
                                begin.
                            </p>
                            <div className={styles.hermesHint}>
                                <Comment01Icon size={11} />
                                Press <kbd>/</kbd> to search
                            </div>
                        </div>
                    </motion.div>
                )}
            </main>

            <CreateGroupModal
                isOpen={createGroupOpen}
                onClose={() => setCreateGroupOpen(false)}
            />
        </div>
    );
}
