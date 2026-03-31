import { useAlignment } from '../context/AlignmentContext'
import { useNavigate } from 'react-router-dom'
import { useMemo, useState, useEffect } from 'react'
import {
  Chart as ChartJS, CategoryScale, LinearScale, PointElement,
  LineElement, Title, Tooltip, Legend
} from 'chart.js'
import { Scatter } from 'react-chartjs-2'
import { ArrowLeft, Download, Info, Zap, AlertTriangle, Loader2 } from 'lucide-react'

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend)

function AlignedSequence({ aligned1, aligned2 }) {
  if (!aligned1 || !aligned2) return null
  return (
    <div style={{ overflowX: 'auto' }}>
      {/* SEQ1 */}
      <div style={{ display: 'flex', gap: '2px', marginBottom: '4px', flexWrap: 'wrap' }}>
        {aligned1.split('').map((char, i) => {
          const c2 = aligned2[i]
          let cls = 'align-gap'
          if (char !== '-' && c2 !== '-') cls = char === c2 ? 'align-match' : 'align-mismatch'
          return <span key={i} className={`align-char ${cls}`}>{char}</span>
        })}
      </div>
      {/* Match line */}
      <div style={{ display: 'flex', gap: '2px', marginBottom: '4px', flexWrap: 'wrap' }}>
        {aligned1.split('').map((char, i) => {
          const c2 = aligned2[i]
          const match = char !== '-' && c2 !== '-' && char === c2
          return <span key={i} style={{ width: '22px', textAlign: 'center', fontSize: '0.7rem', color: match ? 'var(--c-green)' : 'var(--c-border)' }}>{match ? '|' : ' '}</span>
        })}
      </div>
      {/* SEQ2 */}
      <div style={{ display: 'flex', gap: '2px', flexWrap: 'wrap' }}>
        {aligned2.split('').map((char, i) => {
          const c1 = aligned1[i]
          let cls = 'align-gap'
          if (char !== '-' && c1 !== '-') cls = char === c1 ? 'align-match' : 'align-mismatch'
          return <span key={i} className={`align-char ${cls}`}>{char}</span>
        })}
      </div>
    </div>
  )
}

function Heatmap({ matrix, seq1, seq2 }) {
  if (!matrix || !matrix.length) return <p style={{ color: 'var(--c-text-muted)' }}>No matrix data.</p>

  // Down-sample for display (max 40x40)
  const maxDisplay = 40
  const rows = matrix.length
  const cols = matrix[0].length
  const rStep = Math.ceil(rows / maxDisplay)
  const cStep = Math.ceil(cols / maxDisplay)

  const displayMatrix = []
  for (let i = 0; i < rows; i += rStep) displayMatrix.push(matrix[i].filter((_, j) => j % cStep === 0))

  const flat = displayMatrix.flat()
  const minVal = Math.min(...flat)
  const maxVal = Math.max(...flat)
  const range = maxVal - minVal || 1

  function colorFor(v) {
    const t = (v - minVal) / range
    // Blue→purple→red gradient
    const r = Math.round(20 + t * 220)
    const g = Math.round(20 + (1 - Math.abs(t - 0.5) * 2) * 80)
    const b = Math.round(220 - t * 180)
    return `rgb(${r},${g},${b})`
  }

  return (
    <div style={{ overflowX: 'auto' }}>
      <div style={{
        display: 'grid',
        gridTemplateColumns: `repeat(${displayMatrix[0]?.length || 1}, 14px)`,
        gap: '1px'
      }}>
        {displayMatrix.map((row, ri) =>
          row.map((val, ci) => (
            <div key={`${ri}-${ci}`} title={val.toFixed(1)} style={{
              width: '14px', height: '14px', borderRadius: '2px',
              background: colorFor(val)
            }} />
          ))
        )}
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '0.75rem' }}>
        <span style={{ fontSize: '0.75rem', color: 'var(--c-text-muted)' }}>{minVal.toFixed(0)}</span>
        <div style={{ flex: 1, height: '8px', borderRadius: '4px', background: 'linear-gradient(90deg, #1464dc, #8b2be2, #dc1414)' }} />
        <span style={{ fontSize: '0.75rem', color: 'var(--c-text-muted)' }}>{maxVal.toFixed(0)}</span>
      </div>
    </div>
  )
}

