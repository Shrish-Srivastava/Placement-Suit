import { Link } from 'react-router-dom'
import styles from './Home.module.css'

export function Home() {
  return (
    <div className={styles.home}>
      <h1>Placement Suite</h1>
      <p className={styles.tagline}>Full-stack placement operating system</p>
      <p className={styles.desc}>
        One pipeline: Job → JD Analysis → Resume Optimization → Application Tracking → Readiness Growth.
      </p>
      <div className={styles.actions}>
        <Link to="/dashboard" className={styles.primaryBtn}>
          Go to Dashboard
        </Link>
        <Link to="/jobs" className={styles.secondaryBtn}>
          Browse Jobs
        </Link>
      </div>
    </div>
  )
}
