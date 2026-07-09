import { useState, useEffect, useRef, useCallback } from 'react'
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

function Sidebar({ onLogout, user }) {
  return (
    <nav className="sidebar">
      <div className="sidebar-brand">
        <div className="logo-mark"><span className="logo-dot" />PrepAI</div>
        <div style={{ marginTop: 8, fontSize: '0.75rem', color: 'var(--text-3)' }}>Interview Platform</div>
      </div>
      <div className="sidebar-nav">
        {NAV_ITEMS.map(item => (
          <NavLink key={item.to} to={item.to}
            className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}>
            <span className="nav-icon">{item.icon}</span>{item.label}
          </NavLink>
        ))}
      </div>
      <div className="sidebar-footer">
        <div style={{ padding: '10px 12px', background: 'var(--surface-2)', borderRadius: 'var(--r-sm)', marginBottom: 8 }}>
          <div style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-1)' }}>{user?.fullName}</div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-3)', marginTop: 2 }}>{user?.email}</div>
        </div>
        <button className="btn btn-ghost btn-sm" style={{ width: '100%' }} onClick={onLogout}>Sign out</button>
      </div>
    </nav>
  )
}

// ── Timer component ───────────────────────────────────────────────────────────
function Timer({ seconds, totalSeconds }) {
  const mins = Math.floor(seconds / 60)
  const secs = seconds % 60
  const pct  = (seconds / totalSeconds) * 100
  const color = seconds < 120 ? 'var(--danger)' : seconds < 300 ? 'var(--warning)' : 'var(--emerald)'

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
      <div style={{
        width: 48, height: 48, borderRadius: '50%',
        background: `conic-gradient(${color} ${pct}%, var(--surface-2) 0%)`,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        position: 'relative',
      }}>
        <div style={{
          width: 38, height: 38, borderRadius: '50%',
          background: 'var(--surface)', display: 'flex',
          alignItems: 'center', justifyContent: 'center',
          fontSize: '0.65rem', fontWeight: 700, color,
        }}>
          {String(mins).padStart(2,'0')}:{String(secs).padStart(2,'0')}
        </div>
      </div>
      <div style={{ fontSize: '0.75rem', color: 'var(--text-3)' }}>
        {seconds < 120 ? '⚠ Running out!' : 'Time left'}
      </div>
    </div>
  )
}

// ── Score ring ────────────────────────────────────────────────────────────────
function ScoreRing({ score }) {
  const color = score >= 80 ? 'var(--emerald)' : score >= 60 ? 'var(--warning)' : 'var(--danger)'
  return (
    <div style={{
      width: 80, height: 80, borderRadius: '50%',
      background: `conic-gradient(${color} ${score}%, var(--surface-2) 0%)`,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
    }}>
      <div style={{
        width: 62, height: 62, borderRadius: '50%',
        background: 'var(--surface)', display: 'flex',
        flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
      }}>
        <div style={{ fontSize: '1.25rem', fontWeight: 800, color }}>{score}</div>
        <div style={{ fontSize: '0.6rem', color: 'var(--text-3)' }}>/ 100</div>
      </div>
    </div>
  )
}

