import type { PlacementSuiteState, ReadinessScore } from '../types/state'

const WEIGHTS = {
  jobMatchQuality: 0.3,
  jdSkillAlignment: 0.25,
  resumeAtsScore: 0.25,
  applicationProgress: 0.1,
  practiceCompletion: 0.1,
} as const

function clamp(n: number): number {
  return Math.max(0, Math.min(100, Math.round(n)))
}

export function computeReadinessScore(state: PlacementSuiteState): ReadinessScore {
  const now = new Date().toISOString()

  // Job Match Quality: based on saved jobs count and recency (top 5 match score avg or count)
  const topJobs = state.jobMatches
    .slice()
    .sort((a, b) => (b.matchScore ?? 50) - (a.matchScore ?? 50))
    .slice(0, 5)
  const jobMatchQuality =
    topJobs.length === 0
      ? 0
      : topJobs.reduce((s, j) => s + (j.matchScore ?? 50), 0) / topJobs.length

  // JD Skill Alignment: % of required skills present in resume
  let jdSkillAlignment = 50 // default when no JD
  if (state.currentJdId && state.resumeData) {
    const jd = state.jdAnalyses.find((a) => a.id === state.currentJdId)
    if (jd && jd.extractedSkills.length > 0) {
      const resumeSkills = state.resumeData.skills.map((s) => s.toLowerCase())
      const matched = jd.extractedSkills.filter((sk) =>
        resumeSkills.some((r) => r.includes(sk.toLowerCase()) || sk.toLowerCase().includes(r))
      )
      jdSkillAlignment = (matched.length / jd.extractedSkills.length) * 100
    }
  }

  // Resume ATS Score: from state or default
  const resumeAtsScore = state.resumeData ? getStoredAtsScore(state) : 50

  // Application Progress: % of applications past "Applied"
  const totalApps = state.applications.length || 1
  const progressed = state.applications.filter(
    (a) =>
      a.stage === 'Interview Scheduled' ||
      a.stage === 'Interview Completed' ||
      a.stage === 'Offer'
  ).length
  const applicationProgress = (progressed / totalApps) * 100

  // Practice Completion: from state
  const practiceCompletion = state.practiceCompleted ?? 0

  const placementScore = clamp(
    jobMatchQuality * WEIGHTS.jobMatchQuality +
      jdSkillAlignment * WEIGHTS.jdSkillAlignment +
      resumeAtsScore * WEIGHTS.resumeAtsScore +
      applicationProgress * WEIGHTS.applicationProgress +
      practiceCompletion * WEIGHTS.practiceCompletion
  )

  return {
    placementScore,
    breakdown: {
      jobMatchQuality: clamp(jobMatchQuality),
      jdSkillAlignment: clamp(jdSkillAlignment),
      resumeAtsScore: clamp(resumeAtsScore),
      applicationProgress: clamp(applicationProgress),
      practiceCompletion: clamp(practiceCompletion),
    },
    updatedAt: now,
  }
}

function getStoredAtsScore(state: PlacementSuiteState): number {
  // ATS score is computed in resume module and could be stored in resumeData or a separate field.
  // For single state we use a simple heuristic from resume completeness.
  if (!state.resumeData) return 50
  const r = state.resumeData
  let score = 0
  if (r.name && r.email) score += 20
  if (r.summary && r.summary.length > 50) score += 20
  if (r.skills.length >= 3) score += 25
  if (r.sections.some((s) => s.type === 'experience' && s.content)) score += 20
  if (r.sections.some((s) => s.type === 'education' && s.content)) score += 15
  return Math.min(100, score)
}
