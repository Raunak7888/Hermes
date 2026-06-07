import { useRef } from "react";
import { motion, useInView } from "framer-motion";
import styles from "./CTA.module.css";

export function CTA() {
  const ref    = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-80px" });

  return (
    <section id="cta" className={styles.section}>
      <div className={styles.bg} aria-hidden />
      <div className={styles.container}>
        <motion.div
          ref={ref}
          className={styles.inner}
          initial={{ opacity: 0, y: 32 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
        >
          <motion.div
            className={styles.badge}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={inView ? { opacity: 1, scale: 1 } : {}}
            transition={{ duration: 0.4, delay: 0.1 }}
          >
            <span className={styles.badgeDot} />
            Free & open source forever
          </motion.div>

          <motion.h2
            className={styles.heading}
            initial={{ opacity: 0, y: 20 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1], delay: 0.08 }}
          >
            Start chatting{" "}
            <span style={{
              background: "var(--gradient-brand)",
              WebkitBackgroundClip: "text",
              backgroundClip: "text",
              color: "transparent",
            }}>
              right now.
            </span>
          </motion.h2>

          <motion.p
            className={styles.sub}
            initial={{ opacity: 0, y: 14 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.55, delay: 0.16 }}
          >
            Sign up in seconds, or spin up your own instance with Docker Compose in under 5 minutes. No card required, no limits.
          </motion.p>

          <motion.div
            className={styles.ctaRow}
            initial={{ opacity: 0, y: 12 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.5, delay: 0.22 }}
          >
            <a href="/signup" className={styles.btnPrimary}>
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 4v16m8-8H4"/>
              </svg>
              Create free account
            </a>
            <a href="https://github.com/Raunak7888/Hermes" target="_blank" rel="noopener noreferrer" className={styles.btnSecondary}>
              <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 2C6.477 2 2 6.477 2 12c0 4.42 2.87 8.17 6.84 9.5.5.08.66-.23.66-.5v-1.69c-2.77.6-3.36-1.34-3.36-1.34-.46-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.87 1.52 2.34 1.07 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.92 0-1.11.38-2 1.03-2.71-.1-.25-.45-1.29.1-2.64 0 0 .84-.27 2.75 1.02.79-.22 1.65-.33 2.5-.33.85 0 1.71.11 2.5.33 1.91-1.29 2.75-1.02 2.75-1.02.55 1.35.2 2.39.1 2.64.65.71 1.03 1.6 1.03 2.71 0 3.82-2.34 4.66-4.57 4.91.36.31.69.92.69 1.85V21c0 .27.16.59.67.5C19.14 20.16 22 16.42 22 12A10 10 0 0012 2z"/>
              </svg>
              View on GitHub
            </a>
          </motion.div>

          {/* Quick-start snippet */}
          <motion.div
            className={styles.codeCard}
            initial={{ opacity: 0, y: 16 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.5, delay: 0.3 }}
          >
            <div className={styles.codeMeta}>
              <span className={styles.codeDot} style={{ background: "#ef4444" }} />
              <span className={styles.codeDot} style={{ background: "#f59e0b" }} />
              <span className={styles.codeDot} style={{ background: "#22c55e" }} />
              <span className={styles.codeLabel}>Quick start</span>
            </div>
            <div className={styles.codeBlock}>
              <span className={styles.codeComment}># Clone & start</span>{"\n"}
              <span className={styles.codeCmd}>git clone</span>
              <span className={styles.codeArg}> https://github.com/Raunak7888/Hermes</span>{"\n"}
              <span className={styles.codeCmd}>cd</span>
              <span className={styles.codeArg}> Hermes/backend</span>{"\n"}
              <span className={styles.codeCmd}>docker compose up</span>
              <span className={styles.codeArg}> -d</span>{"\n\n"}
              <span className={styles.codeComment}># Run backend & frontend</span>{"\n"}
              <span className={styles.codeCmd}>./mvnw spring-boot:run</span>{"\n"}
              <span className={styles.codeCmd}>cd</span>
              <span className={styles.codeArg}> ../hermes-chat</span>{"\n"}
              <span className={styles.codeCmd}>npm run dev</span>
            </div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}