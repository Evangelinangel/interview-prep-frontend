import { useNavigate, NavLink } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const NAV_ITEMS = [
  { icon: '⊞', label: 'Dashboard',     to: '/dashboard' },
  { icon: '📄', label: 'My Resume',     to: '/resume' },
  { icon: '🎯', label: 'Mock Interview',to: '/mock' },
  { icon: '💡', label: 'AI Questions',  to: '/questions' },
  { icon: '🧩', label: 'Coding',        to: '/coding' },
  { icon: '📈', label: 'Progress',      to: '/progress' },
]

function Placeholder({ title, description, icon }) {
  const navigate = useNavigate()
  const { logout } = useAuth()
  function handleLogout() { logout(); navigate('/login') }

  return (
    <div className="dashboard-layout">
      <nav className="sidebar">
        <div className="sidebar-brand">
          <div className="logo-mark"><span className="logo-dot" />PrepAI</div>
        </div>
        <div className="sidebar-nav">
          {NAV_ITEMS.map(item => (
            <NavLink key={item.to} to={item.to} className={({isActive}) => `nav-item${isActive?' active':''}`}>
              <span className="nav-icon">{item.icon}</span>{item.label}
            </NavLink>
          ))}
        </div>
        <div className="sidebar-footer">
          <button className="btn btn-ghost btn-sm" style={{width:'100%'}} onClick={handleLogout}>Sign out</button>
        </div>
      </nav>
      <div className="main-area">
        <div className="main-header">
          <h2 style={{fontSize:'1.125rem',fontWeight:700}}>{title}</h2>
        </div>
        <div className="main-content">
          <div className="empty-state">
            <div className="empty-icon">{icon}</div>
            <h2>{title}</h2>
            <p>{description}</p>
            <p style={{fontSize:'0.8125rem',color:'var(--text-3)'}}>Coming in the next stage of development.</p>
            <button className="btn btn-ghost" onClick={() => navigate('/dashboard')}>← Back to Dashboard</button>
          </div>
        </div>
      </div>
    </div>
  )
}


export const MockPage      = () => <Placeholder icon="🎯" title="Mock Interview"    description="Timed sessions with AI-generated questions and voice/text answers." />
export const CodingPage    = () => <Placeholder icon="🧩" title="Coding Challenges" description="Solve LeetCode-style problems with an in-browser editor." />
export const ProgressPage  = () => <Placeholder icon="📈" title="Progress"          description="Detailed analytics on your performance across sessions." />
