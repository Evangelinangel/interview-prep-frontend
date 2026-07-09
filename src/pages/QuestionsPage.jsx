import { useState, useEffect } from 'react'
import { useNavigate, NavLink } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import api from '../api/axios'

const NAV_ITEMS = [
  { icon: '⊞', label: 'Dashboard',      to: '/dashboard' },
  { icon: '📄', label: 'My Resume',      to: '/resume' },
  { icon: '🎯', label: 'Mock Interview', to: '/mock' },
  { icon: '💡', label: 'AI Questions',   to: '/questions' },
  { icon: '🧩', label: 'Coding',         to: '/coding' },
  { icon: '📈', label: 'Progress',       to: '/progress' },
]

const DIFFICULTY_COLORS = {
  Easy:   { bg: '#d1fae5', color: '#065f46' },
  Medium: { bg: '#fef3c7', color: '#92400e' },
  Hard:   { bg: '#fee2e2', color: '#991b1b' },
}

const CATEGORY_ICONS = {
  Technical:      '💻',
  HR:             '🤝',
  'System Design':'🏗️',
}

function Sidebar({ onLogout, user }) {
  return (
    <nav className="sidebar">
      <div className="sidebar-brand">
        <div className="logo-mark">
          <span className="logo-dot" />
          PrepAI
        </div>
      </div>
      <div className="sidebar-nav">
        {NAV_ITEMS.map(item => (
          <NavLink key={item.to} to={item.to}
            className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}>
            <span className="nav-icon">{item.icon}</span>
            {item.label}
          </NavLink>
        ))}
      </div>
      <div className="sidebar-footer">
        <div style={{
          padding: '10px 12px', background: '#2d2d4e',
          borderRadius: '6px', marginBottom: 8,
        }}>
          <div style={{ fontSize: '14px', fontWeight: 600, color: '#fff' }}>
            {user?.fullName}
          </div>
          <div style={{ fontSize: '12px', color: '#aaa', marginTop: 2 }}>
            {user?.email}
          </div>
        </div>
        <button className="btn btn-ghost btn-sm" style={{ width: '100%' }} onClick={onLogout}>
          Sign out
        </button>
      </div>
    </nav>
  )
}

// ── Question card with working toggle ────────────────────────────────────────
function QuestionCard({ question, index }) {
  const [open, setOpen] = useState(false)
  const diff = DIFFICULTY_COLORS[question.difficulty] || DIFFICULTY_COLORS.Medium

  return (
    <div className="card" style={{ cursor: 'pointer' }}>

      {/* Clickable header — toggles the answer */}
      <div
        style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}
        onClick={() => setOpen(prev => !prev)}
      >
        {/* Number circle */}
        <div style={{
          width: 32, height: 32, borderRadius: '50%',
          background: '#f0f0f0', border: '1px solid #ddd',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: '13px', fontWeight: 700, color: '#555',
          flexShrink: 0,
        }}>
          {index + 1}
        </div>

        {/* Badges + text */}
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 8 }}>
            <span style={{
              fontSize: '11px', fontWeight: 600, padding: '2px 8px',
              borderRadius: 99, background: diff.bg, color: diff.color,
            }}>
              {question.difficulty}
            </span>
            <span className="badge badge-primary" style={{ fontSize: '11px' }}>
              {CATEGORY_ICONS[question.category] || '📋'} {question.category}
            </span>
            {question.skill && (
              <span style={{
                fontSize: '11px', fontWeight: 500, padding: '2px 8px',
                borderRadius: 99, background: '#f0f0f0', color: '#555',
                border: '1px solid #ddd',
              }}>
                {question.skill}
              </span>
            )}
          </div>

          <p style={{ color: '#1a1a2e', fontWeight: 500, fontSize: '15px', lineHeight: 1.5 }}>
            {question.questionText}
          </p>
        </div>

        {/* Arrow */}
        <div style={{
          color: '#888', fontSize: '14px', flexShrink: 0, marginTop: 4,
          transition: 'transform 0.2s',
          transform: open ? 'rotate(180deg)' : 'rotate(0deg)',
        }}>
          ▼
        </div>
      </div>

      {/* ── Sample answer — only shown when open is true ── */}
      {open && (
        <div style={{
          marginTop: 16,
          paddingTop: 16,
          borderTop: '2px solid #e8e8e8',
        }}>
          <div style={{
            fontSize: '11px', fontWeight: 700, color: '#15803d',
            marginBottom: 8, letterSpacing: '0.05em',
          }}>
            💡 SAMPLE ANSWER
          </div>
          <p style={{ fontSize: '14px', lineHeight: 1.7, color: '#444' }}>
            {question.sampleAnswer || 'No sample answer available.'}
          </p>
        </div>
      )}
    </div>
  )
}

