import { useState } from 'react'
import { generateFlashcards } from '../lib/gemini'
import { X, Wand2, Sparkles, Loader, CheckCircle2, ChevronRight } from 'lucide-react'

export default function GenerateModal({ onClose, onGenerate }) {
  const [text, setText] = useState('')
  const [count, setCount] = useState(8)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [preview, setPreview] = useState(null)

  const counts = [5, 8, 12, 15]

  async function handleAction() {
    if (preview) {
      onGenerate(preview)
      return
    }

    if (!text.trim()) return
    setLoading(true)
    setError(null)
    try {
      const cards = await generateFlashcards(text.trim(), count)
      setPreview(cards)
    } catch (e) {
      setError(e.message || 'Failed to generate cards. Check your API key.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{
      position: 'fixed',
      inset: 0,
      background: 'rgba(0, 0, 0, 0.6)',
      backdropFilter: 'blur(32px)',
      WebkitBackdropFilter: 'blur(32px)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 100,
      padding: '40px'
    }}>
      <div
        className="fade-up glass-card"
        style={{
          maxWidth: '720px',
          width: '100%',
          maxHeight: '85vh',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
          border: '1px solid rgba(232, 184, 109, 0.15)',
          boxShadow: '0 40px 100px rgba(0,0,0,0.6)'
        }}
      >
        {/* Header */}
        <div style={{ padding: '32px 40px', borderBottom: '1px solid rgba(255,255,255,0.05)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <div style={{ width: '48px', height: '48px', borderRadius: '14px', background: 'var(--accent-dim)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--accent)' }}>
              <Wand2 size={24} />
            </div>
            <div>
              <h2 style={{ fontSize: '1.75rem', color: 'var(--text)', fontFamily: 'Playfair Display, serif' }}>AI Synthesis</h2>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', letterSpacing: '0.05em' }}>Generate intelligence from raw text</p>
            </div>
          </div>
          <button
            onClick={onClose}
            style={{ background: 'transparent', border: '1px solid rgba(255,255,255,0.05)', borderRadius: '10px', padding: '10px', cursor: 'pointer', color: 'var(--text-muted)', transition: 'all 0.2s ease' }}
            onMouseEnter={e => { e.currentTarget.style.color = 'var(--text)'; e.currentTarget.style.background = 'rgba(255,255,255,0.05)' }}
            onMouseLeave={e => { e.currentTarget.style.color = 'var(--text-muted)'; e.currentTarget.style.background = 'transparent' }}
          >
            <X size={20} />
          </button>
        </div>

        <div style={{ padding: '40px', flex: 1, overflowY: 'auto' }}>
          {!preview ? (
            <div className="fade-up">
              <label style={{ display: 'block', color: 'var(--accent)', fontSize: '0.75rem', fontWeight: 600, letterSpacing: '0.15em', marginBottom: '16px' }}>KNOWLEDGE INPUT</label>
              <textarea
                autoFocus
                value={text}
                onChange={e => setText(e.target.value)}
                placeholder="Paste your source text, article excerpt, or study notes here..."
                style={{
                  width: '100%',
                  height: '240px',
                  background: 'rgba(255,255,255,0.02)',
                  border: '1px solid rgba(255,255,255,0.08)',
                  borderRadius: '16px',
                  padding: '24px',
                  color: 'var(--text)',
                  fontSize: '1.05rem',
                  lineHeight: 1.6,
                  resize: 'none',
                  outline: 'none',
                  fontFamily: 'DM Mono, monospace',
                  marginBottom: '40px',
                  transition: 'all 0.3s ease'
                }}
                onFocus={e => e.currentTarget.style.borderColor = 'var(--accent)'}
                onBlur={e => e.currentTarget.style.borderColor = 'rgba(255,255,255,0.08)'}
              />

              <label style={{ display: 'block', color: 'var(--accent)', fontSize: '0.75rem', fontWeight: 600, letterSpacing: '0.15em', marginBottom: '16px' }}>CARD DENSITY</label>
              <div style={{ display: 'flex', gap: '12px' }}>
                {counts.map(n => (
                  <button
                    key={n}
                    onClick={() => setCount(n)}
                    style={{
                      flex: 1,
                      padding: '14px 0',
                      borderRadius: '12px',
                      border: '1px solid',
                      borderColor: count === n ? 'var(--accent)' : 'rgba(255,255,255,0.05)',
                      background: count === n ? 'var(--accent-dim)' : 'rgba(255,255,255,0.02)',
                      color: count === n ? 'var(--accent)' : 'var(--text-muted)',
                      cursor: 'pointer',
                      fontFamily: 'DM Mono, monospace',
                      fontSize: '0.9rem',
                      fontWeight: 600,
                      transition: 'all 0.2s ease'
                    }}
                  >
                    {n}
                  </button>
                ))}
              </div>

              {error && (
                <p style={{ color: 'var(--danger)', fontSize: '0.9rem', marginTop: '24px', lineHeight: 1.5, padding: '14px 18px', background: 'rgba(239, 68, 68, 0.08)', borderRadius: '10px', border: '1px solid rgba(239, 68, 68, 0.15)' }}>
                  {error}
                </p>
              )}
            </div>
          ) : (
            <div className="fade-up">
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '32px', color: 'var(--success)' }}>
                <CheckCircle2 size={24} />
                <span style={{ fontSize: '1.1rem', fontWeight: 500 }}>Successfully extracted {preview.length} cards</span>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {preview.map((p, i) => (
                  <div key={i} className="glass-card" style={{ padding: '24px', borderRadius: '16px', border: '1px solid rgba(255,255,255,0.05)' }}>
                    <p style={{ color: 'var(--accent)', fontSize: '0.65rem', fontWeight: 700, letterSpacing: '0.2em', marginBottom: '12px' }}>CARD #{i + 1}</p>
                    <p style={{ color: 'var(--text)', fontSize: '1.05rem', marginBottom: '8px', fontFamily: 'Playfair Display, serif' }}>{p.front}</p>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: 1.6 }}>{p.back}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div style={{ padding: '32px 40px', borderTop: '1px solid rgba(255,255,255,0.05)', background: 'rgba(0,0,0,0.2)', display: 'flex', justifyContent: 'flex-end', gap: '16px' }}>
          <button
            onClick={() => preview ? setPreview(null) : onClose()}
            style={{
              background: 'transparent',
              color: 'var(--text-secondary)',
              border: '1px solid rgba(255,255,255,0.1)',
              borderRadius: '12px',
              padding: '16px 28px',
              cursor: 'pointer',
              fontFamily: 'DM Mono, monospace',
              fontSize: '0.9rem',
              fontWeight: 500,
              transition: 'all 0.2s ease'
            }}
            onMouseEnter={e => { e.currentTarget.style.color = 'var(--text)'; e.currentTarget.style.background = 'rgba(255,255,255,0.05)' }}
            onMouseLeave={e => { e.currentTarget.style.color = 'var(--text-secondary)'; e.currentTarget.style.background = 'transparent' }}
          >
            {preview ? 'RETRY' : 'DISCARD'}
          </button>
          <button
            disabled={loading || (!text.trim() && !preview)}
            onClick={handleAction}
            style={{
              background: 'var(--accent)',
              color: '#000',
              border: 'none',
              borderRadius: '12px',
              padding: '16px 36px',
              cursor: loading ? 'not-allowed' : 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              fontFamily: 'DM Mono, monospace',
              fontSize: '0.95rem',
              fontWeight: 600,
              boxShadow: '0 8px 30px rgba(232, 184, 109, 0.2)',
              transition: 'all 0.3s ease',
              opacity: loading ? 0.7 : 1
            }}
            onMouseEnter={e => { if (!loading) e.currentTarget.style.transform = 'translateY(-3px)'; e.currentTarget.style.boxShadow = '0 12px 40px rgba(232, 184, 109, 0.3)' }}
            onMouseLeave={e => { if (!loading) e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 8px 30px rgba(232, 184, 109, 0.2)' }}
          >
            {loading ? <Loader size={18} className="spin" /> : preview ? <ChevronRight size={18} /> : <Sparkles size={18} />}
            <span>{loading ? 'SYNTHESIZING...' : preview ? 'COMMIT TO VAULT' : 'GENERATE CARDS'}</span>
          </button>
        </div>
      </div>
    </div>
  )
}
