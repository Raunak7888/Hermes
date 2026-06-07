import styles from './PageLoader.module.css'

export function PageLoader() {
  return (
    <div className={styles.root}>
      <div className={styles.logo}>
        <svg viewBox="0 0 32 32" fill="none" width={40} height={40}>
          <rect width="32" height="32" rx="8" fill="#0a0a0a" />
          <path d="M8 10h16M8 16h10M8 22h13" stroke="url(#pg)" strokeWidth="2.5" strokeLinecap="round" />
          <defs>
            <linearGradient id="pg" x1="8" y1="10" x2="24" y2="22" gradientUnits="userSpaceOnUse">
              <stop stopColor="#007cf0" />
              <stop offset="0.5" stopColor="#7928ca" />
              <stop offset="1" stopColor="#ff0080" />
            </linearGradient>
          </defs>
        </svg>
      </div>
      <div className={styles.spinner} />
    </div>
  )
}