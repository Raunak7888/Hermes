import { useNavigate } from 'react-router-dom'
import { ArrowLeft01Icon } from 'hugeicons-react'
import { Settings } from '@/features/settings/Settings'
import { ROUTES } from '@/constants/routes'
import styles from './SettingsPage.module.css'

export default function SettingsPage() {
  const navigate = useNavigate()
  return (
    <div className={styles.root}>
      <div className={styles.header}>
        <button className={styles.back} onClick={() => navigate(ROUTES.CHAT)} aria-label="Back">
          <ArrowLeft01Icon size={20} />
        </button>
        <h1 className={styles.title}>Settings</h1>
      </div>
      <div className={styles.content}>
        <Settings />
      </div>
    </div>
  )
}
