import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { HermesLogo } from "./HermesLogo";
import styles from "./Navbar.module.css";

const NAV_LINKS = [
  { label: "Features",     href: "#features"     },
  { label: "See it live",  href: "#showcase"     },
  { label: "Why Hermes",   href: "#why"          },
  { label: "Reviews",      href: "#testimonials" },
  { label: "FAQ",          href: "#faq"          },
];

export function Navbar() {
  const [scrolled,       setScrolled]       = useState(false);
  const [menuOpen,       setMenuOpen]       = useState(false);
  const [activeSection,  setActiveSection]  = useState("");

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 32);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const onResize = () => { if (window.innerWidth >= 768) setMenuOpen(false); };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  useEffect(() => {
    const sections = NAV_LINKS.map(l => document.querySelector(l.href));
    const obs = new IntersectionObserver(
      entries => entries.forEach(e => { if (e.isIntersecting) setActiveSection("#" + e.target.id); }),
      { rootMargin: "-40% 0px -50% 0px" },
    );
    sections.forEach(s => s && obs.observe(s));
    return () => obs.disconnect();
  }, []);

  const goTo = (href: string) => {
    setMenuOpen(false);
    document.querySelector(href)?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div className={styles.wrapper}>
      <motion.div
        className={`${styles.inner} ${scrolled ? styles.innerScrolled : ""}`}
        initial={{ y: -80, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
      >
        <div className={styles.row}>
          {/* Logo */}
          <button
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            className={styles.logoBtn}
            aria-label="Hermes – back to top"
          >
            <HermesLogo />
            <span className={styles.logoText}>Hermes</span>
          </button>

          {/* Desktop nav */}
          <nav className={styles.desktopNav} aria-label="Main navigation">
            {NAV_LINKS.map(link => (
              <button
                key={link.href}
                onClick={() => goTo(link.href)}
                className={`${styles.navLink} ${activeSection === link.href ? styles.navLinkActive : ""}`}
              >
                {link.label}
              </button>
            ))}
          </nav>

          {/* Desktop actions */}
          <div className={styles.actions}>
            <a href="/login" className={styles.signIn}>Sign in</a>
            <a href="/signup" className={styles.getStarted}>
              Get started
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M5 12h14M12 5l7 7-7 7"/>
              </svg>
            </a>
          </div>

          {/* Hamburger */}
          <button
            onClick={() => setMenuOpen(p => !p)}
            className={styles.burger}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
          >
            <span className={`${styles.burgerLine} ${menuOpen ? styles.burgerLine1Open : ""}`} />
            <span className={`${styles.burgerLine} ${menuOpen ? styles.burgerLine2Open : ""}`} />
            <span className={`${styles.burgerLine} ${menuOpen ? styles.burgerLine3Open : ""}`} />
          </button>
        </div>
      </motion.div>

      {/* Mobile menu */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            className={styles.mobileMenu}
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className={styles.mobileMenuInner}>
              {NAV_LINKS.map(link => (
                <button
                  key={link.href}
                  onClick={() => goTo(link.href)}
                  className={styles.mobileNavLink}
                >
                  {link.label}
                </button>
              ))}
              <div className={styles.mobileDivider} />
              <a href="/login" className={styles.mobileNavLink} style={{ textAlign: "center" }}>Sign in</a>
              <a href="/signup" className={styles.mobileGetStarted}>Get started free</a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}