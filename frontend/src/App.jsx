import { BrowserRouter, Routes, Route, NavLink, useNavigate, useLocation } from 'react-router-dom'
import { useState } from 'react'
import { Dna, Home, FlaskConical, BarChart3, Sun, Moon, Menu, X, LogIn, LogOut, User as UserIcon } from 'lucide-react'
import HomePage from './pages/Home'
import InputPage from './pages/Input'
import VisualizationPage from './pages/Visualization'
import DashboardPage from './pages/Dashboard'
import LoginPage from './pages/Login'
import SignupPage from './pages/Signup'
import { AlignmentContext } from './context/AlignmentContext'
import { AuthProvider, useAuth } from './context/AuthContext'
import ProtectedRoute from './components/ProtectedRoute'
import './index.css'

function Navbar({ theme, toggleTheme, menuOpen, setMenuOpen }) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const navLinks = [
    { to: '/', label: 'Home', icon: <Home size={16} /> },
    { to: '/input', label: 'Align', icon: <FlaskConical size={16} />, protected: true },
    { to: '/visualize', label: 'Visualize', icon: <Dna size={16} />, protected: true },
    { to: '/dashboard', label: 'Dashboard', icon: <BarChart3 size={16} />, protected: true },
  ]

  const isAuthPage = location.pathname === '/login' || location.pathname === '/signup'

  const handleLogout = () => {
    logout()
    setMenuOpen(false)
    navigate('/')
  }

  return (
    <>
      <nav className="glass" style={{
        position: 'sticky', top: 0, zIndex: 100,
        padding: '0 2rem', height: '60px',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        borderBottom: '1px solid var(--c-border)'
      }}>
        {/* Logo */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer' }} onClick={() => navigate('/')}>
          <div style={{ background: 'linear-gradient(135deg, #3b82f6, #8b5cf6)', borderRadius: '8px', padding: '6px' }}>
            <Dna size={20} color="#fff" />
          </div>
          <span style={{ fontWeight: 800, fontSize: '1.1rem' }} className="gradient-text">GenAlign</span>
        </div>

        {/* Desktop Nav */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }} className="desktop-nav">
          {!isAuthPage && navLinks.map(link => (
            <NavLink key={link.to} to={link.to} end={link.to === '/'}
              style={({ isActive }) => ({
                display: 'flex', alignItems: 'center', gap: '6px',
                padding: '6px 14px', borderRadius: '8px',
                textDecoration: 'none', fontSize: '0.875rem', fontWeight: 500,
                color: isActive ? '#fff' : 'var(--c-text-muted)',
                background: isActive ? 'linear-gradient(135deg, #3b82f6, #8b5cf6)' : 'transparent',
                transition: 'all 0.2s'
              })}>
              {link.icon} {link.label}
            </NavLink>
          ))}
        </div>

        {/* Right controls */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          {user ? (
            <div className="desktop-nav" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
               <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.85rem', fontWeight: 600, color: 'var(--c-text)' }}>
                 <div className="bg-indigo-500/20 text-indigo-400 p-1.5 rounded-full"><UserIcon size={14} /></div>
                 {user.name}
               </div>
               <button onClick={handleLogout} className="btn-outline" style={{ padding: '6px 12px', fontSize: '0.75rem', gap: '4px' }}>
                 <LogOut size={14} /> Logout
               </button>
            </div>
          ) : (
            <div className="desktop-nav" style={{ display: 'flex', gap: '8px' }}>
               <NavLink to="/login" className="btn-outline" style={{ padding: '6px 16px', fontSize: '0.8rem', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '6px' }}>
                 <LogIn size={15} /> Login
               </NavLink>
               <NavLink to="/signup" className="btn-primary" style={{ padding: '6px 16px', fontSize: '0.8rem', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '6px' }}>
                 Sign Up
               </NavLink>
            </div>
          )}

          <button onClick={toggleTheme} style={{
            background: 'var(--c-surface2)', border: '1px solid var(--c-border)',
            borderRadius: '8px', padding: '6px 10px', cursor: 'pointer',
            color: 'var(--c-text)', display: 'flex', alignItems: 'center', gap: '6px',
            fontSize: '0.8rem', fontWeight: 500, transition: 'background 0.2s'
          }}>
            {theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
          </button>
          <button onClick={() => setMenuOpen(o => !o)} className="mobile-menu-btn" style={{
            background: 'none', border: 'none', color: 'var(--c-text)', cursor: 'pointer'
          }}>
            {menuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </nav>

      {/* Mobile menu */}
      {menuOpen && (
        <div style={{
          position: 'fixed', top: 60, left: 0, right: 0, zIndex: 99,
          background: 'var(--c-surface)', borderBottom: '1px solid var(--c-border)',
          padding: '1rem', display: 'flex', flexDirection: 'column', gap: '8px'
        }}>
          {!isAuthPage && navLinks.map(link => (
            <NavLink key={link.to} to={link.to} end={link.to === '/'}
              onClick={() => setMenuOpen(false)}
              style={({ isActive }) => ({
                display: 'flex', alignItems: 'center', gap: '8px',
                padding: '12px 14px', borderRadius: '8px',
                textDecoration: 'none', fontSize: '0.9rem', fontWeight: 500,
                color: isActive ? '#fff' : 'var(--c-text)',
                background: isActive ? 'linear-gradient(135deg, #3b82f6, #8b5cf6)' : 'transparent',
              })}>
              {link.icon} {link.label}
            </NavLink>
          ))}
          {!isAuthPage && <div style={{ height: '1px', background: 'var(--c-border)', margin: '8px 0' }} />}
          {user ? (
            <>
              <div style={{ padding: '8px 14px', fontSize: '0.9rem', fontWeight: 700, color: 'var(--c-text)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <UserIcon size={18} className="text-indigo-400" /> {user.name}
              </div>
              <button onClick={handleLogout} className="btn-outline" style={{ justifyContent: 'center', gap: '8px' }}>
                <LogOut size={16} /> Logout
              </button>
            </>
          ) : (
            <>
              <NavLink to="/login" onClick={() => setMenuOpen(false)} className="btn-outline" style={{ textDecoration: 'none', justifyContent: 'center' }}>Login</NavLink>
              <NavLink to="/signup" onClick={() => setMenuOpen(false)} className="btn-primary" style={{ textDecoration: 'none', justifyContent: 'center' }}>Sign Up</NavLink>
            </>
          )}
        </div>
      )}
    </>
  )
}

export default function App() {
  const [theme, setTheme] = useState('dark')
  const [menuOpen, setMenuOpen] = useState(false)
  const [alignmentData, setAlignmentData] = useState(null)
  const [compareData, setCompareData] = useState(null)
  const [inputSeqs, setInputSeqs] = useState({ seq1: '', seq2: '', useCnn: true })

  const toggleTheme = () => setTheme(t => t === 'dark' ? 'light' : 'dark')

  return (
    <AuthProvider>
      <AlignmentContext.Provider value={{ alignmentData, setAlignmentData, compareData, setCompareData, inputSeqs, setInputSeqs }}>
        <BrowserRouter>
          <div className={theme} style={{ minHeight: '100vh', background: 'var(--c-bg)', color: 'var(--c-text)' }}>
            <Navbar theme={theme} toggleTheme={toggleTheme} menuOpen={menuOpen} setMenuOpen={setMenuOpen} />

            {/* Page content */}
            <main style={{ padding: '2rem', maxWidth: '1200px', margin: '0 auto' }}>
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/signup" element={<SignupPage />} />
                
                <Route path="/input" element={<ProtectedRoute><InputPage /></ProtectedRoute>} />
                <Route path="/visualize" element={<ProtectedRoute><VisualizationPage /></ProtectedRoute>} />
                <Route path="/dashboard" element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} />
              </Routes>
            </main>
          </div>
        </BrowserRouter>
      </AlignmentContext.Provider>
    </AuthProvider>
  )
}
