import { useAlignment } from '../context/AlignmentContext'
import { useNavigate } from 'react-router-dom'
import {
  Chart as ChartJS, CategoryScale, LinearScale,
  BarElement, Title, Tooltip, Legend
} from 'chart.js'
import { Bar } from 'react-chartjs-2'
import { ArrowLeft, TrendingUp, Clock, Award } from 'lucide-react'

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend)

function MetricCard({ icon, label, normal, cnn, colorNormal, colorCnn, unit = '' }) {
  const diff = cnn - normal
  const improved = diff > 0
  return (
    <div className="card">
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '1rem' }}>
        <div style={{ color: 'var(--c-accent)' }}>{icon}</div>
        <span style={{ fontWeight: 600 }}>{label}</span>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
        <div style={{ textAlign: 'center', padding: '0.75rem', background: 'var(--c-surface2)', borderRadius: '10px' }}>
          <div style={{ fontSize: '1.5rem', fontWeight: 800, color: colorNormal, fontFamily: 'JetBrains Mono' }}>
            {typeof normal === 'number' ? normal.toFixed(2) : normal}{unit}
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--c-text-muted)', marginTop: '4px' }}>Normal NW</div>
        </div>
        <div style={{ textAlign: 'center', padding: '0.75rem', background: 'var(--c-surface2)', borderRadius: '10px' }}>
          <div style={{ fontSize: '1.5rem', fontWeight: 800, color: colorCnn, fontFamily: 'JetBrains Mono' }}>
            {typeof cnn === 'number' ? cnn.toFixed(2) : cnn}{unit}
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--c-text-muted)', marginTop: '4px' }}>CNN-Guided</div>
        </div>
      </div>
      <div style={{ textAlign: 'center', fontSize: '0.8rem', color: improved ? 'var(--c-green)' : '#f59e0b', fontWeight: 600 }}>
        {improved ? '▲' : '▼'} Δ {Math.abs(diff).toFixed(2)}{unit} {improved ? 'improvement' : 'decrease'}
      </div>
    </div>
  )
}