// ── Main page ─────────────────────────────────────────────────────────────────
export default function QuestionsPage() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const [questions,   setQuestions]   = useState([])
  const [loading,     setLoading]     = useState(true)
  const [generating,  setGenerating]  = useState(false)
  const [difficulty,  setDifficulty]  = useState('Medium')
  const [filter,      setFilter]      = useState('All')
  const [error,       setError]       = useState('')

  function handleLogout() { logout(); navigate('/login') }

  useEffect(() => {
    api.get('/questions')
      .then(res => setQuestions(res.data))
      .catch(() => setQuestions([]))
      .finally(() => setLoading(false))
  }, [])

  async function handleGenerate() {
    setGenerating(true)
    setError('')
    try {
      const res = await api.post(`/questions/generate?difficulty=${difficulty}`)
      setQuestions(res.data)
      setFilter('All')
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to generate questions. Check your API key.')
    } finally {
      setGenerating(false)
    }
  }

  const filtered = filter === 'All'
    ? questions
    : questions.filter(q => q.category === filter)

  const counts = {
    All:             questions.length,
    Technical:       questions.filter(q => q.category === 'Technical').length,
    HR:              questions.filter(q => q.category === 'HR').length,
    'System Design': questions.filter(q => q.category === 'System Design').length,
  }

  return (
    <div className="dashboard-layout">
      <Sidebar onLogout={handleLogout} user={user} />

      <div className="main-area">
        <div className="main-header">
          <div>
            <h2 style={{ fontSize: '17px', fontWeight: 700 }}>AI Questions</h2>
            <p style={{ fontSize: '13px', marginTop: 2 }}>
              Generated from your resume skills
            </p>
          </div>
        </div>

        <div className="main-content" style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>

          {/* Generate panel */}
          <div className="card" style={{ display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
            <div style={{ flex: 1, minWidth: 200 }}>
              <div style={{ fontWeight: 700, color: '#1a1a2e', marginBottom: 4 }}>
                Generate New Questions
              </div>
              <p style={{ fontSize: '13px' }}>
                AI will read your resume and create 10 personalised questions.
                {questions.length > 0 && ' This will replace your current set.'}
              </p>
            </div>

            {/* Difficulty buttons */}
            <div style={{ display: 'flex', gap: 6 }}>
              {['Easy', 'Medium', 'Hard'].map(d => (
                <button key={d}
                  onClick={() => setDifficulty(d)}
                  className="btn btn-sm"
                  style={{
                    background: difficulty === d ? '#4f46e5' : '#f0f0f0',
                    color:      difficulty === d ? '#fff'    : '#555',
                    border:     `1px solid ${difficulty === d ? '#4f46e5' : '#ddd'}`,
                  }}>
                  {d}
                </button>
              ))}
            </div>

            <button
              className="btn btn-primary"
              onClick={handleGenerate}
              disabled={generating}
              style={{ minWidth: 160 }}
            >
              {generating
                ? <><span className="spinner" /> Generating…</>
                : '✨ Generate Questions'}
            </button>
          </div>

          {error && <div className="alert alert-error">⚠ {error}</div>}

          {/* Filter tabs */}
          {questions.length > 0 && (
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {['All', 'Technical', 'HR', 'System Design'].map(cat => (
                <button key={cat}
                  onClick={() => setFilter(cat)}
                  className="btn btn-sm"
                  style={{
                    background: filter === cat ? '#ede9fe' : '#fff',
                    color:      filter === cat ? '#4f46e5' : '#555',
                    border:     `1px solid ${filter === cat ? '#4f46e5' : '#ddd'}`,
                  }}>
                  {CATEGORY_ICONS[cat] || '📋'} {cat}
                  <span style={{
                    marginLeft: 4, background: '#f0f0f0',
                    padding: '1px 6px', borderRadius: 99,
                    fontSize: '11px', color: '#555',
                  }}>
                    {counts[cat]}
                  </span>
                </button>
              ))}
            </div>
          )}

          {/* Hint text */}
          {questions.length > 0 && (
            <p style={{ fontSize: '13px', color: '#888' }}>
              👆 Click any question to reveal the sample answer
            </p>
          )}

          {/* Question list */}
          {loading ? (
            <p style={{ color: '#888' }}>Loading questions…</p>
          ) : generating ? (
            <div className="empty-state">
              <div style={{ fontSize: '3rem' }}>🤖</div>
              <h2>Generating your questions…</h2>
              <p>This takes about 10–15 seconds.</p>
            </div>
          ) : filtered.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">💡</div>
              <h2>No questions yet</h2>
              <p>
                {questions.length === 0
                  ? 'Upload your resume first, then click Generate Questions.'
                  : 'No questions in this category.'}
              </p>
              {questions.length === 0 && (
                <button className="btn btn-ghost" onClick={() => navigate('/resume')}>
                  Upload Resume →
                </button>
              )}
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {filtered.map((q, i) => (
                <QuestionCard key={q.id} question={q} index={i} />
              ))}
            </div>
          )}

        </div>
      </div>
    </div>
  )
}
