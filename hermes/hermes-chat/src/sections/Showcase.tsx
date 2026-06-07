import { useRef } from "react";
import { motion, useInView } from "framer-motion";
import { ChatMockPreview } from "@/components/ChatMockPreview";
import styles from "./Showcase.module.css";

const STATS = [
  { val: "<50ms",   label: "Message delivery"   },
  { val: "10s",     label: "Heartbeat interval"  },
  { val: "99.9%",   label: "Uptime target"       },
  { val: "0 data",  label: "Sold to advertisers" },
];

export function Showcase() {
  const ref    = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-80px" });

  return (
    <section id="showcase" className={styles.section}>
      <div className={styles.bg} aria-hidden />
      {/* <div className={styles.bgBorder} aria-hidden /> */}

      <div className={styles.container}>
        <div ref={ref} className={styles.header}>
          <motion.span
            className={styles.eyebrow}
            initial={{ opacity: 0, y: 10 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.4 }}
          >
            See it live
          </motion.span>
          <motion.h2
            className={styles.heading}
            initial={{ opacity: 0, y: 16 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.5, delay: 0.07 }}
          >
            It looks this good{" "}
            <span style={{
              background: "var(--gradient-blue)",
              WebkitBackgroundClip: "text",
              backgroundClip: "text",
              color: "transparent",
            }}>
              every time.
            </span>
          </motion.h2>
          <motion.p
            className={styles.sub}
            initial={{ opacity: 0, y: 12 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.45, delay: 0.14 }}
          >
            A fully functional preview of Hermes — live animations, real conversations, and real-time typing included.
          </motion.p>
        </div>

        <motion.div
          className={styles.frame}
          initial={{ opacity: 0, y: 32, scale: 0.97 }}
          animate={inView ? { opacity: 1, y: 0, scale: 1 } : {}}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1], delay: 0.15 }}
        >
          <div className={styles.frameGlow} aria-hidden />
          <div className={styles.frameInner}>
            {/* Browser chrome */}
            <div className={styles.browserChrome}>
              <div className={styles.dots}>
                <span className={`${styles.dot} ${styles.dotRed}`} />
                <span className={`${styles.dot} ${styles.dotYellow}`} />
                <span className={`${styles.dot} ${styles.dotGreen}`} />
              </div>
              <div className={styles.urlBar}>
                <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="#22c55e" strokeWidth="2" strokeLinecap="round">
                  <rect x="3" y="11" width="18" height="11" rx="2"/>
                  <path d="M7 11V7a5 5 0 0110 0v4"/>
                </svg>
                <span className={styles.urlText}>app.hermes.chat</span>
              </div>
            </div>
            <ChatMockPreview />
          </div>
        </motion.div>

        {/* Stats */}
        <div className={styles.statsRow}>
          {STATS.map((s, i) => (
            <motion.div
              key={s.val}
              className={styles.stat}
              initial={{ opacity: 0, y: 16 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.4, delay: 0.3 + i * 0.07 }}
            >
              <div className={styles.statVal}>{s.val}</div>
              <div className={styles.statLabel}>{s.label}</div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}