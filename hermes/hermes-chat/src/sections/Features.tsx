import { useRef } from "react";
import { motion, useInView } from "framer-motion";
import styles from "./Features.module.css";

const FEATURES = [
  {
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
        <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round"/>
        <path d="M8 10h.01M12 10h.01M16 10h.01" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
      </svg>
    ),
    title:    "Messages appear instantly",
    subtitle: "Real-time · WebSocket",
    desc:     "Your words arrive the moment you hit send. No refreshing, no lag — just a conversation that flows naturally, like you're in the same room.",
    color:    "#0070f3",
  },
  {
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
        <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/>
        <circle cx="9" cy="7" r="4" stroke="currentColor" strokeWidth="1.6"/>
        <path d="M23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/>
      </svg>
    ),
    title:    "Bring everyone together",
    subtitle: "Groups · Roles",
    desc:     "Create group spaces for friends, family, or teams. Add people, assign admins, and see exactly who's online — all in one place.",
    color:    "#7928ca",
  },
  {
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
        <rect x="3" y="3" width="18" height="18" rx="2" stroke="currentColor" strokeWidth="1.6"/>
        <circle cx="8.5" cy="8.5" r="1.5" fill="currentColor"/>
        <path d="M21 15l-5-5L5 21" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/>
      </svg>
    ),
    title:    "Share anything, beautifully",
    subtitle: "Photos · Files · Preview",
    desc:     "Drop in photos and images with a tap. They load instantly right inside the chat, no app-switching required.",
    color:    "#22c55e",
  },
  {
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
        <rect x="3" y="11" width="18" height="11" rx="2" stroke="currentColor" strokeWidth="1.6"/>
        <path d="M7 11V7a5 5 0 0110 0v4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/>
        <circle cx="12" cy="16" r="1" fill="currentColor"/>
      </svg>
    ),
    title:    "Private by design",
    subtitle: "Encrypted · Secure",
    desc:     "Your conversations stay between you. End-to-end encryption keys, Google Sign-In, and email verification — security that just works.",
    color:    "#f59e0b",
  },
  {
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
        <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.6"/>
        <circle cx="12" cy="12" r="3" fill="currentColor" opacity="0.4"/>
        <path d="M12 3v3M12 18v3M3 12h3M18 12h3" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" opacity="0.35"/>
      </svg>
    ),
    title:    "Always know who's around",
    subtitle: "Online status · Typing",
    desc:     "See when friends are active, watch the typing bubble appear in real time, and never wonder if your message was seen.",
    color:    "#22c55e",
  },
  {
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
        <path d="M21 21l-4.35-4.35M17 11A6 6 0 115 11a6 6 0 0112 0z" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/>
      </svg>
    ),
    title:    "Find anyone, instantly",
    subtitle: "Search · Filters · Pins",
    desc:     "Search conversations, filter by unread or groups, pin your most important chats, and see double ticks when your message lands.",
    color:    "#f59e0b",
  },
];

function Card({ f, i }: { f: typeof FEATURES[0]; i: number }) {
  const ref   = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-60px" });

  return (
    <motion.div
      ref={ref}
      className={styles.card}
      initial={{ opacity: 0, y: 28 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1], delay: i * 0.07 }}
    >
      <div
        className={styles.cardGlow}
        style={{ background: `radial-gradient(ellipse 70% 60% at 20% 20%, ${f.color}12, transparent)` }}
      />
      <div
        className={styles.iconWrap}
        style={{ background: `${f.color}18`, border: `1px solid ${f.color}28`, color: f.color }}
      >
        {f.icon}
      </div>
      <div className={styles.content}>
        <h3 className={styles.title}>{f.title}</h3>
        <p className={styles.subtitle}>{f.subtitle}</p>
        <p className={styles.desc}>{f.desc}</p>
      </div>
      <div
        className={styles.cardAccent}
        style={{ background: `linear-gradient(90deg, transparent, ${f.color}70, transparent)` }}
      />
    </motion.div>
  );
}

export function Features() {
  const headerRef  = useRef<HTMLDivElement>(null);
  const headerView = useInView(headerRef, { once: true, margin: "-80px" });

  return (
    <section id="features" className={styles.section}>
      <div className={styles.container}>
        <div ref={headerRef} className={styles.header}>
          <motion.p
            className={styles.eyebrow}
            initial={{ opacity: 0, y: 10 }}
            animate={headerView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.4 }}
          >
            <span className={styles.eyebrowDot} />
            Everything you need
          </motion.p>
          <motion.h2
            className={styles.heading}
            initial={{ opacity: 0, y: 16 }}
            animate={headerView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.5, delay: 0.07 }}
          >
            Chat the way it{" "}
            <span style={{
              background: "var(--gradient-brand)",
              WebkitBackgroundClip: "text",
              backgroundClip: "text",
              color: "transparent",
            }}>
              should feel
            </span>
          </motion.h2>
          <motion.p
            className={styles.sub}
            initial={{ opacity: 0, y: 12 }}
            animate={headerView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.45, delay: 0.13 }}
          >
            Every feature built from the ground up — no compromises, no subscriptions, no tracking.
          </motion.p>
        </div>

        <div className={styles.grid}>
          {FEATURES.map((f, i) => <Card key={f.title} f={f} i={i} />)}
        </div>
      </div>
    </section>
  );
}