export default function DashboardPage() {
  const { compareData, inputSeqs } = useAlignment()
  const navigate = useNavigate()

  if (!compareData) {
    return (
      <div style={{ textAlign: 'center', padding: '4rem 2rem' }}>
        <p style={{ color: 'var(--c-text-muted)', marginBottom: '1.5rem' }}>No comparison data yet. Run an alignment first.</p>
        <button className="btn-primary" onClick={() => navigate('/input')}>Go to Alignment Tool</button>
      </div>
    )
  }

  const { normal, cnn } = compareData

  // Chart: Score comparison
  const scoreChartData = {
    labels: ['Alignment Score'],
    datasets: [
      {
        label: 'Normal NW',
        data: [normal.score],
        backgroundColor: 'rgba(59,130,246,0.7)',
        borderColor: '#3b82f6',
        borderWidth: 2,
        borderRadius: 8,
      },
      {
        label: 'CNN-Guided',
        data: [cnn.score],
        backgroundColor: 'rgba(139,92,246,0.7)',
        borderColor: '#8b5cf6',
        borderWidth: 2,
        borderRadius: 8,
      }
    ]
  }

  // Chart: Time comparison
  const timeChartData = {
    labels: ['Execution Time (ms)'],
    datasets: [
      {
        label: 'Normal NW',
        data: [normal.exec_time_ms],
        backgroundColor: 'rgba(16,185,129,0.7)',
        borderColor: '#10b981',
        borderWidth: 2,
        borderRadius: 8,
      },
      {
        label: 'CNN-Guided',
        data: [cnn.exec_time_ms],
        backgroundColor: 'rgba(245,158,11,0.7)',
        borderColor: '#f59e0b',
        borderWidth: 2,
        borderRadius: 8,
      }
    ]
  }

  const chartOptions = (title) => ({
    responsive: true,
    plugins: {
      legend: { labels: { color: 'var(--c-text)' } },
      title: { display: true, text: title, color: 'var(--c-text)', font: { size: 13, weight: '600' } },
    },
    scales: {
      x: { grid: { color: 'rgba(100,116,139,0.1)' }, ticks: { color: 'var(--c-text-muted)' } },
      y: { grid: { color: 'rgba(100,116,139,0.1)' }, ticks: { color: 'var(--c-text-muted)' } },
    }
  })

  function computeIdentity(a1, a2) {
    if (!a1 || !a2) return 0
    const matches = a1.split('').filter((c, i) => c !== '-' && a2[i] !== '-' && c === a2[i]).length
    return ((matches / a1.length) * 100).toFixed(1)
  }

  const nIdentity = computeIdentity(normal.aligned_seq1, normal.aligned_seq2)
  const cIdentity = computeIdentity(cnn.aligned_seq1, cnn.aligned_seq2)

  return (
    <div>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <p className="section-label">Analysis</p>
          <h1 style={{ fontSize: '2rem', fontWeight: 800 }}>Comparison Dashboard</h1>
          <p style={{ color: 'var(--c-text-muted)', marginTop: '0.3rem', fontSize: '0.9rem' }}>
            Normal Needleman-Wunsch vs CNN-Guided Alignment
          </p>
        </div>
        <button className="btn-outline" onClick={() => navigate('/input')} style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <ArrowLeft size={15} /> New Alignment
        </button>
      </div>

      {/* Metric cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.2rem', marginBottom: '2rem' }}>
        <MetricCard icon={<Award size={18} />} label="Alignment Score" normal={normal.score} cnn={cnn.score} colorNormal="#3b82f6" colorCnn="#8b5cf6" />
        <MetricCard icon={<Clock size={18} />} label="Execution Time" normal={normal.exec_time_ms} cnn={cnn.exec_time_ms} colorNormal="#10b981" colorCnn="#f59e0b" unit=" ms" />
        <MetricCard icon={<TrendingUp size={18} />} label="Sequence Identity %" normal={parseFloat(nIdentity)} cnn={parseFloat(cIdentity)} colorNormal="#3b82f6" colorCnn="#8b5cf6" unit="%" />
      </div>

      {/* Charts */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '2rem' }}>
        <div className="card">
          <Bar data={scoreChartData} options={chartOptions('Alignment Score Comparison')} />
        </div>
        <div className="card">
          <Bar data={timeChartData} options={chartOptions('Execution Time Comparison (ms)')} />
        </div>
      </div>

      {/* CNN info */}
      {cnn.similarity !== undefined && (
        <div className="card" style={{ marginBottom: '2rem' }}>
          <h2 style={{ fontWeight: 700, marginBottom: '1rem' }}>CNN Output Details</h2>
          <div style={{ display: 'flex', gap: '2rem', flexWrap: 'wrap' }}>
            <div>
              <p className="section-label">CNN Similarity Score</p>
              <div style={{ fontSize: '3rem', fontWeight: 900, fontFamily: 'JetBrains Mono', color: '#8b5cf6' }}>
                {(cnn.similarity * 100).toFixed(1)}%
              </div>
            </div>
            <div style={{ flex: 1, minWidth: '220px' }}>
              <p className="section-label">Score Impact</p>
              <div style={{ padding: '1rem', background: 'var(--c-surface2)', borderRadius: '10px', marginTop: '0.5rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                  <span style={{ fontSize: '0.85rem', color: 'var(--c-text-muted)' }}>Match bonus applied</span>
                  <span style={{ fontFamily: 'JetBrains Mono', fontWeight: 700, color: '#10b981' }}>+{(cnn.similarity * 0.5).toFixed(3)}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ fontSize: '0.85rem', color: 'var(--c-text-muted)' }}>Mismatch mitigation</span>
                  <span style={{ fontFamily: 'JetBrains Mono', fontWeight: 700, color: '#f59e0b' }}>+{(cnn.similarity * 0.2).toFixed(3)}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Side-by-side alignment */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
        <div className="card">
          <h3 style={{ fontWeight: 700, marginBottom: '0.5rem', color: '#3b82f6' }}>Normal Alignment</h3>
          <p style={{ fontSize: '0.8rem', color: 'var(--c-text-muted)', marginBottom: '1rem' }}>Score: {normal.score.toFixed(1)} | Identity: {nIdentity}%</p>
          <div style={{ fontFamily: 'JetBrains Mono', fontSize: '0.75rem', overflowX: 'auto', background: 'var(--c-surface2)', padding: '1rem', borderRadius: '8px' }}>
            <div style={{ marginBottom: '4px', wordBreak: 'break-all' }}>{normal.aligned_seq1}</div>
            <div style={{ wordBreak: 'break-all', color: 'var(--c-text-muted)' }}>{normal.aligned_seq2}</div>
          </div>
        </div>
        <div className="card">
          <h3 style={{ fontWeight: 700, marginBottom: '0.5rem', color: '#8b5cf6' }}>CNN-Guided Alignment</h3>
          <p style={{ fontSize: '0.8rem', color: 'var(--c-text-muted)', marginBottom: '1rem' }}>Score: {cnn.score.toFixed(1)} | Identity: {cIdentity}%</p>
          <div style={{ fontFamily: 'JetBrains Mono', fontSize: '0.75rem', overflowX: 'auto', background: 'var(--c-surface2)', padding: '1rem', borderRadius: '8px' }}>
            <div style={{ marginBottom: '4px', wordBreak: 'break-all' }}>{cnn.aligned_seq1}</div>
            <div style={{ wordBreak: 'break-all', color: 'var(--c-text-muted)' }}>{cnn.aligned_seq2}</div>
          </div>
        </div>
      </div>
    </div>
  )
}
