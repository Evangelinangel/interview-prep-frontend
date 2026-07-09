import { useNavigate, NavLink } from 'react-router-dom'
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis } from 'recharts'
import { useAuth } from '../context/AuthContext'

const NAV_ITEMS = [
  { icon: '⊞', label: 'Dashboard',     to: '/dashboard' },
  { icon: '📄', label: 'My Resume',     to: '/resume' },
  { icon: '🎯', label: 'Mock Interview',to: '/mock' },
  { icon: '💡', label: 'AI Questions',  to: '/questions' },
  { icon: '🧩', label: 'Coding',        to: '/coding' },
  { icon: '📈', label: 'Progress',      to: '/progress' },
]

function Sidebar({ onLogout, user }) {
  return (
    <nav className="sidebar">
      <div className="sidebar-brand">
        <div className="logo-mark"><span className="logo-dot" />PrepAI</div>
        <div style={{marginTop:8,fontSize:'0.75rem',color:'var(--text-3)'}}>Interview Platform</div>
      </div>
      <div className="sidebar-nav">
        {NAV_ITEMS.map(item => (
          <NavLink key={item.to} to={item.to} className={({isActive}) => `nav-item${isActive?' active':''}`}>
            <span className="nav-icon">{item.icon}</span>{item.label}
          </NavLink>
        ))}
      </div>
      <div className="sidebar-footer">
        <div style={{padding:'10px 12px',background:'var(--surface-2)',borderRadius:'var(--r-sm)',marginBottom:8}}>
          <div style={{fontSize:'0.875rem',fontWeight:600,color:'var(--text-1)'}}>{user?.fullName}</div>
          <div style={{fontSize:'0.75rem',color:'var(--text-3)',marginTop:2}}>{user?.email}</div>
        </div>
        <button className="btn btn-ghost btn-sm" style={{width:'100%'}} onClick={onLogout}>Sign out</button>
      </div>
    </nav>
  )
}

const SCORE_DATA = [
  {week:'W1',score:42},{week:'W2',score:55},{week:'W3',score:61},
  {week:'W4',score:70},{week:'W5',score:68},{week:'W6',score:78},{week:'W7',score:85},
]
const SKILL_DATA = [
  {subject:'DSA',A:72},{subject:'System Design',A:50},{subject:'SQL',A:80},
  {subject:'Behavioural',A:65},{subject:'Java',A:88},{subject:'Spring Boot',A:60},
]
const RECENT = [
  {id:1,name:'Java Backend — 10 Qs',time:'2 hours ago',score:82,dot:'indigo'},
  {id:2,name:'SQL Deep Dive — 8 Qs', time:'Yesterday',  score:76,dot:'emerald'},
  {id:3,name:'System Design Intro',  time:'3 days ago', score:54,dot:'warning'},
]

function ChartTooltip({active,payload,label}) {
  if (!active||!payload?.length) return null
  return (
    <div style={{background:'var(--surface-2)',border:'1px solid var(--border-2)',borderRadius:'var(--r-sm)',padding:'8px 12px',fontSize:'0.8125rem'}}>
      <div style={{color:'var(--text-2)',marginBottom:2}}>{label}</div>
      <div style={{color:'#a5b4fc',fontWeight:700}}>Score: {payload[0].value}</div>
    </div>
  )
}

