import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext.jsx'
import './Header.css'

function Header(props) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  async function handleLogout() {
    try {
      await logout()
      navigate('/login', { replace: true })
    } catch (error) {
      console.error('Unable to sign out', error)
    }
  }

  return (
    <header className="header">
      <div className="header-content">
        <Link className="header-title" to={user ? '/dashboard' : '/login'}>
          {props.title}
        </Link>

        <nav className="header-links" aria-label="Main navigation">
          {user ? (
            <>
              <Link to="/dashboard">{props.dashboardLabel}</Link>
              <Link to="/markets">{props.marketsLabel}</Link>
              <Link to="/portfolio">{props.portfolioLabel}</Link>
              <button className="header-auth-button" type="button" onClick={handleLogout}>
                Sign out
              </button>
            </>
          ) : (
            <>
              <Link to="/login">Sign in</Link>
              <Link to="/signup">Create account</Link>
            </>
          )}
        </nav>
      </div>
    </header>
  )
}

export default Header