import { useRef, useEffect } from "react";
import { motion } from "framer-motion";
import gsap from "gsap";
import { ChatMockPreview } from "@/components/ChatMockPreview";
import styles from "./Hero.module.css";

const PILLS = ["Free forever", "No ads, ever", "Private by default", "Open source"];

export function Hero() {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!containerRef.current) return;
    gsap.from(containerRef.current, { opacity: 0, duration: 0.1 });
  }, []);

  const stagger = {
    hidden: { opacity: 0, y: 28 },
    show:   { opacity: 1, y: 0 },
  };

  return (
    <section className={styles.section} id="hero" aria-label="Hero">
      {/* Background */}
      <div className={styles.glowBlue} aria-hidden />
      <div className={styles.glowPurple} aria-hidden />

      <div className={styles.container} ref={containerRef} >
        <div className={styles.grid}>

          {/* Left */}
          <motion.div
            className={styles.left}
            initial="hidden"
            animate="show"
            variants={{ show: { transition: { staggerChildren: 0.1 } } }}
          >
            <motion.div className={styles.badge} variants={stagger}>
              <span className={styles.badgeDot} />
              Open source on GitHub
            </motion.div>

            <motion.h1 className={styles.headline} variants={stagger}>
              Chat that feels
              <br />
              <span className={styles.gradientText}>truly alive.</span>
            </motion.h1>

            <motion.p className={styles.sub} variants={stagger}>
              Stay close to the people you care about.
              Messages appear the moment they're sent — beautifully designed,
              completely private, and free forever.
            </motion.p>

            <motion.div className={styles.ctaRow} variants={stagger}>
              <a href="/signup" className={styles.btnPrimary}>
                Start chatting free
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M5 12h14M12 5l7 7-7 7"/>
                </svg>
              </a>
              <a href="https://github.com/Raunak7888/Hermes" target="_blank" rel="noopener noreferrer" className={styles.btnSecondary}>
                <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 2C6.477 2 2 6.477 2 12c0 4.42 2.87 8.17 6.84 9.5.5.08.66-.23.66-.5v-1.69c-2.77.6-3.36-1.34-3.36-1.34-.46-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.87 1.52 2.34 1.07 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.92 0-1.11.38-2 1.03-2.71-.1-.25-.45-1.29.1-2.64 0 0 .84-.27 2.75 1.02.79-.22 1.65-.33 2.5-.33.85 0 1.71.11 2.5.33 1.91-1.29 2.75-1.02 2.75-1.02.55 1.35.2 2.39.1 2.64.65.71 1.03 1.6 1.03 2.71 0 3.82-2.34 4.66-4.57 4.91.36.31.69.92.69 1.85V21c0 .27.16.59.67.5C19.14 20.16 22 16.42 22 12A10 10 0 0012 2z"/>
                </svg>
                View source
              </a>
            </motion.div>

            <motion.div className={styles.pills} variants={stagger}>
              {PILLS.map(p => (
                <span key={p} className={styles.pill}>{p}</span>
              ))}
            </motion.div>
          </motion.div>

          {/* Right – Mockup */}
          <motion.div
            className={styles.right}
            initial={{ opacity: 0, x: 32 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1], delay: 0.12 }}
          >
            <div className={styles.mockupGlow} aria-hidden />

            <motion.div
              className={styles.mockupWrap}
              animate={{ y: [0, -8, 0] }}
              transition={{ duration: 6, ease: "easeInOut", repeat: Infinity }}
            >
              <ChatMockPreview />
            </motion.div>

            {/* Floating pills */}
            <motion.div
              className={`${styles.floatPill} ${styles.floatPillBL}`}
              animate={{ y: [0, -5, 0] }}
              transition={{ duration: 4.5, ease: "easeInOut", repeat: Infinity, delay: 0.8 }}
            >
              <span className={styles.onlineDot} />
              <span className={styles.floatPillText}>3 friends online</span>
            </motion.div>

            <motion.div
              className={`${styles.floatPill} ${styles.floatPillTR}`}
              animate={{ y: [0, -6, 0] }}
              transition={{ duration: 5, ease: "easeInOut", repeat: Infinity, delay: 0.4 }}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#f59e0b" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="11" width="18" height="11" rx="2"/>
                <path d="M7 11V7a5 5 0 0110 0v4"/>
              </svg>
              <span className={styles.floatPillText} style={{ color: "#f59e0b" }}>End-to-end encrypted</span>
            </motion.div>
          </motion.div>
        </div>

        {/* Scroll cue */}
        <motion.div
          className={styles.scrollCue}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.2, duration: 0.5 }}
        >
          <button
            className={styles.scrollBtn}
            onClick={() => document.getElementById("features")?.scrollIntoView({ behavior: "smooth" })}
            aria-label="Scroll to features"
          >
            <span className={styles.scrollLabel}>Explore</span>
            <motion.div
              animate={{ y: [0, 5, 0] }}
              transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M6 9l6 6 6-6"/>
              </svg>
            </motion.div>
          </button>
        </motion.div>
      </div>
    </section>
  );
}