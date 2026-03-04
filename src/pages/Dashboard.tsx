import { Link } from 'react-router-dom'
import type { Application, JobMatch, JDAnalysis } from '../types/state'
import { useAppState } from '../store/StateContext'
import { getResumeAlignment } from '../lib/resumeAlignment'
import { getActiveNotifications } from '../lib/notifications'
import styles from './Dashboard.module.css'

export function Dashboard() {
  const state = useAppState()
  const score = state.readinessScore
  const topJobs = state.jobMatches
    .slice()
    .sort((a: JobMatch, b: JobMatch) => (b.matchScore ?? 50) - (a.matchScore ?? 50))
    .slice(0, 5)
  const currentJd = state.currentJdId
    ? state.jdAnalyses.find((a: JDAnalysis) => a.id === state.currentJdId)
    : null
  const alignment = getResumeAlignment(state.resumeData, currentJd ?? null)
  const pipeline = state.applications.reduce(
    (acc: Record<string, number>, a: Application) => {
      acc[a.stage] = (acc[a.stage] || 0) + 1
      return acc
    },
    {} as Record<string, number>
  )
  const notifications = getActiveNotifications(state)

  // Next action: deterministic recommendation
  let nextAction = { text: 'Explore jobs and save ones you like.', route: '/jobs' }
  if (!state.resumeData || (state.resumeData.skills.length === 0 && state.resumeData.sections.length === 0)) {
    nextAction = { text: 'Build your resume to get an ATS score.', route: '/resume' }
  } else if (state.jdAnalyses.length === 0) {
    nextAction = { text: 'Analyze a JD to see skill alignment with your resume.', route: '/analyze' }
  } else if (alignment.missing.length > 0) {
    nextAction = { text: `Add missing skills to your resume: ${alignment.missing.slice(0, 3).join(', ')}.`, route: '/resume' }
  } else if (state.applications.filter((a) => a.stage === 'Saved').length > 0) {
    nextAction = { text: 'Move saved jobs to Applied in Applications.', route: '/applications' }
  } else if (topJobs.length > 0 && !state.applications.some((a) => a.jobId === topJobs[0].id)) {
    nextAction = { text: `Apply to: ${topJobs[0].title} at ${topJobs[0].company}.`, route: '/jobs' }
  }

  return (
    <div className={styles.dashboard}>
      <h1>Dashboard</h1>
      <p className={styles.subtitle}>Control center for your placement pipeline</p>

      {notifications.length > 0 && (
        <section className={styles.section}>
          <h2>Notifications</h2>
          <ul className={styles.notifList}>
            {notifications.map((n) => (
              <li key={n.id}>
                <Link to={n.actionRoute ?? '/dashboard'}>{n.title}</Link>: {n.message}
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className={styles.section}>
        <h2>Placement Score</h2>
        <div className={styles.scoreRing}>
          <span className={styles.scoreValue}>{score?.placementScore ?? 0}</span>
          <span className={styles.scoreLabel}>/ 100</span>
        </div>
        {score && (
          <div className={styles.breakdown}>
            <span>Job match: {score.breakdown.jobMatchQuality}</span>
            <span>JD alignment: {score.breakdown.jdSkillAlignment}</span>
            <span>Resume ATS: {score.breakdown.resumeAtsScore}</span>
            <span>Applications: {score.breakdown.applicationProgress}</span>
            <span>Practice: {score.breakdown.practiceCompletion}</span>
          </div>
        )}
      </section>

      <section className={styles.section}>
        <h2>Resume ATS Score</h2>
        <p className={styles.bigScore}>
          {score?.breakdown.resumeAtsScore ?? '—'} / 100
        </p>
        <Link to="/resume">Edit resume</Link>
      </section>

      <section className={styles.section}>
        <h2>Current JD Readiness</h2>
        {currentJd ? (
          <>
            <p className={styles.bigScore}>{score?.breakdown.jdSkillAlignment ?? 0}% alignment</p>
            <Link to="/analyze">View / change JD</Link>
          </>
        ) : (
          <p>No JD analyzed yet. <Link to="/analyze">Analyze a JD</Link></p>
        )}
      </section>

      <section className={styles.section}>
        <h2>Applications Pipeline</h2>
        <div className={styles.pipeline}>
          <span>Saved: {pipeline['Saved'] ?? 0}</span>
          <span>Applied: {pipeline['Applied'] ?? 0}</span>
          <span>Interview: {(pipeline['Interview Scheduled'] ?? 0) + (pipeline['Interview Completed'] ?? 0)}</span>
          <span>Offer: {pipeline['Offer'] ?? 0}</span>
          <span>Rejected: {pipeline['Rejected'] ?? 0}</span>
        </div>
        <Link to="/applications">Manage applications</Link>
      </section>

      <section className={styles.section}>
        <h2>Daily Job Matches (Top 5)</h2>
        {topJobs.length === 0 ? (
          <p>No saved jobs yet. <Link to="/jobs">Find jobs</Link></p>
        ) : (
          <ul className={styles.jobList}>
            {topJobs.map((j: JobMatch) => (
              <li key={j.id}>
                <Link to="/jobs">{j.title}</Link> at {j.company}
                {j.matchScore != null && ` (${j.matchScore}% match)`}
              </li>
            ))}
          </ul>
        )}
      </section>

      {alignment.missing.length > 0 && (
        <section className={styles.section}>
          <h2>Weak Skill Alert</h2>
          <p>Missing from resume for current JD: {alignment.missing.join(', ')}</p>
          <Link to="/resume">Add skills to resume</Link>
        </section>
      )}

      <section className={styles.section}>
        <h2>Next Action</h2>
        <p>{nextAction.text}</p>
        <Link to={nextAction.route} className="button primary">Go</Link>
      </section>
    </div>
  )
}
