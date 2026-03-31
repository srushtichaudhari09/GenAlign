import { useState, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { Upload, Play, RefreshCw, Dna, Cpu, Info } from 'lucide-react'
import { useAlignment } from '../context/AlignmentContext'

const SAMPLE_SEQ1 = 'ATGCGATCGATCGATCGAT'
const SAMPLE_SEQ2 = 'ATGCGATCGATCAAACGAT'

function parseFasta(text) {
  const lines = text.split('\n')
  return lines.filter(l => !l.startsWith('>')).join('').trim().toUpperCase()
}

export default function InputPage() {
  const { setAlignmentData, setCompareData, setInputSeqs } = useAlignment()
  const navigate = useNavigate()
  const fileRef1 = useRef()
  const fileRef2 = useRef()

  const [seq1, setSeq1] = useState('')
  const [seq2, setSeq2] = useState('')
  const [useCnn, setUseCnn] = useState(true)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  function loadSample() {
    setSeq1(SAMPLE_SEQ1)
    setSeq2(SAMPLE_SEQ2)
  }

  function handleFile(e, setter) {
    const file = e.target.files[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = ev => setter(parseFasta(ev.target.result))
    reader.readAsText(file)
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    if (!seq1.trim() || !seq2.trim()) {
      setError('Please enter both DNA sequences.')
      return
    }
    const valid = /^[ACGTN]+$/i
    if (!valid.test(seq1) || !valid.test(seq2)) {
      setError('Sequences may only contain A, C, G, T, N characters.')
      return
    }
    if (seq1.length > 300 || seq2.length > 300) {
      setError('Sequences must be ≤ 300 characters for performance reasons.')
      return
    }

    setLoading(true)
    try {
      // Run both align and compare in parallel
      const [alignRes, compareRes] = await Promise.all([
        fetch('/api/align', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ seq1, seq2, use_cnn: useCnn })
        }),
        fetch('/api/compare', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ seq1, seq2 })
        })
      ])

      if (!alignRes.ok || !compareRes.ok) throw new Error('Backend error — make sure the backend server is running.')

      const alignData = await alignRes.json()
      const compareData = await compareRes.json()

      setAlignmentData(alignData)
      setCompareData(compareData)
      setInputSeqs({ seq1, seq2, useCnn })

      navigate('/visualize')
    } catch (err) {
      setError(err.message || 'Failed to connect to backend.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto' }}>
      {/* Header */}
      <div style={{ marginBottom: '2rem' }}>
        <p className="section-label">Sequence Alignment</p>
        <h1 style={{ fontSize: '2rem', fontWeight: 800 }}>Enter DNA Sequences</h1>
        <p style={{ color: 'var(--c-text-muted)', marginTop: '0.5rem' }}>
          Paste sequences directly or upload a FASTA file. Max length 300 bp.
        </p>
      </div>

      <form onSubmit={handleSubmit}>
        {/* Sequence 1 */}
        <div className="card" style={{ marginBottom: '1.2rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
            <label style={{ fontWeight: 600, display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ background: '#3b82f620', color: '#3b82f6', borderRadius: '6px', padding: '2px 10px', fontSize: '0.75rem', fontWeight: 700 }}>SEQ 1</span>
              First DNA Sequence
            </label>
            <button type="button" onClick={() => fileRef1.current.click()}
              style={{ display: 'flex', alignItems: 'center', gap: '6px', background: 'var(--c-surface2)', border: '1px solid var(--c-border)', borderRadius: '8px', padding: '4px 12px', cursor: 'pointer', fontSize: '0.8rem', color: 'var(--c-text-muted)' }}>
              <Upload size={13} /> FASTA
            </button>
            <input ref={fileRef1} type="file" accept=".fasta,.fa,.txt" style={{ display: 'none' }} onChange={e => handleFile(e, setSeq1)} />
          </div>
          <textarea
            className="input textarea-mono"
            value={seq1}
            onChange={e => setSeq1(e.target.value.toUpperCase())}
            placeholder="e.g. ATGCGATCGATCGATCGAT"
            spellCheck={false}
          />
          <p style={{ fontSize: '0.75rem', color: 'var(--c-text-muted)', marginTop: '0.4rem' }}>
            {seq1.length} / 300 bp
          </p>
        </div>

        {/* Sequence 2 */}
        <div className="card" style={{ marginBottom: '1.2rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
            <label style={{ fontWeight: 600, display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ background: '#8b5cf620', color: '#8b5cf6', borderRadius: '6px', padding: '2px 10px', fontSize: '0.75rem', fontWeight: 700 }}>SEQ 2</span>
              Second DNA Sequence
            </label>
            <button type="button" onClick={() => fileRef2.current.click()}
              style={{ display: 'flex', alignItems: 'center', gap: '6px', background: 'var(--c-surface2)', border: '1px solid var(--c-border)', borderRadius: '8px', padding: '4px 12px', cursor: 'pointer', fontSize: '0.8rem', color: 'var(--c-text-muted)' }}>
              <Upload size={13} /> FASTA
            </button>
            <input ref={fileRef2} type="file" accept=".fasta,.fa,.txt" style={{ display: 'none' }} onChange={e => handleFile(e, setSeq2)} />
          </div>
          <textarea
            className="input textarea-mono"
            value={seq2}
            onChange={e => setSeq2(e.target.value.toUpperCase())}
            placeholder="e.g. ATGCGATCGATCAAACGAT"
            spellCheck={false}
          />
          <p style={{ fontSize: '0.75rem', color: 'var(--c-text-muted)', marginTop: '0.4rem' }}>
            {seq2.length} / 300 bp
          </p>
        </div>

        {/* Options */}
        <div className="card" style={{ marginBottom: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <p className="section-label">Options</p>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.75rem 1rem', background: 'var(--c-surface2)', borderRadius: '10px' }}>
            <div>
              <div style={{ fontWeight: 600, marginBottom: '2px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <span>Alignment Type</span>
              </div>
              <div style={{ fontSize: '0.8rem', color: 'var(--c-text-muted)' }}>Needleman-Wunsch (Global)</div>
            </div>
            <span className="badge badge-blue">Global</span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.75rem 1rem', background: useCnn ? 'rgba(139,92,246,0.08)' : 'var(--c-surface2)', borderRadius: '10px', border: useCnn ? '1px solid rgba(139,92,246,0.25)' : '1px solid transparent', transition: 'all 0.3s' }}>
            <div>
              <div style={{ fontWeight: 600, marginBottom: '2px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Cpu size={15} style={{ color: '#8b5cf6' }} />
                <span>CNN-Guided Scoring</span>
              </div>
              <div style={{ fontSize: '0.8rem', color: 'var(--c-text-muted)' }}>Use deep learning to enhance alignment scoring</div>
            </div>
            <label className="toggle">
              <input type="checkbox" checked={useCnn} onChange={e => setUseCnn(e.target.checked)} />
              <span className="toggle-slider"></span>
            </label>
          </div>

          <div style={{ display: 'flex', alignItems: 'flex-start', gap: '8px', padding: '0.75rem 1rem', background: 'rgba(59,130,246,0.07)', borderRadius: '10px', border: '1px solid rgba(59,130,246,0.15)' }}>
            <Info size={15} style={{ color: '#3b82f6', marginTop: '2px', flexShrink: 0 }} />
            <p style={{ fontSize: '0.8rem', color: 'var(--c-text-muted)', lineHeight: 1.6 }}>
              Scoring: <strong style={{ color: 'var(--c-text)' }}>Match +1 / Mismatch -1 / Gap -2</strong>. CNN score modifies match/mismatch weights dynamically based on sequence similarity.
            </p>
          </div>
        </div>

        {error && (
          <div style={{ padding: '0.75rem 1rem', background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)', borderRadius: '10px', color: '#ef4444', fontSize: '0.875rem', marginBottom: '1rem' }}>
            {error}
          </div>
        )}

        {/* Actions */}
        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
          <button type="submit" className="btn-primary" disabled={loading} style={{ display: 'flex', alignItems: 'center', gap: '8px', flex: 1, justifyContent: 'center', padding: '0.8rem' }}>
            {loading ? <><div className="spinner" style={{ width: 18, height: 18, borderWidth: 2 }}></div> Aligning...</> : <><Play size={16} /> Run Alignment</>}
          </button>
          <button type="button" onClick={loadSample} className="btn-outline" disabled={loading} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <RefreshCw size={15} /> Load Sample
          </button>
          <button type="button" onClick={() => { setSeq1(''); setSeq2('') }} style={{ background: 'none', border: '1px solid var(--c-border)', borderRadius: '10px', padding: '0.65rem 1rem', cursor: 'pointer', color: 'var(--c-text-muted)', fontSize: '0.9rem' }}>
            Clear
          </button>
        </div>
      </form>
    </div>
  )
}
