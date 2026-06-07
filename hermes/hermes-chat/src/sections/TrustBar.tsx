import { motion } from "framer-motion";
import styles from "./TrustBar.module.css";

const STATS = [
  { value: "100%", label: "Open source"    },
  { value: "0 ads", label: "Forever free"  },
  { value: "E2EE",  label: "Encrypted"     },
  { value: "MIT",   label: "Licensed"      },
];

const BADGES = [
  { label: "WebSocket-first"    },
  { label: "Self-hostable"      },
  { label: "Docker ready"       },
  { label: "Mobile friendly"    },
];

export function TrustBar() {
  return (
    <motion.section
      className={styles.section}
      initial={{ opacity: 0 }}
      whileInView={{ opacity: 1 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5 }}
    >
      <div className={styles.container}>
        <span className={styles.label}>Built to trust</span>

        <div className={styles.dividerV} />

        <div className={styles.statsRow}>
          {STATS.map((s, i) => (
            <motion.div
              key={s.value}
              className={styles.stat}
              initial={{ opacity: 0, y: 8 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.35, delay: i * 0.06 }}
            >
              <span className={styles.statValue}>{s.value}</span>
              <span className={styles.statLabel}>{s.label}</span>
            </motion.div>
          ))}
        </div>

        <div className={styles.dividerV} />

        <div className={styles.badgesRow}>
          {BADGES.map((b, i) => (
            <motion.span
              key={b.label}
              className={styles.trustBadge}
              initial={{ opacity: 0, scale: 0.92 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.3, delay: i * 0.05 }}
            >
              <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                <path d="M20 6L9 17l-5-5"/>
              </svg>
              {b.label}
            </motion.span>
          ))}
        </div>
      </div>
    </motion.section>
  );
}