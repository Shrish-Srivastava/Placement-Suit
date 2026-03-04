import { usePlacementState } from '../store/StateContext'
import styles from './Settings.module.css'

export function Settings() {
  const { state, dispatch } = usePlacementState()
  const prefs = state.preferences

  return (
    <div className={styles.settings}>
      <h1>Settings</h1>
      <p className={styles.subtitle}>Preferences and notifications.</p>

      <div className={styles.card}>
        <h2>Theme</h2>
        <select
          value={prefs.theme}
          onChange={(e) =>
            dispatch({
              type: 'SET_PREFERENCES',
              payload: { theme: e.target.value as 'light' | 'dark' | 'system' },
            })
          }
        >
          <option value="light">Light</option>
          <option value="dark">Dark</option>
          <option value="system">System</option>
        </select>
      </div>

      <div className={styles.card}>
        <h2>Notifications</h2>
        <label className={styles.checkLabel}>
          <input
            type="checkbox"
            checked={prefs.notificationsEnabled}
            onChange={(e) =>
              dispatch({
                type: 'SET_PREFERENCES',
                payload: { notificationsEnabled: e.target.checked },
              })
            }
          />
          Enable in-app notifications (score alerts, interview reminders, etc.)
        </label>
      </div>

      <div className={styles.card}>
        <h2>Practice Completion</h2>
        <p className={styles.hint}>This feeds 10% of your Placement Score. Update when you complete practice problems or mock interviews.</p>
        <input
          type="range"
          min={0}
          max={100}
          value={state.practiceCompleted}
          onChange={(e) =>
            dispatch({ type: 'SET_PRACTICE', payload: Number(e.target.value) })
          }
        />
        <span>{state.practiceCompleted}%</span>
      </div>
    </div>
  )
}
