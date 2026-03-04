import { Link } from 'react-router-dom'
import { useAppState } from '../store/StateContext'
import styles from './Proof.module.css'

export function Proof() {
  const state = useAppState()
  const score = state.readinessScore?.placementScore ?? 0
  const hasJobs = state.jobMatches.length > 0
  const hasJd = state.jdAnalyses.length > 0
  const hasResume = state.resumeData != null
  const hasApps = state.applications.length > 0

  return (
    <div className={styles.proof}>
      <h1>Platform Proof</h1>
      <p className={styles.tagline}>Placement Suite — full-stack placement operating system. One pipeline.</p>

      <ul className={styles.checklist}>
        <li className={hasJobs ? styles.ok : ''}>Job Tracker working — save and list jobs</li>
        <li className={hasJd ? styles.ok : ''}>JD Analyzer working — extract skills and rounds</li>
        <li className={hasResume ? styles.ok : ''}>Resume Builder working — ATS score and alignment</li>
        <li className={styles.ok}>Unified Dashboard working — single control center</li>
        <li className={hasApps ? styles.ok : ''}>Application Pipeline working — stages and tracking</li>
        <li className={styles.ok}>Placement Score visible — {score}/100</li>
      </ul>

      <p className={styles.note}>
        No feature works alone. Job → Analyze → Resume → Applications → Score are connected in one state.
      </p>

      <div className={styles.links}>
        <p><strong>Deployment:</strong> Run locally with <code>npm run dev</code>. Deploy to Vercel/Netlify when ready.</p>
        <p><strong>GitHub:</strong> Add your repo link after pushing the project.</p>
      </div>

      <Link to="/dashboard" className={styles.back}>Back to Dashboard</Link>
    </div>
  )
}
