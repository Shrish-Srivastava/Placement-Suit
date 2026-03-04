import type { PlacementSuiteState } from '../types/state'

export interface NotificationItem {
  id: string
  type: 'info' | 'warning' | 'success'
  title: string
  message: string
  actionRoute?: string
}

const THREE_DAYS_MS = 3 * 24 * 60 * 60 * 1000
const ONE_DAY_MS = 24 * 60 * 60 * 1000

export function getActiveNotifications(state: PlacementSuiteState): NotificationItem[] {
  const list: NotificationItem[] = []
  const now = Date.now()

  // No activity for 3 days
  const lastActivity = new Date(state.lastActivity).getTime()
  if (now - lastActivity > THREE_DAYS_MS) {
    list.push({
      id: 'no-activity',
      type: 'info',
      title: 'Welcome back',
      message: "You haven't been active for 3 days. Check your dashboard to pick up where you left off.",
      actionRoute: '/dashboard',
    })
  }

  // Resume ATS score below 70
  const atsComponent = state.readinessScore?.breakdown.resumeAtsScore ?? 0
  if (atsComponent < 70 && state.resumeData) {
    list.push({
      id: 'resume-low',
      type: 'warning',
      title: 'Resume score below 70',
      message: 'Improve your resume ATS score to increase placement readiness.',
      actionRoute: '/resume',
    })
  }

  // JD analyzed but no resume alignment (missing skills)
  if (state.currentJdId && state.resumeData) {
    const jd = state.jdAnalyses.find((a) => a.id === state.currentJdId)
    if (jd && jd.extractedSkills.length > 0) {
      const resumeSkills = state.resumeData.skills.map((s) => s.toLowerCase())
      const missing = jd.extractedSkills.filter(
        (sk) => !resumeSkills.some((r) => r.includes(sk.toLowerCase()) || sk.toLowerCase().includes(r))
      )
      if (missing.length > 0) {
        list.push({
          id: 'jd-misalign',
          type: 'warning',
          title: 'Resume missing JD skills',
          message: `${missing.length} required skill(s) from the analyzed JD are not on your resume.`,
          actionRoute: '/resume',
        })
      }
    }
  }

  // Interview in 24 hours
  for (const app of state.applications) {
    if (app.stage === 'Interview Scheduled' && app.interviewAt) {
      const interviewTime = new Date(app.interviewAt).getTime()
      if (interviewTime - now > 0 && interviewTime - now <= ONE_DAY_MS) {
        const job = state.jobMatches.find((j) => j.id === app.jobId)
        list.push({
          id: `interview-${app.id}`,
          type: 'info',
          title: 'Interview in 24 hours',
          message: job ? `Interview for ${job.title} at ${job.company}` : 'Upcoming interview',
          actionRoute: '/applications',
        })
        break
      }
    }
  }

  // New high match job (if we have recent saved job with high score)
  const recentHighMatch = state.jobMatches.find(
    (j) => j.matchScore && j.matchScore >= 80 && (now - new Date(j.savedAt).getTime() < ONE_DAY_MS)
  )
  if (recentHighMatch) {
    list.push({
      id: 'high-match',
      type: 'success',
      title: 'High match job saved',
      message: `${recentHighMatch.title} at ${recentHighMatch.company} is a strong match.`,
      actionRoute: '/jobs',
    })
  }

  return list.slice(0, 5) // cap at 5
}