function DotPlot({ seq1, seq2 }) {
  const points = useMemo(() => {
    if (!seq1 || !seq2) return []
    const pts = []
    for (let i = 0; i < seq1.length; i++) {
      for (let j = 0; j < seq2.length; j++) {
        if (seq1[i] === seq2[j]) pts.push({ x: i, y: j })
      }
    }
    return pts
  }, [seq1, seq2])

  const data = {
    datasets: [{
      label: 'Match',
      data: points,
      backgroundColor: 'rgba(59,130,246,0.7)',
      pointRadius: 2,
    }]
  }

  const options = {
    animation: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        callbacks: { label: ctx => `Seq1[${ctx.raw.x}] = Seq2[${ctx.raw.y}]` }
      }
    },
    scales: {
      x: {
        title: { display: true, text: 'Sequence 1 Position', color: 'var(--c-text-muted)' },
        grid: { color: 'rgba(100,116,139,0.1)' },
        ticks: { color: 'var(--c-text-muted)' }
      },
      y: {
        title: { display: true, text: 'Sequence 2 Position', color: 'var(--c-text-muted)' },
        grid: { color: 'rgba(100,116,139,0.1)' },
        ticks: { color: 'var(--c-text-muted)' }
      }
    }
  }

  return (
    <div style={{ height: '300px' }}>
      <Scatter data={data} options={options} />
    </div>
  )
}