export default function DashboardPage() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  function handleLogout() { logout(); navigate('/login') }

  return (
    <div className="dashboard-layout">
      <Sidebar onLogout={handleLogout} user={user} />
      <div className="main-area">
        <div className="main-header">
          <div>
            <h2 style={{fontSize:'1.125rem',fontWeight:700}}>Dashboard</h2>
            <p style={{fontSize:'0.8125rem',marginTop:2}}>Welcome back, <strong style={{color:'var(--text-1)'}}>{user?.fullName?.split(' ')[0]}</strong> 👋</p>
          </div>
          <div style={{display:'flex',gap:8,alignItems:'center'}}>
            <span className="badge badge-primary">{user?.role}</span>
            <button className="btn btn-primary btn-sm" onClick={() => navigate('/mock')}>+ Start Session</button>
          </div>
        </div>
        <div className="main-content" style={{display:'flex',flexDirection:'column',gap:32}}>
          <div className="stats-grid">
            {[
              {icon:'🎯',bg:'rgba(99,102,241,.15)', value:'14', label:'Sessions completed', change:'3 this week',up:true},
              {icon:'⭐',bg:'rgba(16,185,129,.15)', value:'78', label:'Avg. score',          change:'↑ from 61',  up:true},
              {icon:'⏱',bg:'rgba(245,158,11,.15)', value:'6h', label:'Total practice time', change:'2h this week',up:true},
              {icon:'🧩',bg:'rgba(244,63,94,.15)',  value:'3',  label:'Coding challenges',   change:'1 pending',  up:false},
            ].map((s,i) => (
              <div key={i} className="stat-card">
                <div className="stat-icon" style={{background:s.bg}}>{s.icon}</div>
                <div>
                  <div className="stat-value">{s.value}</div>
                  <div className="stat-label">{s.label}</div>
                </div>
                <div className={`stat-change ${s.up?'up':'down'}`}>{s.change}</div>
              </div>
            ))}
          </div>
          <div className="grid-2">
            <div>
              <div className="section-title">Score over time</div>
              <div className="chart-card">
                <ResponsiveContainer width="100%" height={200}>
                  <AreaChart data={SCORE_DATA} margin={{top:5,right:10,left:-20,bottom:0}}>
                    <defs>
                      <linearGradient id="sg" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%"  stopColor="#6366f1" stopOpacity={0.35}/>
                        <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border)"/>
                    <XAxis dataKey="week" tick={{fill:'var(--text-3)',fontSize:11}} axisLine={false} tickLine={false}/>
                    <YAxis domain={[0,100]} tick={{fill:'var(--text-3)',fontSize:11}} axisLine={false} tickLine={false}/>
                    <Tooltip content={<ChartTooltip/>}/>
                    <Area type="monotone" dataKey="score" stroke="#6366f1" strokeWidth={2.5} fill="url(#sg)" dot={{fill:'#6366f1',r:3}}/>
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>
            <div>
              <div className="section-title">Skill coverage</div>
              <div className="chart-card">
                <ResponsiveContainer width="100%" height={200}>
                  <RadarChart data={SKILL_DATA}>
                    <PolarGrid stroke="var(--border)"/>
                    <PolarAngleAxis dataKey="subject" tick={{fill:'var(--text-2)',fontSize:10}}/>
                    <PolarRadiusAxis angle={30} domain={[0,100]} tick={false} axisLine={false}/>
                    <Radar dataKey="A" stroke="#10b981" fill="#10b981" fillOpacity={0.2} strokeWidth={2}/>
                  </RadarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
          <div className="grid-2">
            <div>
              <div className="section-title">Recent sessions</div>
              <div className="activity-list">
                {RECENT.map(s => (
                  <div key={s.id} className="activity-item">
                    <div className={`activity-dot ${s.dot}`}/>
                    <div className="activity-info">
                      <div className="activity-name">{s.name}</div>
                      <div className="activity-time">{s.time}</div>
                    </div>
                    <div className="activity-score">{s.score}%</div>
                  </div>
                ))}
              </div>
            </div>
            <div>
              <div className="section-title">Your skills</div>
              <div className="chart-card">
                <div className="skill-grid">
                  {['Java','Spring Boot','React','SQL','DSA','REST APIs','Docker'].map(s => (
                    <span key={s} className="badge badge-primary">{s}</span>
                  ))}
                </div>
                <p style={{fontSize:'0.8125rem',marginTop:16}}>Upload your resume to auto-detect skills and generate personalised questions.</p>
                <button className="btn btn-ghost btn-sm" style={{marginTop:12}} onClick={() => navigate('/resume')}>Upload resume →</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
