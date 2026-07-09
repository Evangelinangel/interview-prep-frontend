import { useState, useEffect, useRef } from 'react'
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

function formatFileSize(bytes) {
  if (!bytes) return '0 B'
  if (bytes < 1024) return bytes + ' B'
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB'
  return (bytes / (1024 * 1024)).toFixed(1) + ' MB'
}

function formatDate(dateStr) {
  if (!dateStr) return ''
  return new Date(dateStr).toLocaleDateString('en-IN', {
    day: 'numeric', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit'
  })
}

export default function ResumePage() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const fileInputRef = useRef(null)

  const [resumes, setResumes]       = useState([])
  const [dragging, setDragging]     = useState(false)
  const [uploading, setUploading]   = useState(false)
  const [uploadError, setUploadError] = useState('')
  const [uploadSuccess, setUploadSuccess] = useState('')
  const [loading, setLoading]       = useState(true)

  function handleLogout() { logout(); navigate('/login') }

  // Load existing resumes on page open
  useEffect(() => {
    api.get('/resume/all')
      .then(res => setResumes(res.data))
      .catch(() => setResumes([]))
      .finally(() => setLoading(false))
  }, [])

  // ── Drag & drop handlers ─────────────────────────────────────────────────
  function handleDragOver(e)  { e.preventDefault(); setDragging(true) }
  function handleDragLeave()  { setDragging(false) }
  function handleDrop(e) {
    e.preventDefault()
    setDragging(false)
    const file = e.dataTransfer.files[0]
    if (file) uploadFile(file)
  }

  // ── File input change ────────────────────────────────────────────────────
  function handleFileChange(e) {
    const file = e.target.files[0]
    if (file) uploadFile(file)
  }

  // ── Upload logic ─────────────────────────────────────────────────────────
  async function uploadFile(file) {
    setUploadError('')
    setUploadSuccess('')

    // Client-side validation
    const allowed = ['application/pdf', 'application/msword',
                     'application/vnd.openxmlformats-officedocument.wordprocessingml.document']
    if (!allowed.includes(file.type)) {
      setUploadError('Only PDF and Word (.doc, .docx) files are allowed.')
      return
    }
    if (file.size > 10 * 1024 * 1024) {
      setUploadError('File must be smaller than 10 MB.')
      return
    }

    setUploading(true)
    try {
      const formData = new FormData()
      formData.append('file', file)

      const res = await api.post('/resume/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      })

      // Add new resume to top of list
      setResumes(prev => [res.data, ...prev])
      setUploadSuccess(`✅ "${file.name}" uploaded! ${res.data.skills?.length || 0} skills detected.`)
    } catch (err) {
      setUploadError(err.response?.data?.error || 'Upload failed. Please try again.')
    } finally {
      setUploading(false)
      if (fileInputRef.current) fileInputRef.current.value = ''
    }
  }

  // ── Delete resume ────────────────────────────────────────────────────────
  async function handleDelete(id) {
    if (!window.confirm('Delete this resume?')) return
    try {
      await api.delete(`/resume/${id}`)
      setResumes(prev => prev.filter(r => r.id !== id))
    } catch {
      alert('Failed to delete resume.')
    }
  }

  return (
    <div className="dashboard-layout">
      <Sidebar onLogout={handleLogout} user={user} />

      <div className="main-area">
        <div className="main-header">
          <div>
            <h2 style={{ fontSize: '1.125rem', fontWeight: 700 }}>My Resume</h2>
            <p style={{ fontSize: '0.8125rem', marginTop: 2 }}>
              Upload your resume — we'll extract your skills automatically
            </p>
          </div>
        </div>

        <div className="main-content" style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>

          {/* ── Upload area ─────────────────────────────────────────────── */}
          <div>
            <div className="section-title">Upload Resume</div>

            {/* Drag & drop zone */}
            <div
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              onClick={() => !uploading && fileInputRef.current?.click()}
              style={{
                border: `2px dashed ${dragging ? 'var(--primary)' : 'var(--border-2)'}`,
                borderRadius: 'var(--r-lg)',
                padding: '48px 24px',
                textAlign: 'center',
                cursor: uploading ? 'not-allowed' : 'pointer',
                background: dragging ? 'rgba(99,102,241,.06)' : 'var(--surface)',
                transition: 'all 0.2s ease',
              }}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,.doc,.docx"
                style={{ display: 'none' }}
                onChange={handleFileChange}
              />

              {uploading ? (
                <>
                  <div style={{ fontSize: '2.5rem', marginBottom: 12 }}>⏳</div>
                  <p style={{ color: 'var(--text-1)', fontWeight: 600 }}>Uploading & extracting skills…</p>
                  <p style={{ fontSize: '0.8125rem', marginTop: 4 }}>Please wait</p>
                </>
              ) : (
                <>
                  <div style={{ fontSize: '2.5rem', marginBottom: 12 }}>📄</div>
                  <p style={{ color: 'var(--text-1)', fontWeight: 600, fontSize: '1rem' }}>
                    Drag & drop your resume here
                  </p>
                  <p style={{ fontSize: '0.875rem', marginTop: 6 }}>
                    or <span style={{ color: 'var(--primary)', fontWeight: 600 }}>click to browse</span>
                  </p>
                  <p style={{ fontSize: '0.75rem', marginTop: 10, color: 'var(--text-3)' }}>
                    PDF, DOC, DOCX — max 10 MB
                  </p>
                </>
              )}
            </div>

            {/* Status messages */}
            {uploadError   && <div className="alert alert-error"   style={{ marginTop: 12 }}>⚠ {uploadError}</div>}
            {uploadSuccess && <div className="alert alert-success"  style={{ marginTop: 12 }}>{uploadSuccess}</div>}
          </div>

          {/* ── Resume list ──────────────────────────────────────────────── */}
          <div>
            <div className="section-title">
              Uploaded Resumes {resumes.length > 0 && `(${resumes.length})`}
            </div>

            {loading ? (
              <div style={{ color: 'var(--text-2)', fontSize: '0.875rem' }}>Loading…</div>
            ) : resumes.length === 0 ? (
              <div className="empty-state" style={{ padding: '40px 24px' }}>
                <div className="empty-icon">📂</div>
                <p>No resumes uploaded yet. Upload one above to get started.</p>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                {resumes.map((resume, index) => (
                  <div key={resume.id} className="card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>

                    {/* Header row */}
                    <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                        <div style={{
                          width: 44, height: 44, borderRadius: 'var(--r-sm)',
                          background: 'rgba(99,102,241,.15)',
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          fontSize: '1.25rem', flexShrink: 0,
                        }}>📄</div>
                        <div>
                          <div style={{ fontWeight: 600, color: 'var(--text-1)', fontSize: '0.9375rem' }}>
                            {resume.originalFileName}
                            {index === 0 && (
                              <span className="badge badge-emerald" style={{ marginLeft: 8, fontSize: '0.7rem' }}>
                                Latest
                              </span>
                            )}
                          </div>
                          <div style={{ fontSize: '0.75rem', color: 'var(--text-3)', marginTop: 3 }}>
                            {formatFileSize(resume.fileSize)} · {formatDate(resume.uploadedAt)}
                          </div>
                        </div>
                      </div>
                      <button
                        className="btn btn-ghost btn-sm"
                        onClick={() => handleDelete(resume.id)}
                        style={{ color: 'var(--danger)', flexShrink: 0 }}
                      >
                        Delete
                      </button>
                    </div>

                    {/* Skills */}
                    {resume.skills?.length > 0 ? (
                      <div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-3)', marginBottom: 8, fontWeight: 500 }}>
                          {resume.skills.length} SKILLS DETECTED
                        </div>
                        <div className="skill-grid">
                          {resume.skills.map(skill => (
                            <span key={skill} className="badge badge-primary">{skill}</span>
                          ))}
                        </div>
                      </div>
                    ) : (
                      <p style={{ fontSize: '0.8125rem', color: 'var(--text-3)' }}>
                        No skills detected — make sure your resume lists your tech stack clearly.
                      </p>
                    )}

                    {/* Action */}
                    {index === 0 && (
                      <div style={{ borderTop: '1px solid var(--border)', paddingTop: 12, display: 'flex', gap: 8 }}>
                        <button
                          className="btn btn-primary btn-sm"
                          onClick={() => navigate('/questions')}
                        >
                          Generate AI Questions →
                        </button>
                        <button
                          className="btn btn-ghost btn-sm"
                          onClick={() => navigate('/mock')}
                        >
                          Start Mock Interview
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>
      </div>
    </div>
  )
}
