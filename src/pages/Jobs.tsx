import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { usePlacementState } from '../store/StateContext'
import type { JobMatch } from '../types/state'
import styles from './Jobs.module.css'

const MOCK_JOBS: Omit<JobMatch, 'id' | 'savedAt'>[] = [
  { title: 'Frontend Engineer', company: 'TechCorp', link: '#', snippet: 'React, TypeScript, 2+ years', source: 'Mock', matchScore: 85 },
  { title: 'Full Stack Developer', company: 'StartupXYZ', link: '#', snippet: 'Node.js, React, REST APIs', source: 'Mock', matchScore: 78 },
  { title: 'Software Engineer', company: 'BigTech Inc', link: '#', snippet: 'Java, distributed systems', source: 'Mock', matchScore: 72 },
  { title: 'UI Developer', company: 'Design Co', link: '#', snippet: 'HTML, CSS, JavaScript', source: 'Mock', matchScore: 90 },
  { title: 'Backend Developer', company: 'CloudSys', link: '#', snippet: 'Python, AWS, databases', source: 'Mock', matchScore: 65 },
]

function generateId(): string {
  return Math.random().toString(36).slice(2) + Date.now().toString(36)
}

export function Jobs() {
  const { state, dispatch } = usePlacementState()
  const navigate = useNavigate()
  const [filter, setFilter] = useState('')
  const saveJob = (job: Omit<JobMatch, 'id' | 'savedAt'>) => {
    const id = generateId()
    dispatch({
      type: 'ADD_JOB',
      payload: {
        ...job,
        id,
        savedAt: new Date().toISOString(),
      },
    })
    dispatch({
      type: 'ADD_APPLICATION',
      payload: {
        id: generateId(),
        jobId: id,
        stage: 'Saved',
        updatedAt: new Date().toISOString(),
      },
    })
  }

  const removeJob = (id: string) => {
    dispatch({ type: 'REMOVE_JOB', payload: id })
  }

  const analyzeJd = (job: JobMatch) => {
    if (job.jdText) {
      navigate('/analyze', { state: { prefilledJd: job.jdText, jobId: job.id } })
    } else {
      navigate('/analyze', { state: { jobId: job.id } })
    }
  }

  const filteredMock = MOCK_JOBS.filter(
    (j) =>
      j.title.toLowerCase().includes(filter.toLowerCase()) ||
      j.company.toLowerCase().includes(filter.toLowerCase())
  )
  const savedFiltered = state.jobMatches.filter(
    (j) =>
      j.title.toLowerCase().includes(filter.toLowerCase()) ||
      j.company.toLowerCase().includes(filter.toLowerCase())
  )

  return (
    <div className={styles.jobs}>
      <h1>Job Intelligence Engine</h1>
      <p className={styles.subtitle}>Discover and save jobs. Analyze JDs and track applications.</p>

      <div className={styles.toolbar}>
        <input
          type="search"
          placeholder="Filter by title or company..."
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className={styles.search}
        />
      </div>

      <section className={styles.section}>
        <h2>Saved Jobs</h2>
        {savedFiltered.length === 0 ? (
          <p className={styles.empty}>No saved jobs yet. Save from the list below.</p>
        ) : (
          <ul className={styles.list}>
            {savedFiltered.map((j) => (
              <li key={j.id} className={styles.card}>
                <div>
                  <strong>{j.title}</strong> at {j.company}
                  {j.matchScore != null && <span className={styles.badge}>{j.matchScore}% match</span>}
                </div>
                <p className={styles.snippet}>{j.snippet}</p>
                <div className={styles.actions}>
                  <button
                    type="button"
                    className="primary"
                    onClick={() => analyzeJd(j)}
                  >
                    Analyze JD
                  </button>
                  <Link to="/applications">Track</Link>
                  <button type="button" onClick={() => removeJob(j.id)}>
                    Remove
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className={styles.section}>
        <h2>Discover Jobs</h2>
        <ul className={styles.list}>
          {filteredMock.map((j, i) => {
            const fakeId = `mock-${i}`
            const isSaved = state.jobMatches.some((s) => s.company === j.company && s.title === j.title)
            return (
              <li key={fakeId} className={styles.card}>
                <div>
                  <strong>{j.title}</strong> at {j.company}
                  {j.matchScore != null && <span className={styles.badge}>{j.matchScore}% match</span>}
                </div>
                <p className={styles.snippet}>{j.snippet}</p>
                <div className={styles.actions}>
                  {!isSaved ? (
                    <button
                      type="button"
                      className="primary"
                      onClick={() => saveJob(j)}
                    >
                      Save Job
                    </button>
                  ) : (
                    <span className={styles.savedLabel}>Saved</span>
                  )}
                </div>
              </li>
            )
          })}
        </ul>
      </section>
    </div>
  )
}
