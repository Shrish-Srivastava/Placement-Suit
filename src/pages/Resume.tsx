import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { usePlacementState } from '../store/StateContext'
import type { ResumeData, ResumeSection } from '../types/state'
import { getResumeAlignment } from '../lib/resumeAlignment'
import styles from './Resume.module.css'

const defaultResume: ResumeData = {
  name: '',
  email: '',
  phone: '',
  summary: '',
  sections: [
    { type: 'experience', title: 'Experience', content: '', items: [] },
    { type: 'education', title: 'Education', content: '', items: [] },
    { type: 'skills', title: 'Skills', content: '', items: [] },
  ],
  skills: [],
  lastUpdated: new Date().toISOString(),
}

function computeAtsScore(r: ResumeData): number {
  let score = 0
  if (r.name && r.email) score += 20
  if (r.summary && r.summary.length > 50) score += 20
  if (r.skills.length >= 3) score += 25
  if (r.sections.some((s) => s.type === 'experience' && (s.content || (s.items && s.items.length > 0)))) score += 20
  if (r.sections.some((s) => s.type === 'education' && (s.content || (s.items && s.items.length > 0)))) score += 15
  return Math.min(100, score)
}

export function Resume() {
  const { state, dispatch } = usePlacementState()
  const [form, setForm] = useState<ResumeData>(state.resumeData ?? defaultResume)
  const currentJd = state.currentJdId ? state.jdAnalyses.find((a) => a.id === state.currentJdId) : null
  const alignment = getResumeAlignment(state.resumeData ?? form, currentJd ?? null)
  const atsScore = computeAtsScore(form)

  useEffect(() => {
    if (state.resumeData) setForm(state.resumeData)
  }, [state.resumeData])

  const update = (patch: Partial<ResumeData>) => {
    const next = { ...form, ...patch, lastUpdated: new Date().toISOString() }
    setForm(next)
    dispatch({ type: 'SET_RESUME', payload: next })
  }

  const updateSection = (index: number, patch: Partial<ResumeSection>) => {
    const sections = [...form.sections]
    sections[index] = { ...sections[index], ...patch }
    update({ sections })
  }

  const addSkill = () => {
    const skill = prompt('Skill name:')
    if (skill?.trim()) update({ skills: [...form.skills, skill.trim()] })
  }

  const removeSkill = (i: number) => {
    update({ skills: form.skills.filter((_, idx) => idx !== i) })
  }

  return (
    <div className={styles.resume}>
      <h1>Resume Builder</h1>
      <p className={styles.subtitle}>ATS-friendly resume. Skills align with the current JD.</p>

      <div className={styles.scoreCard}>
        <h2>ATS Score</h2>
        <p className={styles.scoreValue}>{atsScore} / 100</p>
        <p className={styles.hint}>Based on completeness: contact, summary, skills, experience, education.</p>
      </div>

      {alignment.missing.length > 0 && (
        <div className={styles.alert}>
          <strong>Missing for current JD:</strong> {alignment.missing.join(', ')} — add these to skills below.
        </div>
      )}

      <div className={styles.card}>
        <h2>Contact</h2>
        <div className={styles.grid}>
          <div>
            <label>Name</label>
            <input
              value={form.name}
              onChange={(e) => update({ name: e.target.value })}
              placeholder="Full name"
            />
          </div>
          <div>
            <label>Email</label>
            <input
              type="email"
              value={form.email}
              onChange={(e) => update({ email: e.target.value })}
              placeholder="email@example.com"
            />
          </div>
          <div>
            <label>Phone</label>
            <input
              value={form.phone}
              onChange={(e) => update({ phone: e.target.value })}
              placeholder="Phone"
            />
          </div>
        </div>
      </div>

      <div className={styles.card}>
        <label>Summary</label>
        <textarea
          value={form.summary}
          onChange={(e) => update({ summary: e.target.value })}
          placeholder="2-3 sentences about your background and goals"
          rows={3}
        />
      </div>

      <div className={styles.card}>
        <h2>Skills</h2>
        <div className={styles.chips}>
          {form.skills.map((s, i) => (
            <span key={i} className={styles.chip}>
              {s} <button type="button" className={styles.removeChip} onClick={() => removeSkill(i)} aria-label="Remove">×</button>
            </span>
          ))}
        </div>
        <button type="button" onClick={addSkill}>+ Add skill</button>
      </div>

      {form.sections.map((sec, i) => (
        <div key={i} className={styles.card}>
          <h2>{sec.title}</h2>
          <textarea
            value={sec.content}
            onChange={(e) => updateSection(i, { content: e.target.value })}
            placeholder={`${sec.type} details`}
            rows={2}
          />
        </div>
      ))}

      <p>
        <Link to="/dashboard">Back to Dashboard</Link>
      </p>
    </div>
  )
}
