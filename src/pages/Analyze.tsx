import { useState, useEffect } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { usePlacementState } from '../store/StateContext'
import type { JDAnalysis } from '../types/state'
import { getResumeAlignment } from '../lib/resumeAlignment'
import styles from './Analyze.module.css'

function generateId(): string {
  return Math.random().toString(36).slice(2) + Date.now().toString(36)
}

// Simple deterministic extraction: look for common skill-like words (no AI)
function extractSkills(text: string): string[] {
  const lower = text.toLowerCase()
  const skills: string[] = []
  const candidates = [
    'javascript', 'typescript', 'react', 'node', 'python', 'java', 'sql',
    'aws', 'html', 'css', 'rest', 'api', 'git', 'agile', 'communication',
    'problem solving', 'leadership', 'teamwork', 'analytical', 'machine learning',
    'data structures', 'algorithms', 'mongodb', 'express', 'redux', 'vue',
    'angular', 'c++', 'r', 'scala', 'kotlin', 'swift', 'docker', 'kubernetes',
  ]
  for (const s of candidates) {
    if (lower.includes(s) && !skills.includes(s)) skills.push(s)
  }
  // Also push any word that looks like a skill (title case or ALL_CAPS)
  const words = text.split(/\s+/)
  for (const w of words) {
    const clean = w.replace(/[^a-zA-Z+#]/g, '').toLowerCase()
    if (clean.length >= 2 && clean.length <= 30 && !skills.includes(clean)) {
      if (candidates.some((c) => c.includes(clean) || clean.includes(c))) {
        skills.push(clean)
      }
    }
  }
  return [...new Set(skills)].slice(0, 20)
}

function extractRounds(text: string): { round: string; description: string }[] {
  const rounds: { round: string; description: string }[] = []
  const lines = text.split(/\n/)
  let currentRound = ''
  let currentDesc = ''
  for (const line of lines) {
    const trimmed = line.trim()
    if (!trimmed) continue
    const roundMatch = trimmed.match(/^(\d+[.)]?\s*)(round|stage|phase|interview|technical|hr|coding)/i)
    if (roundMatch) {
      if (currentRound) {
        rounds.push({ round: currentRound, description: currentDesc.slice(0, 120) })
      }
      currentRound = trimmed.slice(0, 60)
      currentDesc = trimmed
    } else {
      currentDesc = currentDesc ? `${currentDesc} ${trimmed}` : trimmed
    }
  }
  if (currentRound) {
    rounds.push({ round: currentRound, description: currentDesc.slice(0, 120) })
  }
  if (rounds.length === 0) {
    rounds.push({ round: 'General', description: text.slice(0, 200) })
  }
  return rounds
}

export function Analyze() {
  const location = useLocation()
  const navigate = useNavigate()
  const { state, dispatch } = usePlacementState()
  const [jdText, setJdText] = useState('')
  const [analysis, setAnalysis] = useState<JDAnalysis | null>(null)

  const prefilled = (location.state as { prefilledJd?: string; jobId?: string } | null)?.prefilledJd
  useEffect(() => {
    if (prefilled) setJdText(prefilled)
  }, [prefilled])

  const runAnalysis = () => {
    const raw = jdText.trim()
    if (!raw) return
    const id = generateId()
    const extractedSkills = extractSkills(raw)
    const roundMapping = extractRounds(raw)
    const payload: JDAnalysis = {
      id,
      rawText: raw,
      extractedSkills,
      roundMapping,
      analyzedAt: new Date().toISOString(),
    }
    dispatch({ type: 'ADD_JD_ANALYSIS', payload })
    setAnalysis(payload)
  }

  const currentJd = state.currentJdId ? state.jdAnalyses.find((a) => a.id === state.currentJdId) : null
  const alignment = getResumeAlignment(state.resumeData, analysis ?? currentJd ?? null)

  return (
    <div className={styles.analyze}>
      <h1>JD Analyzer</h1>
      <p className={styles.subtitle}>Paste a job description to extract skills and round mapping. Resume alignment updates automatically.</p>

      <div className={styles.card}>
        <label htmlFor="jd">Job Description</label>
        <textarea
          id="jd"
          rows={10}
          value={jdText}
          onChange={(e) => setJdText(e.target.value)}
          placeholder="Paste the full job description here..."
        />
        <button type="button" className="primary" onClick={runAnalysis}>
          Analyze JD
        </button>
      </div>

      {analysis && (
        <>
          <section className={styles.section}>
            <h2>Extracted Skills</h2>
            <div className={styles.chips}>
              {analysis.extractedSkills.map((s) => (
                <span key={s} className={styles.chip}>
                  {s}
                </span>
              ))}
            </div>
          </section>

          <section className={styles.section}>
            <h2>Resume Alignment</h2>
            <p>Matched: {alignment.matched.join(', ') || '—'}</p>
            {alignment.missing.length > 0 && (
              <p className={styles.missing}>
                Missing on resume: {alignment.missing.join(', ')}{' '}
                <button type="button" className="primary" onClick={() => navigate('/resume')}>
                  Edit resume
                </button>
              </p>
            )}
          </section>

          <section className={styles.section}>
            <h2>Round Mapping</h2>
            <ul>
              {analysis.roundMapping.map((r, i) => (
                <li key={i}>
                  <strong>{r.round}</strong>: {r.description}
                </li>
              ))}
            </ul>
          </section>
        </>
      )}

      {state.jdAnalyses.length > 0 && (
        <section className={styles.section}>
          <h2>Recent Analyses</h2>
          <ul>
            {state.jdAnalyses.slice(0, 5).map((a) => (
              <li key={a.id}>
                {a.extractedSkills.length} skills · {new Date(a.analyzedAt).toLocaleDateString()}
                {state.currentJdId === a.id && ' (current)'}
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  )
}
