import { useRef } from "react";
import { motion, useInView } from "framer-motion";
import styles from "./WhyHermes.module.css";

const PILLARS = [
  { emoji: "⚡", title: "Instant everything",   desc: "Persistent connection means messages, typing bubbles, and status updates fly through without any delay."            },
  { emoji: "🔒", title: "Your privacy first",   desc: "Encrypted keys, secure login, MIME validation — privacy isn't an add-on. It's the foundation."                    },
  { emoji: "✨", title: "Actually beautiful",   desc: "Dark mode done right. Smooth animations, consistent spacing, and a design that feels as good as it looks."        },
  { emoji: "📦", title: "Yours to own",         desc: "Self-host it, fork it, audit it. The entire source is on GitHub — no black boxes, no lock-in."                    },
];

const COMPARISON = [
  { aspect: "Speed",      hermes: "Arrives the moment you hit send",             others: "May lag with polling-based approaches"   },
  { aspect: "Ads",        hermes: "None — ever. Not even hidden ones.",           others: "Ad-supported or data-monetized"          },
  { aspect: "Sign-in",    hermes: "Email, Google, or magic link",                others: "Usually one method only"                 },
  { aspect: "Groups",     hermes: "Unlimited, with admin roles and live status",  others: "Basic with limits on free tiers"         },
  { aspect: "Files",      hermes: "Images right inside the chat, instantly",     others: "Separate uploads, slow preview"          },
  { aspect: "Open",       hermes: "Full source on GitHub — MIT license",         others: "Closed source, opaque changes"           },
];

export function WhyHermes() {
  const ref    = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-80px" });

  return (
    <section id="why" className={styles.section}>
      <div className={styles.bg} aria-hidden />
      <div className={styles.container}>
        <div ref={ref} className={styles.header}>
          <motion.span
            className={styles.eyebrow}
            initial={{ opacity: 0, y: 10 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.4 }}
          >
            Why Hermes
          </motion.span>
          <motion.h2
            className={styles.heading}
            initial={{ opacity: 0, y: 16 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.5, delay: 0.07 }}
          >
            Not just another{" "}
            <span style={{
              background: "var(--gradient-brand)",
              WebkitBackgroundClip: "text",
              backgroundClip: "text",
              color: "transparent",
            }}>
              chat app
            </span>
          </motion.h2>
        </div>

        {/* Pillars */}
        <div className={styles.pillars}>
          {PILLARS.map((p, i) => (
            <motion.div
              key={p.title}
              className={styles.pillar}
              initial={{ opacity: 0, y: 20 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1], delay: i * 0.08 }}
            >
              <span className={styles.pillarEmoji}>{p.emoji}</span>
              <h3 className={styles.pillarTitle}>{p.title}</h3>
              <p className={styles.pillarDesc}>{p.desc}</p>
            </motion.div>
          ))}
        </div>

        {/* Comparison table */}
        <motion.div
          className={styles.table}
          initial={{ opacity: 0, y: 24 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.55, delay: 0.32 }}
        >
          <div className={styles.tableHead}>
            <div className={styles.tableHeadCell}>What matters</div>
            <div className={`${styles.tableHeadCell} ${styles.hermes}`}>
              <span className={styles.hermesDot} />
              Hermes
            </div>
            <div className={styles.tableHeadCell}>Generic apps</div>
          </div>
          {COMPARISON.map(row => (
            <div key={row.aspect} className={styles.tableRow}>
              <div className={`${styles.tableCell} ${styles.cellAspect}`}>{row.aspect}</div>
              <div className={`${styles.tableCell} ${styles.cellHermes}`}>
                <span className={styles.checkMark}>✓</span>
                {row.hermes}
              </div>
              <div className={`${styles.tableCell} ${styles.cellOther}`}>{row.others}</div>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}