// ── States: 'setup' | 'active' | 'feedback' | 'results' ──────────────────────
export default function MockInterviewPage() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const TOTAL_SECONDS = 30 * 60  // 30 minutes

  const [stage,      setStage]      = useState('setup')
  const [difficulty, setDifficulty] = useState('Medium')
  const [session,    setSession]    = useState(null)
  const [questions,  setQuestions]  = useState([])
  const [currentIdx, setCurrentIdx] = useState(0)
  const [answer,     setAnswer]     = useState('')
  const [feedback,   setFeedback]   = useState(null)
  const [allFeedback,setAllFeedback]= useState([])
  const [timeLeft,   setTimeLeft]   = useState(TOTAL_SECONDS)
  const [loading,    setLoading]    = useState(false)
  const [error,      setError]      = useState('')
  const timerRef = useRef(null)
  const startTimeRef = useRef(null)

  function handleLogout() { logout(); navigate('/login') }

  // ── Timer logic ───────────────────────────────────────────────────────────
  const startTimer = useCallback(() => {
    startTimeRef.current = Date.now()
    timerRef.current = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(timerRef.current)
          handleTimeUp()
          return 0
        }
        return prev - 1
      })
    }, 1000)
  }, [])

  function stopTimer() {
    if (timerRef.current) clearInterval(timerRef.current)
  }

  function getElapsedSeconds() {
    return startTimeRef.current
      ? Math.floor((Date.now() - startTimeRef.current) / 1000)
      : 0
  }

  useEffect(() => { return () => stopTimer() }, [])

  // ── Start session ─────────────────────────────────────────────────────────
  async function handleStart() {
    setLoading(true); setError('')
    try {
      const res = await api.post(`/mock/start?difficulty=${difficulty}`)
      setSession(res.data)
      setQuestions(res.data.answers || [])
      setCurrentIdx(0)
      setAllFeedback([])
      setTimeLeft(TOTAL_SECONDS)
      setStage('active')
      startTimer()
    } catch (e) {
      setError(e.response?.data?.error || 'Failed to start session.')
    } finally { setLoading(false) }
  }

  // ── Submit answer ─────────────────────────────────────────────────────────
  async function handleSubmitAnswer() {
    if (!answer.trim()) return
    setLoading(true)
    const q = questions[currentIdx]
    try {
      const res = await api.post(`/mock/${session.id}/answer`, {
        questionText: q.questionText,
        category:     q.category,
        userAnswer:   answer,
      })
      setFeedback(res.data)
      setAllFeedback(prev => [...prev, { ...res.data, questionText: q.questionText }])
      setStage('feedback')
    } catch (e) {
      setError('Failed to get feedback. Please try again.')
    } finally { setLoading(false) }
  }

  // ── Next question ─────────────────────────────────────────────────────────
  function handleNext() {
    if (currentIdx + 1 >= questions.length) {
      handleFinish()
    } else {
      setCurrentIdx(i => i + 1)
      setAnswer('')
      setFeedback(null)
      setStage('active')
    }
  }

  // ── Finish session ────────────────────────────────────────────────────────
  async function handleFinish() {
    stopTimer()
    try {
      await api.post(`/mock/${session.id}/complete`, {
        timeTakenSeconds: getElapsedSeconds(),
      })
    } catch (e) { console.error(e) }
    setStage('results')
  }

  function handleTimeUp() { handleFinish() }

  // ── Skip question ─────────────────────────────────────────────────────────
  function handleSkip() {
    if (currentIdx + 1 >= questions.length) {
      handleFinish()
    } else {
      setCurrentIdx(i => i + 1)
      setAnswer('')
      setStage('active')
    }
  }

  const avgScore = allFeedback.length
    ? Math.round(allFeedback.reduce((s, f) => s + (f.score || 0), 0) / allFeedback.length)
    : 0

  const q = questions[currentIdx]

  // ─────────────────────────────────────────────────────────────────────────
  // RENDER
  // ─────────────────────────────────────────────────────────────────────────
  return (
    <div className="dashboard-layout">
      <Sidebar onLogout={handleLogout} user={user} />

      <div className="main-area">

        {/* ── SETUP SCREEN ─────────────────────────────────────────────── */}
        {stage === 'setup' && (
          <>
            <div className="main-header">
              <div>
                <h2 style={{ fontSize: '1.125rem', fontWeight: 700 }}>Mock Interview</h2>
                <p style={{ fontSize: '0.8125rem', marginTop: 2 }}>Simulate a real interview with AI feedback</p>
              </div>
            </div>
            <div className="main-content">
              <div style={{ maxWidth: 520, margin: '0 auto' }}>
                <div className="halo-card">
                  <div className="halo-card-inner" style={{ padding: 40 }}>
                    <div style={{ textAlign: 'center', marginBottom: 32 }}>
                      <div style={{ fontSize: '3rem', marginBottom: 12 }}>🎯</div>
                      <h2 style={{ marginBottom: 8 }}>Ready to interview?</h2>
                      <p>You'll get 10 questions and 30 minutes. Answer each one and receive instant AI feedback.</p>
                    </div>

                    {/* Difficulty */}
                    <div style={{ marginBottom: 28 }}>
                      <div style={{ fontSize: '0.8125rem', fontWeight: 600, color: 'var(--text-2)', marginBottom: 10 }}>
                        SELECT DIFFICULTY
                      </div>
                      <div style={{ display: 'flex', gap: 10 }}>
                        {['Easy', 'Medium', 'Hard'].map(d => (
                          <button key={d}
                            onClick={() => setDifficulty(d)}
                            style={{
                              flex: 1, padding: '12px 0', borderRadius: 'var(--r-sm)',
                              border: `2px solid ${difficulty === d ? 'var(--primary)' : 'var(--border)'}`,
                              background: difficulty === d ? 'rgba(99,102,241,.15)' : 'var(--surface-2)',
                              color: difficulty === d ? '#a5b4fc' : 'var(--text-2)',
                              fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit',
                              transition: 'all 0.15s ease',
                            }}>
                            {d === 'Easy' ? '🟢' : d === 'Medium' ? '🟡' : '🔴'} {d}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Info cards */}
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10, marginBottom: 28 }}>
                      {[
                        { icon: '❓', label: '10 Questions' },
                        { icon: '⏱', label: '30 Minutes' },
                        { icon: '🤖', label: 'AI Feedback' },
                      ].map(item => (
                        <div key={item.label} style={{
                          background: 'var(--surface-2)', borderRadius: 'var(--r-sm)',
                          padding: '12px 8px', textAlign: 'center',
                          border: '1px solid var(--border)',
                        }}>
                          <div style={{ fontSize: '1.25rem', marginBottom: 4 }}>{item.icon}</div>
                          <div style={{ fontSize: '0.75rem', color: 'var(--text-2)', fontWeight: 500 }}>{item.label}</div>
                        </div>
                      ))}
                    </div>

                    {error && <div className="alert alert-error" style={{ marginBottom: 16 }}>⚠ {error}</div>}

                    <button className="btn btn-primary btn-lg" onClick={handleStart} disabled={loading}>
                      {loading ? <><span className="spinner" /> Starting…</> : '🚀 Start Interview'}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </>
        )}

        {/* ── ACTIVE QUESTION ──────────────────────────────────────────── */}
        {(stage === 'active' || stage === 'feedback') && q && (
          <>
            <div className="main-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                <div style={{ fontSize: '0.875rem', color: 'var(--text-2)' }}>
                  Question <strong style={{ color: 'var(--text-1)' }}>{currentIdx + 1}</strong> of {questions.length}
                </div>
                <div style={{
                  height: 6, width: 160, background: 'var(--surface-2)',
                  borderRadius: 99, overflow: 'hidden',
                }}>
                  <div style={{
                    height: '100%', borderRadius: 99,
                    width: `${((currentIdx + 1) / questions.length) * 100}%`,
                    background: 'var(--primary)', transition: 'width 0.3s ease',
                  }} />
                </div>
              </div>
              <Timer seconds={timeLeft} totalSeconds={TOTAL_SECONDS} />
            </div>

            <div className="main-content" style={{ maxWidth: 760 }}>

              {/* Question card */}
              <div className="card" style={{ marginBottom: 20 }}>
                <div style={{ display: 'flex', gap: 10, marginBottom: 14, flexWrap: 'wrap' }}>
                  <span className="badge badge-primary">{q.category}</span>
                  <span style={{
                    fontSize: '0.72rem', fontWeight: 600, padding: '2px 8px', borderRadius: 99,
                    background: q.difficulty === 'Hard' ? 'rgba(244,63,94,.15)' : q.difficulty === 'Easy' ? 'rgba(16,185,129,.15)' : 'rgba(245,158,11,.15)',
                    color: q.difficulty === 'Hard' ? '#fda4af' : q.difficulty === 'Easy' ? '#6ee7b7' : '#fcd34d',
                  }}>{q.difficulty}</span>
                </div>
                <p style={{ fontSize: '1.0625rem', fontWeight: 600, color: 'var(--text-1)', lineHeight: 1.6 }}>
                  {q.questionText}
                </p>
              </div>

              {/* Answer area */}
              {stage === 'active' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                  <textarea
                    value={answer}
                    onChange={e => setAnswer(e.target.value)}
                    placeholder="Type your answer here… Be specific, use examples, explain your reasoning."
                    rows={7}
                    style={{
                      width: '100%', background: 'var(--surface)', border: '1px solid var(--border)',
                      borderRadius: 'var(--r-md)', padding: '14px 16px',
                      color: 'var(--text-1)', fontSize: '0.9375rem', fontFamily: 'inherit',
                      resize: 'vertical', outline: 'none', lineHeight: 1.7,
                      transition: 'border-color 0.15s ease',
                    }}
                    onFocus={e => e.target.style.borderColor = 'var(--primary)'}
                    onBlur={e  => e.target.style.borderColor = 'var(--border)'}
                  />
                  <div style={{ display: 'flex', gap: 10, justifyContent: 'space-between', alignItems: 'center' }}>
                    <button className="btn btn-ghost btn-sm" onClick={handleSkip}>
                      Skip →
                    </button>
                    <div style={{ display: 'flex', gap: 10 }}>
                      <div style={{ fontSize: '0.8125rem', color: 'var(--text-3)', alignSelf: 'center' }}>
                        {answer.trim().split(/\s+/).filter(Boolean).length} words
                      </div>
                      <button
                        className="btn btn-primary"
                        onClick={handleSubmitAnswer}
                        disabled={loading || !answer.trim()}
                      >
                        {loading ? <><span className="spinner" /> Evaluating…</> : 'Submit Answer →'}
                      </button>
                    </div>
                  </div>
                  {error && <div className="alert alert-error">⚠ {error}</div>}
                </div>
              )}

              {/* AI Feedback */}
              {stage === 'feedback' && feedback && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>

                  {/* Score */}
                  <div className="card" style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
                    <ScoreRing score={feedback.score || 0} />
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 700, color: 'var(--text-1)', marginBottom: 6 }}>
                        AI Feedback
                      </div>
                      <p style={{ fontSize: '0.9rem', lineHeight: 1.7 }}>{feedback.aiFeedback}</p>
                    </div>
                  </div>

                  {/* Suggested answer */}
                  {feedback.suggestedAnswer && (
                    <div style={{
                      background: 'rgba(16,185,129,.06)', border: '1px solid rgba(16,185,129,.2)',
                      borderRadius: 'var(--r-md)', padding: 20,
                    }}>
                      <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--emerald)', marginBottom: 8 }}>
                        💡 SUGGESTED ANSWER
                      </div>
                      <p style={{ fontSize: '0.9rem', lineHeight: 1.7, color: 'var(--text-2)' }}>
                        {feedback.suggestedAnswer}
                      </p>
                    </div>
                  )}

                  {/* Your answer (collapsed) */}
                  <div style={{
                    background: 'var(--surface-2)', borderRadius: 'var(--r-md)', padding: 16,
                    border: '1px solid var(--border)',
                  }}>
                    <div style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-3)', marginBottom: 6 }}>
                      YOUR ANSWER
                    </div>
                    <p style={{ fontSize: '0.875rem', color: 'var(--text-2)', lineHeight: 1.6 }}>
                      {answer}
                    </p>
                  </div>

                  <button className="btn btn-primary btn-lg" onClick={handleNext}>
                    {currentIdx + 1 >= questions.length ? '🏁 Finish Interview' : 'Next Question →'}
                  </button>
                </div>
              )}
            </div>
          </>
        )}

        {/* ── RESULTS SCREEN ───────────────────────────────────────────── */}
        {stage === 'results' && (
          <>
            <div className="main-header">
              <h2 style={{ fontSize: '1.125rem', fontWeight: 700 }}>Interview Complete!</h2>
            </div>
            <div className="main-content">

              {/* Overall score */}
              <div className="card" style={{ textAlign: 'center', padding: 40, marginBottom: 24 }}>
                <ScoreRing score={avgScore} />
                <h2 style={{ marginTop: 16, marginBottom: 8 }}>
                  {avgScore >= 80 ? '🎉 Excellent!' : avgScore >= 60 ? '👍 Good job!' : '💪 Keep practising!'}
                </h2>
                <p style={{ marginBottom: 20 }}>
                  You answered {allFeedback.length} of {questions.length} questions
                </p>
                <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
                  <button className="btn btn-primary" onClick={() => {
                    setStage('setup'); setAllFeedback([]); setCurrentIdx(0); setAnswer('')
                  }}>
                    🔄 Try Again
                  </button>
                  <button className="btn btn-ghost" onClick={() => navigate('/dashboard')}>
                    Back to Dashboard
                  </button>
                </div>
              </div>

              {/* Per-question breakdown */}
              <div className="section-title">Answer Breakdown</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {allFeedback.map((f, i) => (
                  <div key={i} className="card" style={{ display: 'flex', gap: 16, alignItems: 'flex-start' }}>
                    <div style={{
                      width: 44, height: 44, borderRadius: '50%', flexShrink: 0,
                      background: `conic-gradient(${f.score >= 70 ? 'var(--emerald)' : f.score >= 50 ? 'var(--warning)' : 'var(--danger)'} ${f.score}%, var(--surface-2) 0%)`,
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                    }}>
                      <div style={{
                        width: 34, height: 34, borderRadius: '50%',
                        background: 'var(--surface)', display: 'flex',
                        alignItems: 'center', justifyContent: 'center',
                        fontSize: '0.75rem', fontWeight: 800,
                        color: f.score >= 70 ? 'var(--emerald)' : f.score >= 50 ? 'var(--warning)' : 'var(--danger)',
                      }}>
                        {f.score}
                      </div>
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontWeight: 600, fontSize: '0.875rem', color: 'var(--text-1)', marginBottom: 4 }}>
                        Q{i + 1}: {f.questionText}
                      </div>
                      <p style={{ fontSize: '0.8125rem', lineHeight: 1.6 }}>{f.aiFeedback}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}

      </div>
    </div>
  )
}
