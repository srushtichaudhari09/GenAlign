import { Dna, ArrowRight, Cpu, Zap, GitMerge } from 'lucide-react'
import { useNavigate } from 'react-router-dom'

const features = [
  {
    icon: <GitMerge size={24} />,
    title: 'Needleman-Wunsch',
    desc: 'Classic global alignment algorithm with configurable match, mismatch, and gap scoring.',
    color: '#3b82f6'
  },
  {
    icon: <Cpu size={24} />,
    title: 'CNN-Guided Scoring',
    desc: '1D Convolutional Neural Network that learns sequence similarity to enhance alignment accuracy.',
    color: '#8b5cf6'
  },
  {
    icon: <Zap size={24} />,
    title: 'Real-time Comparison',
    desc: 'Side-by-side performance metrics comparing traditional vs CNN-guided approaches.',
    color: '#10b981'
  }
]

const nucleotides = ['A', 'T', 'G', 'C', 'A', 'T', 'G', 'C', 'G', 'A', 'C', 'T']

export default function HomePage() {
  const navigate = useNavigate()

  return (
    <div>
      {/* Hero */}
      <div style={{ textAlign: 'center', padding: '3rem 0 4rem' }}>
        {/* Animated DNA strand visualization */}
        <div style={{ display: 'flex', justifyContent: 'center', gap: '4px', marginBottom: '2rem' }}>
          {nucleotides.map((nuc, i) => {
            const colors = { A: '#3b82f6', T: '#10b981', G: '#f59e0b', C: '#ef4444' }
            return (
              <div key={i} style={{
                width: '32px', height: '32px', borderRadius: '6px',
                background: `${colors[nuc]}22`,
                border: `1.5px solid ${colors[nuc]}66`,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontFamily: 'JetBrains Mono, monospace', fontWeight: 700,
                fontSize: '0.8rem', color: colors[nuc],
                animation: `float ${2 + (i % 3) * 0.5}s ease-in-out infinite`,
                animationDelay: `${i * 0.1}s`
              }}>{nuc}</div>
            )
          })}
        </div>

        <div style={{
          display: 'inline-flex', alignItems: 'center', gap: '8px',
          background: 'rgba(59,130,246,0.1)', border: '1px solid rgba(59,130,246,0.3)',
          borderRadius: '999px', padding: '4px 16px', marginBottom: '1.5rem',
          fontSize: '0.8rem', fontWeight: 600, color: '#3b82f6'
        }}>
          <Dna size={14} /> CNN-Guided DNA Sequence Alignment
        </div>

        <h1 style={{ fontSize: '3.5rem', fontWeight: 900, lineHeight: 1.1, marginBottom: '1rem' }}>
          <span className="gradient-text">GenAlign</span>
        </h1>
        <p style={{ fontSize: '1.2rem', color: 'var(--c-text-muted)', maxWidth: '600px', margin: '0 auto 2.5rem', lineHeight: 1.7 }}>
          A powerful bioinformatics tool combining classical sequence alignment with deep learning–guided similarity scoring.
        </p>

        <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
          <button className="btn-primary" onClick={() => navigate('/input')} style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '1rem', padding: '0.8rem 2rem' }}>
            Start Aligning <ArrowRight size={18} />
          </button>
          <button className="btn-outline" onClick={() => navigate('/dashboard')} style={{ fontSize: '1rem', padding: '0.8rem 2rem' }}>
            View Dashboard
          </button>
        </div>
      </div>

      {/* How it works */}
      <div style={{ marginBottom: '4rem' }}>
        <p className="section-label" style={{ textAlign: 'center' }}>How It Works</p>
        <h2 style={{ textAlign: 'center', fontSize: '1.8rem', fontWeight: 800, marginBottom: '2rem' }}>
          DNA Alignment + Deep Learning
        </h2>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.5rem' }}>
          {features.map((f, i) => (
            <div key={i} className="card" style={{ transition: 'transform 0.2s, box-shadow 0.2s', cursor: 'default' }}
              onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-4px)'; e.currentTarget.style.boxShadow = `0 12px 40px ${f.color}22` }}
              onMouseLeave={e => { e.currentTarget.style.transform = ''; e.currentTarget.style.boxShadow = '' }}>
              <div style={{
                width: '48px', height: '48px', borderRadius: '12px',
                background: `${f.color}20`, color: f.color,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                marginBottom: '1rem'
              }}>{f.icon}</div>
              <h3 style={{ fontWeight: 700, marginBottom: '0.5rem' }}>{f.title}</h3>
              <p style={{ color: 'var(--c-text-muted)', fontSize: '0.9rem', lineHeight: 1.6 }}>{f.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Scoring explanation */}
      <div className="card" style={{ marginBottom: '3rem', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
        <div>
          <p className="section-label">Classic Alignment</p>
          <h3 style={{ fontWeight: 700, fontSize: '1.2rem', marginBottom: '1rem' }}>Needleman-Wunsch Scoring</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {[
              { label: 'Match', val: '+1', color: '#10b981' },
              { label: 'Mismatch', val: '-1', color: '#ef4444' },
              { label: 'Gap Penalty', val: '-2', color: '#f59e0b' },
            ].map(item => (
              <div key={item.label} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.6rem 1rem', background: 'var(--c-surface2)', borderRadius: '8px' }}>
                <span style={{ fontSize: '0.9rem', fontWeight: 500 }}>{item.label}</span>
                <span style={{ fontFamily: 'JetBrains Mono, monospace', fontWeight: 700, color: item.color }}>{item.val}</span>
              </div>
            ))}
          </div>
        </div>
        <div>
          <p className="section-label">CNN Enhancement</p>
          <h3 style={{ fontWeight: 700, fontSize: '1.2rem', marginBottom: '1rem' }}>How CNN Modifies Scoring</h3>
          <p style={{ color: 'var(--c-text-muted)', fontSize: '0.9rem', lineHeight: 1.8 }}>
            A 1D Convolutional Neural Network encodes both sequences and learns pairwise similarity features.
            The CNN outputs a similarity score (0–1), which is used to dynamically boost the match score
            and reduce the mismatch penalty—making alignment more biologically informed.
          </p>
          <div style={{ marginTop: '1rem', padding: '0.75rem 1rem', background: 'rgba(139,92,246,0.1)', borderRadius: '8px', border: '1px solid rgba(139,92,246,0.2)' }}>
            <code style={{ fontSize: '0.8rem', color: '#8b5cf6' }}>
              match += CNN_score × 0.5<br/>
              mismatch += CNN_score × 0.2
            </code>
          </div>
        </div>
      </div>

      {/* Quick start */}
      <div style={{ textAlign: 'center', padding: '2rem', background: 'var(--c-surface)', borderRadius: '16px', border: '1px solid var(--c-border)' }}>
        <h3 style={{ fontWeight: 700, marginBottom: '0.5rem' }}>Ready to get started?</h3>
        <p style={{ color: 'var(--c-text-muted)', marginBottom: '1.5rem', fontSize: '0.9rem' }}>Paste two DNA sequences and run alignment in seconds.</p>
        <button className="btn-primary" onClick={() => navigate('/input')} style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
          Open Alignment Tool <ArrowRight size={16} />
        </button>
      </div>
    </div>
  )
}
