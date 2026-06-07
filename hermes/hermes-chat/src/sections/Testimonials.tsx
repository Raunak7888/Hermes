import { useRef } from "react";
import { motion, useInView } from "framer-motion";
import styles from "./Testimonials.module.css";

const TESTIMONIALS = [
  {
    quote:  "Messages just appear — no lag, no refresh. It genuinely feels like texting but faster. I moved my whole friend group over.",
    name:   "Alex Chen",
    role:   "Designer",
    color:  "#0070f3",
    rating: 5,
  },
  {
    quote:  "Set up a group for my family in literally 2 minutes. Seeing who's online and the typing bubbles makes it feel alive.",
    name:   "Priya Nair",
    role:   "Product Manager",
    color:  "#ff0080",
    rating: 5,
  },
  {
    quote:  "The dark mode is stunning. Smooth, clean, and nothing feels out of place. Finally a chat app that's actually enjoyable to use.",
    name:   "Sarah Kim",
    role:   "UX Designer",
    color:  "#22c55e",
    rating: 5,
  },
  {
    quote:  "Self-hosted it in under 5 minutes with Docker. Knowing I control where my messages live is everything.",
    name:   "Marcus Reid",
    role:   "Engineer",
    color:  "#f59e0b",
    rating: 5,
  },
  {
    quote:  "No ads, no tracking, no upselling. Just an app that works and looks incredible doing it. Rare combination.",
    name:   "Tom Hwang",
    role:   "Startup Founder",
    color:  "#7928ca",
    rating: 5,
  },
  {
    quote:  "Being open source means I can check the code myself. That kind of transparency is something bigger apps just don't offer.",
    name:   "Nina Osei",
    role:   "Security Consultant",
    color:  "#22c55e",
    rating: 5,
  },
];

function Stars() {
  return (
    <div className={styles.stars}>
      {Array.from({ length: 5 }).map((_, i) => (
        <svg key={i} width="13" height="13" viewBox="0 0 24 24" fill="#f59e0b">
          <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
        </svg>
      ))}
    </div>
  );
}

function Card({ t, i }: { t: typeof TESTIMONIALS[0]; i: number }) {
  const ref    = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-50px" });

  return (
    <motion.div
      ref={ref}
      className={styles.card}
      initial={{ opacity: 0, y: 22 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1], delay: i * 0.07 }}
    >
      <Stars />
      <p className={styles.quote}>"{t.quote}"</p>
      <div className={styles.author}>
        <div className={styles.avatar} style={{ background: t.color }}>
          {t.name.split(" ").map(w => w[0]).join("")}
        </div>
        <div>
          <div className={styles.authorName}>{t.name}</div>
          <div className={styles.authorRole}>{t.role}</div>
        </div>
      </div>
    </motion.div>
  );
}

export function Testimonials() {
  const ref    = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-80px" });

  return (
    <section id="testimonials" className={styles.section}>
      <div className={styles.container}>
        <div ref={ref} className={styles.header}>
          <motion.span
            className={styles.eyebrow}
            initial={{ opacity: 0, y: 10 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.4 }}
          >
            Real people, real love
          </motion.span>
          <motion.h2
            className={styles.heading}
            initial={{ opacity: 0, y: 16 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.5, delay: 0.07 }}
          >
            People who switched{" "}
            <span style={{
              background: "var(--gradient-brand)",
              WebkitBackgroundClip: "text",
              backgroundClip: "text",
              color: "transparent",
            }}>
              never looked back
            </span>
          </motion.h2>
        </div>
        <div className={styles.grid}>
          {TESTIMONIALS.map((t, i) => <Card key={t.name} t={t} i={i} />)}
        </div>
      </div>
    </section>
  );
}