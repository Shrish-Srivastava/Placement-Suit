import {
  createContext,
  useContext,
  useMemo,
  useReducer,
  useEffect,
  type ReactNode,
} from 'react'
import type { PlacementSuiteState } from '../types/state'
import {
  createInitialState,
  saveState,
  reducer,
  type Action,
} from './store'

const StateContext = createContext<{
  state: PlacementSuiteState
  dispatch: React.Dispatch<Action>
} | null>(null)

let saveTimeout: ReturnType<typeof setTimeout> | null = null
const DEBOUNCE_MS = 500

export function StateProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, undefined, () =>
    createInitialState()
  )

  useEffect(() => {
    if (saveTimeout) clearTimeout(saveTimeout)
    saveTimeout = setTimeout(() => {
      saveState(state)
      saveTimeout = null
    }, DEBOUNCE_MS)
    return () => {
      if (saveTimeout) clearTimeout(saveTimeout)
    }
  }, [state])

  const value = useMemo(() => ({ state, dispatch }), [state])
  return (
    <StateContext.Provider value={value}>{children}</StateContext.Provider>
  )
}

export function usePlacementState() {
  const ctx = useContext(StateContext)
  if (!ctx) throw new Error('usePlacementState must be used within StateProvider')
  return ctx
}

export function useDispatch() {
  return usePlacementState().dispatch
}

export function useAppState(): PlacementSuiteState {
  return usePlacementState().state
}
