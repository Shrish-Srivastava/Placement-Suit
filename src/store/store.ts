import type {
  PlacementSuiteState,
  JobMatch,
  Application,
  JDAnalysis,
  ResumeData,
  UserPreferences,
} from '../types/state'
import { computeReadinessScore } from '../lib/readinessScore'

const STORAGE_KEY = 'placementSuiteState'

const defaultPreferences: UserPreferences = {
  theme: 'system',
  notificationsEnabled: true,
}

const defaultState: PlacementSuiteState = {
  preferences: defaultPreferences,
  resumeData: null,
  jobMatches: [],
  applications: [],
  jdAnalyses: [],
  readinessScore: null,
  lastActivity: new Date().toISOString(),
  currentJdId: null,
  practiceCompleted: 0,
}

function loadState(): PlacementSuiteState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return { ...defaultState }
    const parsed = JSON.parse(raw) as Partial<PlacementSuiteState>
    return {
      ...defaultState,
      ...parsed,
      preferences: { ...defaultPreferences, ...parsed.preferences },
      jobMatches: Array.isArray(parsed.jobMatches) ? parsed.jobMatches : [],
      applications: Array.isArray(parsed.applications) ? parsed.applications : [],
      jdAnalyses: Array.isArray(parsed.jdAnalyses) ? parsed.jdAnalyses : [],
    }
  } catch {
    return { ...defaultState }
  }
}

function persistState(state: PlacementSuiteState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  } catch (_) {}
}

export type Action =
  | { type: 'SET_PREFERENCES'; payload: Partial<UserPreferences> }
  | { type: 'SET_RESUME'; payload: ResumeData | null }
  | { type: 'ADD_JOB'; payload: JobMatch }
  | { type: 'REMOVE_JOB'; payload: string }
  | { type: 'SET_JOBS'; payload: JobMatch[] }
  | { type: 'ADD_APPLICATION'; payload: Application }
  | { type: 'UPDATE_APPLICATION'; payload: { id: string; updates: Partial<Application> } }
  | { type: 'ADD_JD_ANALYSIS'; payload: JDAnalysis }
  | { type: 'SET_CURRENT_JD'; payload: string | null }
  | { type: 'SET_PRACTICE'; payload: number }
  | { type: 'TOUCH_ACTIVITY' }
  | { type: 'RECOMPUTE_SCORE' }
  | { type: 'HYDRATE'; payload: PlacementSuiteState }

function reducer(state: PlacementSuiteState, action: Action): PlacementSuiteState {
  const now = new Date().toISOString()
  let next: PlacementSuiteState

  switch (action.type) {
    case 'SET_PREFERENCES':
      next = { ...state, preferences: { ...state.preferences, ...action.payload } }
      break
    case 'SET_RESUME':
      next = {
        ...state,
        resumeData: action.payload
          ? { ...action.payload, lastUpdated: now }
          : null,
        lastActivity: now,
      }
      break
    case 'ADD_JOB':
      if (state.jobMatches.some((j) => j.id === action.payload.id)) {
        next = state
      } else {
        next = {
          ...state,
          jobMatches: [action.payload, ...state.jobMatches],
          lastActivity: now,
        }
      }
      break
    case 'REMOVE_JOB':
      next = {
        ...state,
        jobMatches: state.jobMatches.filter((j) => j.id !== action.payload),
        applications: state.applications.filter((a) => a.jobId !== action.payload),
        lastActivity: now,
      }
      break
    case 'SET_JOBS':
      next = { ...state, jobMatches: action.payload, lastActivity: now }
      break
    case 'ADD_APPLICATION':
      next = {
        ...state,
        applications: [action.payload, ...state.applications.filter((a) => a.id !== action.payload.id)],
        lastActivity: now,
      }
      break
    case 'UPDATE_APPLICATION':
      next = {
        ...state,
        applications: state.applications.map((a) =>
          a.id === action.payload.id
            ? { ...a, ...action.payload.updates, updatedAt: now }
            : a
        ),
        lastActivity: now,
      }
      break
    case 'ADD_JD_ANALYSIS':
      next = {
        ...state,
        jdAnalyses: [action.payload, ...state.jdAnalyses.filter((a) => a.id !== action.payload.id)],
        currentJdId: action.payload.id,
        lastActivity: now,
      }
      break
    case 'SET_CURRENT_JD':
      next = { ...state, currentJdId: action.payload }
      break
    case 'SET_PRACTICE':
      next = { ...state, practiceCompleted: Math.max(0, Math.min(100, action.payload)) }
      break
    case 'TOUCH_ACTIVITY':
      next = { ...state, lastActivity: now }
      break
    case 'RECOMPUTE_SCORE':
      next = {
        ...state,
        readinessScore: computeReadinessScore(state),
      }
      break
    case 'HYDRATE':
      next = action.payload
      break
    default:
      next = state
  }

  // Always recompute score after mutations that affect it
  if (action.type !== 'RECOMPUTE_SCORE' && action.type !== 'HYDRATE') {
    next = { ...next, readinessScore: computeReadinessScore(next) }
  }
  return next
}

export function createInitialState(): PlacementSuiteState {
  const state = loadState()
  return { ...state, readinessScore: computeReadinessScore(state) }
}

export function getPersistKey(): string {
  return STORAGE_KEY
}

export function saveState(state: PlacementSuiteState): void {
  persistState(state)
}

export { reducer, defaultState }
