import { useState, useRef } from "react";
import { motion, AnimatePresence, useInView } from "framer-motion";
import styles from "./FAQ.module.css";

const FAQS = [
  {
    q: "Is Hermes really free?",
    a: "Yes, completely. Hermes is open source under the MIT license. There's no paid tier, no premium features, and no ads — now or ever. You can self-host it or use it as-is.",
  },
  {
    q: "How does it stay private?",
    a: "Messages travel over encrypted WebSocket connections. Hermes also has an end-to-end encryption key exchange infrastructure — your private keys never leave your device. No data is sold or shared.",
  },
  {
    q: "Can I use it with my friends right now?",
    a: "Absolutely. Sign up, create an account, and share your user ID with friends. They can add you and start chatting immediately. Groups work the same way.",
  },
  {
    q: "Can I sign in with Google?",
    a: "Yes! Hermes supports Google Sign-In as well as the classic email and password flow. Both issue the same secure session token, so it's entirely up to you.",
  },
  {
    q: "What about file sharing?",
    a: "Send photos (JPEG, PNG, GIF, WebP, up to 1MB) directly inside your conversation. They appear inline and load instantly — no separate upload step.",
  },
  {
    q: "Can I run my own private version?",
    a: "Yes — that's one of Hermes' best features. Run `docker compose up` in the backend folder to spin up your own MySQL and Redis. Add your environment variables, start the backend and frontend, and you have a fully private instance in minutes.",
  },
  {
    q: "Does it work on my phone?",
    a: "Hermes is designed mobile-first. The layout adapts to any screen size automatically — touch targets are properly sized and the single-panel view on small screens feels natural.",
  },
  {
    q: "How do I know a message was delivered?",
    a: "Every message shows a real-time status icon: a clock while sending, single tick for sent, and cyan double ticks when read. You'll always know exactly where your message stands.",
  },
];

function FAQItem({ item, i }: { item: typeof FAQS[0]; i: number }) {
  const [open, setOpen] = useState(false);
  const ref     = useRef<HTMLDivElement>(null);
  const inView  = useInView(ref, { once: true, margin: "-30px" });

  return (
    <motion.div
      ref={ref}
      className={styles.item}
      initial={{ opacity: 0, y: 14 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1], delay: i * 0.04 }}
    >
      <button
        className={styles.trigger}
        onClick={() => setOpen(p => !p)}
        aria-expanded={open}
      >
        <span className={styles.question}>{item.q}</span>
        <motion.span
          className={styles.icon}
          animate={{ rotate: open ? 45 : 0 }}
          transition={{ duration: 0.2 }}
        >
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
            <path d="M12 5v14M5 12h14"/>
          </svg>
        </motion.span>
      </button>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            key="ans"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.27, ease: [0.16, 1, 0.3, 1] }}
            style={{ overflow: "hidden" }}
          >
            <p className={styles.answer}>{item.a}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

export function FAQ() {
  const ref    = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-80px" });

  return (
    <section id="faq" className={styles.section}>
      <div className={styles.container}>
        <div ref={ref} className={styles.header}>
          <motion.span
            className={styles.eyebrow}
            initial={{ opacity: 0, y: 10 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.4 }}
          >
            Got questions?
          </motion.span>
          <motion.h2
            className={styles.heading}
            initial={{ opacity: 0, y: 16 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.5, delay: 0.07 }}
          >
            We've got{" "}
            <span style={{
              background: "var(--gradient-blue)",
              WebkitBackgroundClip: "text",
              backgroundClip: "text",
              color: "transparent",
            }}>
              answers
            </span>
          </motion.h2>
        </div>
        <div className={styles.list}>
          {FAQS.map((faq, i) => <FAQItem key={faq.q} item={faq} i={i} />)}
        </div>
      </div>
    </section>
  );
}