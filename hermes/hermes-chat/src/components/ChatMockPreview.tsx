import { useEffect, useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import styles from "./ChatMock.module.css";
import { HermesLogo } from "./HermesLogo";

interface Msg  { id: number; content: string; isOwn: boolean; sender: string; status?: "sent"|"read"; time: string; isFile?: boolean; }
interface Conv { id: number; name: string; lastMsg: string; time: string; unread: number; online: boolean; color: string; }

const CONVOS: Conv[] = [
  { id:1, name:"Alex Chen",    lastMsg:"Sounds good! 👍",  time:"2m",  unread:2, online:true,  color:"#0070f3" },
  { id:2, name:"Team Alpha",   lastMsg:"Meeting at 3pm",   time:"5m",  unread:0, online:false, color:"#7928ca" },
  { id:3, name:"Sarah Kim",    lastMsg:"Check the file 📎",time:"12m", unread:1, online:true,  color:"#22c55e" },
  { id:4, name:"Dev Channel",  lastMsg:"PR merged ✅",     time:"1h",  unread:0, online:false, color:"#f59e0b" },
  { id:5, name:"Priya Nair",   lastMsg:"On my way!",       time:"2h",  unread:0, online:true,  color:"#ff0080" },
];

const MESSAGES: Msg[] = [
  { id:1, content:"Hey! Did you review the new design?",  isOwn:false, sender:"Alex Chen", time:"2:41 PM", status:"read"  },
  { id:2, content:"Yes, looks great! Love the dark mode.", isOwn:true,  sender:"You",       time:"2:42 PM", status:"read"  },
  { id:3, content:"Can you share the updated file?",       isOwn:false, sender:"Alex Chen", time:"2:43 PM", status:"read"  },
  { id:4, content:"",                                      isOwn:true,  sender:"You",       time:"2:44 PM", status:"read", isFile:true },
  { id:5, content:"Perfect. Shipping this today 🚀",       isOwn:false, sender:"Alex Chen", time:"2:45 PM", status:"read"  },
  { id:6, content:"Sounds good! 👍",                       isOwn:true,  sender:"You",       time:"2:46 PM", status:"sent"  },
];

function initials(name: string) {
  return name.split(" ").map(w => w[0]).join("").slice(0,2).toUpperCase();
}

function Avatar({ name, color, size=28, online }: { name:string; color:string; size?:number; online?:boolean }) {
  return (
    <div className={styles.avatarWrap} style={{ width:size, height:size }}>
      <div className={styles.avatarCircle} style={{ width:size, height:size, background:color, fontSize:size*0.36 }}>
        {initials(name)}
      </div>
      {online !== undefined && (
        <span
          className={styles.statusDot}
          style={{
            width:  size * 0.28,
            height: size * 0.28,
            background: online ? "#22c55e" : "rgba(90,90,90,0.5)",
            boxShadow: online ? "0 0 4px rgba(34,197,94,0.5)" : "none",
          }}
        />
      )}
    </div>
  );
}

function DoubleCheck({ read }: { read?: boolean }) {
  const c = read ? "#22c55e" : "#5a5a5a";
  return (
    <svg width="13" height="9" viewBox="0 0 13 9" fill="none">
      <path d="M1 4.5L4 7.5L8.5 2"  stroke={c} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M5 4.5L8 7.5L12.5 2" stroke={c} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" opacity="0.7"/>
    </svg>
  );
}

export function ChatMockPreview() {
  const [activeConvo, setActiveConvo] = useState(0);
  const [visibleMsgs, setVisibleMsgs] = useState(3);
  const [typing,      setTyping]      = useState(false);
  const messagesRef = useRef<HTMLDivElement>(null);

  // Replay message sequence
  useEffect(() => {
    if (visibleMsgs >= MESSAGES.length) return;
    const t = setTimeout(() => {
      const nextIsOwn = MESSAGES[visibleMsgs]?.isOwn;
      if (!nextIsOwn) setTyping(true);
      const wait = nextIsOwn ? 400 : 1000;
      const t2 = setTimeout(() => {
        setTyping(false);
        setVisibleMsgs(p => p + 1);
      }, wait);
      return () => clearTimeout(t2);
    }, 1800);
    return () => clearTimeout(t);
  }, [visibleMsgs]);

  // Auto-scroll
  useEffect(() => {
    const messages = messagesRef.current;
    if (!messages) return;

    messages.scrollTo({
      top: messages.scrollHeight,
      behavior: "smooth",
    });
  }, [visibleMsgs, typing]);

  // Rotate active convo
  useEffect(() => {
    const t = setInterval(() => setActiveConvo(p => (p + 1) % CONVOS.length), 4500);
    return () => clearInterval(t);
  }, []);

  const convo = CONVOS[activeConvo];

  return (
    <div className={styles.chatMock}>
      <div className={styles.layout}>

        {/* Sidebar */}
        <div className={styles.sidebar}>
          <div className={styles.sidebarHead}>
            <HermesLogo size={20} />
            <span className={styles.sidebarTitle}>Hermes</span>
            <span className={styles.pulse} />
          </div>
          <div className={styles.searchBar}>
            <div className={styles.searchInner}>
              <svg width="10" height="10" viewBox="0 0 16 16" fill="none">
                <circle cx="7" cy="7" r="5" stroke="#5a5a5a" strokeWidth="1.4"/>
                <path d="M11 11L14 14" stroke="#5a5a5a" strokeWidth="1.4" strokeLinecap="round"/>
              </svg>
              <span className={styles.searchText}>Search...</span>
            </div>
          </div>
          <div className={styles.convoList}>
            {CONVOS.map((c, idx) => (
              <button
                key={c.id}
                className={`${styles.convoItem} ${activeConvo === idx ? styles.convoItemActive : ""}`}
                onClick={() => setActiveConvo(idx)}
              >
                <Avatar name={c.name} color={c.color} size={28} online={c.online} />
                <div className={styles.convoMeta}>
                  <div className={styles.convoTop}>
                    <span className={styles.convoName}>{c.name}</span>
                    <span className={styles.convoTime}>{c.time}</span>
                  </div>
                  <div className={styles.convoBot}>
                    <span className={styles.convoMsg}>{c.lastMsg}</span>
                    {c.unread > 0 && <span className={styles.badge}>{c.unread}</span>}
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Chat window */}
        <div className={styles.chatWindow}>
          {/* Header */}
          <div className={styles.chatHead}>
            <Avatar name={convo.name} color={convo.color} size={26} online={convo.online} />
            <div className={styles.headMeta}>
              <div className={styles.headName}>{convo.name}</div>
              <div className={`${styles.headStatus} ${convo.online ? styles.online : styles.offline}`}>
                {convo.online ? "Online" : "Offline"}
              </div>
            </div>
            <div className={styles.headIcons}>
              {[
                <svg key="s" width="13" height="13" viewBox="0 0 16 16" fill="none"><circle cx="7" cy="7" r="5" stroke="#5a5a5a" strokeWidth="1.3"/><path d="M11 11L14 14" stroke="#5a5a5a" strokeWidth="1.3" strokeLinecap="round"/></svg>,
                <svg key="i" width="13" height="13" viewBox="0 0 16 16" fill="none"><circle cx="8" cy="8" r="6" stroke="#5a5a5a" strokeWidth="1.3"/><path d="M8 7v4" stroke="#5a5a5a" strokeWidth="1.3" strokeLinecap="round"/><circle cx="8" cy="5" r="0.7" fill="#5a5a5a"/></svg>,
              ].map((icon, i) => (
                <div key={i} className={styles.iconBtn}>{icon}</div>
              ))}
            </div>
          </div>

          {/* Messages */}
          <div className={styles.messages} ref={messagesRef}>
            <div className={styles.dateSep}>
              <div className={styles.sepLine} />
              <span className={styles.sepTag}>Today</span>
              <div className={styles.sepLine} />
            </div>

            {MESSAGES.slice(0, visibleMsgs).map(msg => (
              <motion.div
                key={msg.id}
                className={`${styles.msgRow} ${msg.isOwn ? styles.own : styles.other}`}
                initial={{ opacity:0, y:6, scale:0.97 }}
                animate={{ opacity:1, y:0,  scale:1    }}
                transition={{ duration:0.2, ease:[0.16,1,0.3,1] }}
              >
                {!msg.isOwn && (
                  <Avatar name={msg.sender} color={CONVOS[activeConvo].color} size={22} />
                )}
                <div className={`${styles.msgCol} ${msg.isOwn ? styles.colOwn : styles.colOther}`}>
                  {msg.isFile ? (
                    <div className={styles.fileBubble}>
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                        <rect x="4" y="2" width="12" height="16" rx="2" stroke="#5a5a5a" strokeWidth="1.4"/>
                        <path d="M8 8h6M8 11h4" stroke="#5a5a5a" strokeWidth="1.4" strokeLinecap="round"/>
                        <path d="M14 2v4a1 1 0 001 1h4" stroke="#5a5a5a" strokeWidth="1.4" strokeLinecap="round"/>
                      </svg>
                      <span className={styles.fileName}>design_v2.png</span>
                    </div>
                  ) : (
                    <div className={msg.isOwn ? styles.bubbleOwn : styles.bubbleOther}>
                      {msg.content}
                    </div>
                  )}
                  <div className={`${styles.metaRow} ${msg.isOwn ? styles.metaRowRev : ""}`}>
                    <span className={styles.metaTime}>{msg.time}</span>
                    {msg.isOwn && <DoubleCheck read={msg.status === "read"} />}
                  </div>
                </div>
              </motion.div>
            ))}

            <AnimatePresence>
              {typing && (
                <motion.div
                  className={`${styles.msgRow} ${styles.other}`}
                  initial={{ opacity:0, y:4 }}
                  animate={{ opacity:1, y:0 }}
                  exit={{ opacity:0, y:4 }}
                  transition={{ duration:0.15 }}
                >
                  <Avatar name="Alex Chen" color={CONVOS[0].color} size={22} />
                  <div className={styles.typingBubble}>
                    {[0, 0.15, 0.3].map((d, i) => (
                      <span
                        key={i}
                        className={styles.typingDot}
                        style={{ animation:`typing-bounce 1.2s ease-in-out ${d}s infinite` }}
                      />
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Input */}
          <div className={styles.inputBar}>
            <button className={styles.attachBtn} aria-label="Attach file">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none">
                <path d="M21.44 11.05L12.25 20.24a5.5 5.5 0 01-7.78-7.78L14.2 2.72A3.5 3.5 0 1119.15 7.7l-9.73 9.72a1.5 1.5 0 01-2.12-2.12L17 5.59" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </button>
            <div className={styles.inputMock}>
              <span className={styles.placeholder}>Message {convo.name}…</span>
            </div>
            <button className={styles.sendBtn} aria-label="Send">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none">
                <path d="M22 2L11 13M22 2L15 22L11 13L2 9L22 2Z" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </button>
          </div>
        </div>

      </div>

      {/* Typing dot keyframe */}
      <style>{`
        @keyframes typing-bounce {
          0%,80%,100% { transform: translateY(0); opacity:.5; }
          40%          { transform: translateY(-5px); opacity:1; }
        }
      `}</style>
    </div>
  );
}
