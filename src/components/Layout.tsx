import { Link, Outlet, useLocation } from 'react-router-dom'
import { useAppState } from '../store/StateContext'
import { getActiveNotifications } from '../lib/notifications'
import styles from './Layout.module.css'

const navItems = [
  { to: '/', label: 'Home' },
  { to: '/dashboard', label: 'Dashboard' },
  { to: '/jobs', label: 'Jobs' },
  { to: '/analyze', label: 'Analyze' },
  { to: '/resume', label: 'Resume' },
  { to: '/applications', label: 'Applications' },
  { to: '/settings', label: 'Settings' },
  { to: '/proof', label: 'Proof' },
]

export function Layout() {
  const location = useLocation()
  const state = useAppState()
  const notifications = getActiveNotifications(state)

  return (
    <div className={styles.layout}>
      <header className={styles.header}>
        <Link to="/" className={styles.brand}>
          Placement Suite
        </Link>
        <nav className={styles.nav}>
          {navItems.map(({ to, label }) => (
            <Link
              key={to}
              to={to}
              className={
                location.pathname === to || (to !== '/' && location.pathname.startsWith(to))
                  ? styles.navLinkActive
                  : styles.navLink
              }
            >
              {label}
            </Link>
          ))}
        </nav>
        {notifications.length > 0 && (
          <div className={styles.notifBadge} title={`${notifications.length} notification(s)`}>
            {notifications.length}
          </div>
        )}
      </header>
      <main className={styles.main}>
        <Outlet />
      </main>
    </div>
  )
}
