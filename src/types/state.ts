// Unified Placement Suite state — single schema for the whole platform

export type ApplicationStage =
  | 'Saved'
  | 'Applied'
  | 'Interview Scheduled'
  | 'Interview Completed'
  | 'Offer'
  | 'Rejected'

export interface JobMatch {
  id: string
  title: string
  company: string
  link: string
  snippet: string
  savedAt: string // ISO
  source?: string
  matchScore?: number // 0-100
  jdText?: string // optional, for "Analyze JD" flow
}

export interface Application {
  id: string
  jobId: string
  stage: ApplicationStage
  appliedAt?: string
  interviewAt?: string
  notes?: string
  updatedAt: string
}

export interface JDAnalysis {
  id: string
  jobId?: string
  rawText: string
  extractedSkills: string[]
  roundMapping: { round: string; description: string }[]
  analyzedAt: string
}

export interface ResumeSection {
  type: 'experience' | 'education' | 'skills' | 'projects' | 'summary' | 'custom'
  title: string
  content: string
  items?: string[]
}

export interface ResumeData {
  name: string
  email: string
  phone: string
  summary: string
  sections: ResumeSection[]
  skills: string[] // normalized list for alignment
  lastUpdated: string
}

export interface ReadinessScore {
  placementScore: number // 0-100
  breakdown: {
    jobMatchQuality: number
    jdSkillAlignment: number
    resumeAtsScore: number
    applicationProgress: number
    practiceCompletion: number
  }
  updatedAt: string
}

export interface UserPreferences {
  theme: 'light' | 'dark' | 'system'
  notificationsEnabled: boolean
  defaultJobSource?: string
}

export interface PlacementSuiteState {
  preferences: UserPreferences
  resumeData: ResumeData | null
  jobMatches: JobMatch[]
  applications: Application[]
  jdAnalyses: JDAnalysis[]
  readinessScore: ReadinessScore | null
  lastActivity: string
  currentJdId: string | null // last analyzed JD for alignment
  practiceCompleted: number // 0-100 for practice completion
}
