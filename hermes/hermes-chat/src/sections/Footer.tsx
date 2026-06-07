import styles from "./Footer.module.css";

const LINKS = {
  Product: [
    { label: "Features",   href: "#features"     },
    { label: "Showcase",   href: "#showcase"     },
    { label: "Why Hermes", href: "#why"          },
    { label: "FAQ",        href: "#faq"          },
  ],
  Developers: [
    { label: "GitHub",       href: "https://github.com/Raunak7888/Hermes", ext: true },
    { label: "Self-host",    href: "#cta"                                              },
    { label: "Docker setup", href: "#cta"                                              },
    { label: "API Docs",     href: "#"                                                 },
  ],
  Company: [
    { label: "About",   href: "#" },
    { label: "Privacy", href: "#" },
    { label: "Terms",   href: "#" },
  ],
};

const SOCIALS = [
  {
    label: "GitHub",
    href: "https://github.com/Raunak7888/Hermes",
    icon: (
      <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
        <path d="M12 2C6.477 2 2 6.477 2 12c0 4.42 2.87 8.17 6.84 9.5.5.08.66-.23.66-.5v-1.69c-2.77.6-3.36-1.34-3.36-1.34-.46-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.87 1.52 2.34 1.07 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.92 0-1.11.38-2 1.03-2.71-.1-.25-.45-1.29.1-2.64 0 0 .84-.27 2.75 1.02.79-.22 1.65-.33 2.5-.33.85 0 1.71.11 2.5.33 1.91-1.29 2.75-1.02 2.75-1.02.55 1.35.2 2.39.1 2.64.65.71 1.03 1.6 1.03 2.71 0 3.82-2.34 4.66-4.57 4.91.36.31.69.92.69 1.85V21c0 .27.16.59.67.5C19.14 20.16 22 16.42 22 12A10 10 0 0012 2z"/>
      </svg>
    ),
  },
  {
    label: "Twitter",
    href: "#",
    icon: (
      <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
      </svg>
    ),
  },
];

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className={styles.footer}>
      <div className={styles.container}>
        <div className={styles.top}>
          {/* Brand */}
          <div className={styles.brand}>
            <button
              className={styles.logo}
              onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
              aria-label="Back to top"
            >
              <div className={styles.logoMark}>H</div>
              <span className={styles.logoName}>Hermes</span>
            </button>
            <p className={styles.brandDesc}>
              Real-time messaging built on a WebSocket-first architecture. Fast, private, and fully open source.
            </p>
            <div className={styles.socials}>
              {SOCIALS.map(s => (
                <a
                  key={s.label}
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={s.label}
                  className={styles.socialLink}
                >
                  {s.icon}
                </a>
              ))}
            </div>
          </div>

          {/* Link columns */}
          {Object.entries(LINKS).map(([section, links]) => (
            <div key={section} className={styles.col}>
              <h4 className={styles.colTitle}>{section}</h4>
              {links.map(link => (
                <a
                  key={link.label}
                  href={link.href}
                  className={styles.link}
                  target={"ext" in link && link.ext ? "_blank" : undefined}
                  rel={"ext" in link && link.ext ? "noopener noreferrer" : undefined}
                >
                  {link.label}
                </a>
              ))}
            </div>
          ))}
        </div>

        {/* Bottom */}
        <div className={styles.bottom}>
          <p className={styles.copyright}>
            © {year} Hermes. MIT License. Built by{" "}
            <a
              href="https://github.com/Raunak7888"
              target="_blank"
              rel="noopener noreferrer"
              className={styles.copyrightLink}
            >
              Raunak7888
            </a>.
          </p>
          <div className={styles.status}>
            <span className={styles.statusDot} />
            All systems operational
          </div>
        </div>
      </div>
    </footer>
  );
}