function downloadText(content, filename) {
  const blob = new Blob([content], { type: 'text/plain' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url; a.download = filename; a.click()
}

export default function VisualizationPage() {
  const { alignmentData, inputSeqs } = useAlignment()
  const navigate = useNavigate()

  const [blastData, setBlastData] = useState(null)
  const [isBlastLoading, setIsBlastLoading] = useState(false)
  const [blastError, setBlastError] = useState(null)

  const seq1ForBlast = inputSeqs?.seq1

  useEffect(() => {
    if (!seq1ForBlast) return
    setIsBlastLoading(true)
    fetch('/api/blast', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ sequence: seq1ForBlast })
    })
      .then(res => res.json())
      .then(data => {
        if (data.detail) {
          setBlastError(data.detail)
        } else {
          setBlastData(data.matches)
        }
      })
      .catch(err => setBlastError(err.message))
      .finally(() => setIsBlastLoading(false))
  }, [seq1ForBlast])

  if (!alignmentData) {
    return (
      <div style={{ textAlign: 'center', padding: '4rem 2rem' }}>
        <p style={{ color: 'var(--c-text-muted)', marginBottom: '1.5rem' }}>No alignment data yet. Run an alignment first.</p>
        <button className="btn-primary" onClick={() => navigate('/input')}>Go to Alignment Tool</button>
      </div>
    )
  }

  const { aligned_seq1, aligned_seq2, final_score, score_matrix, cnn_score, execution_time_ms } = alignmentData
  const { seq1, seq2 } = inputSeqs

  // Compute stats
  const total = aligned_seq1.length
  const matches = aligned_seq1.split('').filter((c, i) => c !== '-' && aligned_seq2[i] !== '-' && c === aligned_seq2[i]).length
  const mismatches = aligned_seq1.split('').filter((c, i) => c !== '-' && aligned_seq2[i] !== '-' && c !== aligned_seq2[i]).length
  const gaps = aligned_seq1.split('').filter((c, i) => c === '-' || aligned_seq2[i] === '-').length
  const similarityScore = ((matches / total) * 100).toFixed(1)

  // Non-expert classifications
  const similarityLevel = similarityScore > 90 ? "High" : similarityScore > 70 ? "Medium" : "Low"
  const similarityColor = similarityScore > 90 ? "#10b981" : similarityScore > 70 ? "#f59e0b" : "#ef4444"
  
  const simpleSummary = similarityScore > 90 
    ? "These sequences are nearly identical, showing a strong biological match."
    : similarityScore > 70 
    ? "These sequences are moderately related, sharing several key patterns."
    : "These sequences show significant differences and are likely from distantly related organisms or different functions."

  const truncateSeq = (s) => s.length > 40 ? `${s.slice(0, 20)}...${s.slice(-20)}` : s

  function handleDownload() {
    const content = `GenAlign Alignment Result\n${'='.repeat(40)}\n\nSequence 1: ${seq1}\nSequence 2: ${seq2}\n\nAligned Seq 1: ${aligned_seq1}\nAligned Seq 2: ${aligned_seq2}\n\nAlignment Strength: ${final_score}\nSimilarity (%): ${similarityScore}%\nMatches: ${matches}\nDifferences: ${mismatches}\nInsertions/Deletions: ${gaps}\nExecution Time: ${execution_time_ms.toFixed(2)} ms\n${cnn_score !== null ? `CNN Score: ${cnn_score.toFixed(4)}\n` : ''}`
    downloadText(content, 'genalign_result.txt')
  }

  return (
    <div>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <p className="section-label">Results</p>
          <h1 style={{ fontSize: '2rem', fontWeight: 800 }}>Alignment Visualization</h1>
        </div>
        <div style={{ display: 'flex', gap: '10px' }}>
          <button className="btn-outline" onClick={() => navigate('/input')} style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <ArrowLeft size={15} /> New Alignment
          </button>
          <button className="btn-primary" onClick={handleDownload} style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Download size={15} /> Download
          </button>
        </div>
      </div>
      
      {/* Simple Summary & Input Section */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
        <div className="card" style={{ borderLeft: `6px solid ${similarityColor}` }}>
          <h2 style={{ fontSize: '0.85rem', color: 'var(--c-text-muted)', marginBottom: '0.5rem', textTransform: 'uppercase', fontWeight: 600 }}>Simple Summary</h2>
          <p style={{ fontSize: '1.1rem', fontWeight: 600, marginBottom: '0.5rem' }}>{simpleSummary}</p>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '0.85rem', color: 'var(--c-text-muted)' }}>Similarity Level:</span>
            <span className="badge" style={{ backgroundColor: `${similarityColor}20`, color: similarityColor, border: `1px solid ${similarityColor}` }}>{similarityLevel}</span>
          </div>
        </div>
        
        <div className="card">
          <h2 style={{ fontSize: '0.85rem', color: 'var(--c-text-muted)', marginBottom: '0.8rem', textTransform: 'uppercase', fontWeight: 600 }}>Input Sequences</h2>
          <div style={{ fontSize: '0.85rem', color: 'var(--c-text-muted)', display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <div style={{ padding: '6px 10px', background: 'rgba(255,255,255,0.03)', borderRadius: '4px', fontFamily: 'JetBrains Mono, monospace' }} title={seq1}>
              <span style={{ fontWeight: 600, color: 'var(--c-text)' }}>Seq 1:</span> {truncateSeq(seq1)}
            </div>
            <div style={{ padding: '6px 10px', background: 'rgba(255,255,255,0.03)', borderRadius: '4px', fontFamily: 'JetBrains Mono, monospace' }} title={seq2}>
              <span style={{ fontWeight: 600, color: 'var(--c-text)' }}>Seq 2:</span> {truncateSeq(seq2)}
            </div>
          </div>
        </div>
      </div>

      {/* Stats strip */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: '1rem', marginBottom: '2rem' }}>
        {[
          { label: 'Alignment Strength', value: final_score.toFixed(1), color: '#3b82f6', hint: 'The mathematical quality of this match higher is better' },
          { label: 'Similarity (%)', value: `${similarityScore}%`, color: '#10b981', hint: 'Percentage of identical genetic markers' },
          { label: 'Matches', value: matches, color: '#10b981', hint: 'Exactly matching genetic instructions' },
          { label: 'Differences', value: mismatches, color: '#ef4444', hint: 'Points where genetic instructions differ' },
          { label: 'Insertions/Deletions', value: gaps, color: '#f59e0b', hint: 'Missing or extra genetic segments' },
          { label: 'Time (ms)', value: execution_time_ms.toFixed(1), color: '#8b5cf6', hint: 'Processing speed' },
          ...(cnn_score !== null ? [{ label: 'Pattern Match Strength', value: (cnn_score * 100).toFixed(1) + '%', color: '#8b5cf6', hint: 'AI analysis of shared genetic patterns' }] : [])
        ].map(s => (
          <div key={s.label} className="card" style={{ textAlign: 'center' }} title={s.hint}>
            <div style={{ fontSize: '1.5rem', fontWeight: 800, color: s.color, fontFamily: 'JetBrains Mono, monospace' }}>{s.value}</div>
            <div style={{ fontSize: '0.75rem', color: 'var(--c-text-muted)', marginTop: '4px', fontWeight: 500 }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Biological Insights Panel */}
      <div className="card" style={{ marginBottom: '1.5rem', background: 'linear-gradient(to right, rgba(59,130,246,0.05), rgba(168,85,247,0.05))', border: '1px solid rgba(59,130,246,0.1)' }}>
        <h2 style={{ fontWeight: 700, marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Info size={18} color="#3b82f6" /> Biological Insights
        </h2>
        
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1.5rem' }}>
          <div>
            <h3 style={{ fontSize: '0.85rem', color: 'var(--c-text-muted)', marginBottom: '0.5rem', textTransform: 'uppercase', fontWeight: 600 }}>Sequence Similarity</h3>
            <p style={{ fontSize: '1.1rem', fontWeight: 600 }}>
              {similarityScore > 95 ? "Highly Conserved" : similarityScore > 80 ? "Moderately Conserved" : similarityScore > 50 ? "Weakly Conserved" : "Low Similarity"}
            </p>
            <p style={{ fontSize: '0.85rem', color: 'var(--c-text-muted)', marginTop: '4px' }}>
              These sequences share {similarityScore}% similarity. {similarityScore > 80 ? "This indicates a close evolutionary relationship, possibly sharing a common ancestor." : "This indicates significant evolutionary distance or a loss of shared function."}
            </p>
          </div>

          {cnn_score !== null && (
            <div>
               <h3 style={{ fontSize: '0.85rem', color: 'var(--c-text-muted)', marginBottom: '0.5rem', textTransform: 'uppercase', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '4px' }}><Zap size={14}/> Pattern Analysis (AI)</h3>
               <p style={{ fontSize: '1.1rem', fontWeight: 600 }}>{(cnn_score * 100).toFixed(1)}% Confidence in Shared Motif</p>
               <p style={{ fontSize: '0.85rem', color: 'var(--c-text-muted)', marginTop: '4px' }}>
                 The AI identified shared biological patterns that standard math might miss, confirming {cnn_score > 0.7 ? "a strong underlying relationship." : "limited shared motif strength."}
               </p>
            </div>
          )}
        </div>

        <div style={{ marginTop: '1.5rem', paddingTop: '1.5rem', borderTop: '1px solid var(--c-border)' }}>
          <h3 style={{ fontSize: '0.85rem', color: 'var(--c-text-muted)', marginBottom: '1rem', textTransform: 'uppercase', fontWeight: 600 }}>Species Identification (via BLAST)</h3>
          <p style={{ fontSize: '0.8rem', color: 'var(--c-text-muted)', marginBottom: '1rem' }}>Top Matches from Biological Database (NCBI)</p>
          
          {isBlastLoading ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--c-text-muted)', fontSize: '0.9rem' }}>
              <Loader2 className="animate-spin" size={16} /> Querying NCBI database for species matches (this may take up to 30 seconds)...
            </div>
          ) : blastError ? (
            <div style={{ color: '#ef4444', fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <AlertTriangle size={14} /> Failed to fetch species data: {blastError}
            </div>
          ) : blastData && blastData.length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              {blastData.map((match, i) => (
                <div key={i} style={{ display: 'flex', justifyContent: 'space-between', padding: '0.75rem', background: 'rgba(255,255,255,0.02)', borderRadius: '6px', fontSize: '0.9rem' }}>
                  <span style={{ fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '70%' }}>
                    {match.title.split('|').length > 1 ? match.title.split('|').pop().trim() : match.title}
                  </span>
                  <div style={{ display: 'flex', gap: '1rem', color: 'var(--c-text-muted)' }}>
                    <span>ID: <strong style={{ color: 'var(--c-text)' }}>{match.identity}%</strong></span>
                    <span>E: <strong style={{ color: 'var(--c-text)' }}>{match.e_value.toExponential(1)}</strong></span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div style={{ color: 'var(--c-text-muted)', fontSize: '0.9rem' }}>No significant species matches found.</div>
          )}
          
          <p style={{ fontSize: '0.75rem', color: 'var(--c-text-muted)', marginTop: '1rem', fontStyle: 'italic' }}>
            Disclaimer: Species identification uses the NCBI 'nt' database. Short or arbitrary generated sequences may yield random/insignificant hits.
          </p>
        </div>
      </div>

      {/* Aligned sequences */}
      <div className="card" style={{ marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
          <h2 style={{ fontWeight: 700 }}>Alignment View</h2>
          <div style={{ display: 'flex', gap: '8px' }}>
            <span className="badge badge-green" title="Identical nucleotides">■ Match</span>
            <span className="badge badge-red" title="Different nucleotides">■ Difference</span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', padding: '3px 10px', borderRadius: '999px', fontSize: '0.75rem', fontWeight: 600, background: 'rgba(100,116,139,0.1)', color: 'var(--c-text-muted)' }} title="Gaps in the alignment indicating insertions or deletions">— Insertion/Deletion</span>
          </div>
        </div>
        <AlignedSequence aligned1={aligned_seq1} aligned2={aligned_seq2} />
      </div>

      {/* Heatmap + Dot Plot grid */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '1.5rem' }}>
        <div className="card">
          <h2 style={{ fontWeight: 700, marginBottom: '1rem' }}>Scoring Matrix Heatmap</h2>
          <p style={{ fontSize: '0.8rem', color: 'var(--c-text-muted)', marginBottom: '1rem' }}>
            Needleman-Wunsch DP matrix (down-sampled for display)
          </p>
          <Heatmap matrix={score_matrix} seq1={seq1} seq2={seq2} />
        </div>

        <div className="card">
          <h2 style={{ fontWeight: 700, marginBottom: '1rem' }}>Dot Plot</h2>
          <p style={{ fontSize: '0.8rem', color: 'var(--c-text-muted)', marginBottom: '1rem' }}>
            Each dot marks a matching nucleotide at positions (i, j)
          </p>
          <DotPlot seq1={seq1} seq2={seq2} />
        </div>
      </div>
    </div>
  )
}
