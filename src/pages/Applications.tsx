import { Link } from 'react-router-dom'
import { usePlacementState } from '../store/StateContext'
import type { ApplicationStage } from '../types/state'
import styles from './Applications.module.css'

const STAGES: ApplicationStage[] = [
  'Saved',
  'Applied',
  'Interview Scheduled',
  'Interview Completed',
  'Offer',
  'Rejected',
]

export function Applications() {
  const { state, dispatch } = usePlacementState()

  const getJob = (jobId: string) => state.jobMatches.find((j) => j.id === jobId)

  const updateStage = (appId: string, stage: ApplicationStage) => {
    const updates: Partial<{ stage: ApplicationStage; appliedAt?: string; interviewAt?: string }> = { stage }
    if (stage === 'Applied') updates.appliedAt = new Date().toISOString()
    if (stage === 'Interview Scheduled') updates.interviewAt = new Date().toISOString()
    dispatch({ type: 'UPDATE_APPLICATION', payload: { id: appId, updates } })
  }

  if (state.applications.length === 0) {
    return (
      <div className={styles.applications}>
        <h1>Application Tracker</h1>
        <p className={styles.empty}>
          No applications yet. Save jobs from the <Link to="/jobs">Jobs</Link> page to see them here.
        </p>
      </div>
    )
  }

  return (
    <div className={styles.applications}>
      <h1>Application Tracker</h1>
      <p className={styles.subtitle}>Move each application through the pipeline. Stages affect your Placement Score.</p>

      <ul className={styles.list}>
        {state.applications.map((app) => {
          const job = getJob(app.jobId)
          return (
            <li key={app.id} className={styles.card}>
              <div className={styles.header}>
                <strong>{job ? `${job.title} at ${job.company}` : `Job ${app.jobId}`}</strong>
                <span className={styles.stageBadge}>{app.stage}</span>
              </div>
              <div className={styles.meta}>
                {app.appliedAt && <span>Applied: {new Date(app.appliedAt).toLocaleDateString()}</span>}
                {app.interviewAt && <span>Interview: {new Date(app.interviewAt).toLocaleDateString()}</span>}
              </div>
              <div className={styles.actions}>
                <label>Stage:</label>
                <select
                  value={app.stage}
                  onChange={(e) => updateStage(app.id, e.target.value as ApplicationStage)}
                >
                  {STAGES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
