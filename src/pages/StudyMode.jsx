import { useState, useEffect, useCallback } from 'react'
import { supabase } from '../lib/supabase'
import { ArrowLeft, Check, X, RotateCcw, Award, Sparkles, Loader } from 'lucide-react'

export default function StudyMode({ deck, onBack }) {
  const [cards, setCards] = useState([])
  const [current, setCurrent] = useState(0)
  const [flipped, setFlipped] = useState(false)
  const [known, setKnown] = useState(0)
  const [unknown, setUnknown] = useState(0)
  const [done, setDone] = useState(false)
  const [loading, setLoading] = useState(true)
  const [animating, setAnimating] = useState(false)

  useEffect(() => {
    supabase
      .from('cards')
      .select('*')
      .eq('deck_id', deck.id)
      .order('created_at')
      .then(({ data }) => {
        const arr = [...(data || [])].sort(() => Math.random() - 0.5)
        setCards(arr)
        setLoading(false)
      })
  }, [deck.id])

  const advance = useCallback((isKnown) => {
    if (animating || !flipped) return
    setAnimating(true)

    supabase.from('cards').update({ known: isKnown }).eq('id', cards[current].id)

    if (isKnown) setKnown(k => k + 1)
    else setUnknown(u => u + 1)

    const isLast = current + 1 >= cards.length
    setFlipped(false)

    setTimeout(() => {
      if (isLast) setDone(true)
      else setCurrent(c => c + 1)
      setAnimating(false)
    }, 300)
  }, [animating, flipped, cards, current])

  // Keyboard shortcuts
  useEffect(() => {
    function onKey(e) {
      if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault()
        if (!flipped) setFlipped(true)
      }
      if (e.key === 'ArrowRight' || e.key === 'k') advance(true)
      if (e.key === 'ArrowLeft' || e.key === 'j') advance(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [flipped, advance])

  function restart() {
    setCards(c => [...c].sort(() => Math.random() - 0.5))
    setCurrent(0)
    setFlipped(false)
    setKnown(0)
    setUnknown(0)
    setDone(false)
    setAnimating(false)
  }

  if (loading) {
    return (
      <div style={{ background: 'var(--bg)', minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
        <Loader size={32} className="spin" style={{ color: 'var(--accent)', marginBottom: '20px' }} />
        <span style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', letterSpacing: '0.1em' }}>SYNCING VAULT...</span>
      </div>
    )
  }

  const total = cards.length
  const answered = known + unknown
  const progress = total ? (answered / total) * 100 : 0
  const card = cards[current]

  if (done) {
    const percentage = Math.round((known / total) * 100)
    return (
      <div style={{ background: 'var(--bg)', minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '40px' }}>
        <div className="fade-up glass-card" style={{ maxWidth: '600px', width: '100%', padding: '80px 60px', textAlign: 'center' }}>
          <div style={{
            width: '100px',
            height: '100px',
            borderRadius: '50%',
            background: 'var(--accent-dim)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 48px',
            border: '1px solid var(--accent)'
          }}>
            <Award size={48} style={{ color: 'var(--accent)' }} />
          </div>
          <h1 style={{ fontSize: '3.5rem', marginBottom: '16px', color: 'var(--text)', fontFamily: 'Playfair Display, serif' }}>Session Complete</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '1.1rem', marginBottom: '56px', letterSpacing: '0.02em' }}>
            You mastered <span style={{ color: 'var(--accent)', fontWeight: 600 }}>{known}</span> out of <span style={{ color: 'var(--text)', fontWeight: 600 }}>{total}</span> concepts.
          </p>

          <div style={{ position: 'relative', height: '8px', background: 'rgba(255,255,255,0.05)', borderRadius: '4px', marginBottom: '80px', overflow: 'hidden' }}>
            <div style={{ position: 'absolute', inset: 0, width: `${percentage}%`, background: 'var(--accent)', borderRadius: '4px', boxShadow: '0 0 20px var(--accent-dim)', transition: 'width 1s cubic-bezier(0.23,1,0.32,1)' }} />
          </div>

          <div style={{ display: 'flex', justifyContent: 'center', gap: '20px' }}>
            <button
              onClick={restart}
              style={{ background: 'var(--accent)', color: '#000', border: 'none', borderRadius: '14px', padding: '18px 32px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '12px', fontFamily: 'DM Mono, monospace', fontSize: '0.95rem', fontWeight: 600, transition: 'all 0.3s ease', boxShadow: '0 8px 30px rgba(232,184,109,0.2)' }}
            >
              <RotateCcw size={18} /> STUDY AGAIN
            </button>
            <button
              onClick={onBack}
              style={{ background: 'transparent', color: 'var(--text-secondary)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '14px', padding: '18px 32px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '12px', fontFamily: 'DM Mono, monospace', fontSize: '0.95rem' }}
            >
              EXIT VAULT
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div style={{ background: 'var(--bg)', minHeight: '100vh', padding: '60px 48px 80px', display: 'flex', flexDirection: 'column' }}>
      <div style={{ maxWidth: '1000px', margin: '0 auto', width: '100%', flex: 1, display: 'flex', flexDirection: 'column' }}>

        {/* Top bar */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '80px' }}>
          <button
            onClick={onBack}
            style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '10px', fontSize: '0.85rem', fontFamily: 'DM Mono, monospace', transition: 'all 0.2s ease' }}
            onMouseEnter={e => e.currentTarget.style.color = 'var(--text)'}
            onMouseLeave={e => e.currentTarget.style.color = 'var(--text-secondary)'}
          >
            <ArrowLeft size={16} /> END SESSION
          </button>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem', fontFamily: 'DM Mono, monospace', letterSpacing: '0.12em' }}>
              PROGRESS: {Math.round(progress)}%
            </div>
            <div style={{ width: '120px', height: '4px', background: 'rgba(255,255,255,0.05)', borderRadius: '2px', overflow: 'hidden' }}>
              <div style={{ width: `${progress}%`, height: '100%', background: 'var(--accent)', transition: 'width 0.3s ease' }} />
            </div>
          </div>
        </div>

        <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div className="card-scene" style={{ width: '100%', maxWidth: '720px', height: '480px' }}>
            <div className={`card-flip ${flipped ? 'flipped' : ''}`} onClick={() => !animating && setFlipped(!flipped)}>
              {/* Front */}
              <div className="card-face glass-card" style={{ cursor: 'pointer', flexDirection: 'column' }}>
                <div style={{ position: 'absolute', top: '40px', left: '40px', color: 'var(--accent-dim)', display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <Sparkles size={20} />
                  <span style={{ fontSize: '0.75rem', letterSpacing: '0.2em', fontWeight: 600 }}>QUESTION</span>
                </div>
                <div style={{ textAlign: 'center' }}>
                  <p style={{ fontSize: '2.5rem', fontFamily: 'Playfair Display, serif', color: 'var(--text)', lineHeight: 1.3, maxWidth: '500px' }}>
                    {card?.front}
                  </p>
                  <p style={{ marginTop: '48px', color: 'var(--text-muted)', fontSize: '0.85rem', letterSpacing: '0.15em', fontWeight: 500 }}>
                    TAP TO REVEAL
                  </p>
                </div>
              </div>

              {/* Back */}
              <div className="card-face card-back glass-card" style={{ cursor: 'pointer', flexDirection: 'column' }}>
                <div style={{ position: 'absolute', top: '40px', left: '40px', color: 'var(--success)', opacity: 0.3, display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <Check size={20} />
                  <span style={{ fontSize: '0.75rem', letterSpacing: '0.2em', fontWeight: 600 }}>REVEALED</span>
                </div>
                <div style={{ textAlign: 'center' }}>
                  <p style={{ fontSize: '1.4rem', color: 'var(--text-secondary)', lineHeight: 1.7, maxWidth: '540px' }}>
                    {card?.back}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom controls */}
        <div style={{
          marginTop: '80px',
          display: 'flex',
          justifyContent: 'center',
          gap: '24px',
          opacity: flipped ? 1 : 0.3,
          pointerEvents: flipped ? 'auto' : 'none',
          transition: 'all 0.3s ease',
          transform: flipped ? 'translateY(0)' : 'translateY(20px)'
        }}>
          <ActionButton
            onClick={() => advance(false)}
            color="var(--danger)"
            bg="rgba(239, 68, 68, 0.05)"
            borderColor="rgba(239, 68, 68, 0.2)"
            hoverBg="rgba(239, 68, 68, 0.15)"
            icon={<X size={20} />}
            label="NOT YET"
            hint="← J"
          />
          <ActionButton
            onClick={() => advance(true)}
            color="var(--success)"
            bg="rgba(16, 185, 129, 0.05)"
            borderColor="rgba(16, 185, 129, 0.2)"
            hoverBg="rgba(16, 185, 129, 0.15)"
            icon={<Check size={20} />}
            label="MASTERED"
            hint="K →"
          />
        </div>
      </div>
    </div>
  )
}

function ActionButton({ onClick, color, bg, borderColor, hoverBg, icon, label, hint }) {
  const [hover, setHover] = useState(false)
  return (
    <button
      onClick={onClick}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      style={{
        background: hover ? hoverBg : bg,
        color,
        border: `1px solid ${hover ? color : borderColor}`,
        borderRadius: '16px',
        padding: '24px 48px',
        cursor: 'pointer',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '8px',
        fontFamily: 'DM Mono, monospace',
        transition: 'all 0.2s ease',
        transform: hover ? 'translateY(-4px)' : 'translateY(0)',
        boxShadow: hover ? `0 12px 30px ${color}1a` : 'none',
        minWidth: '200px',
      }}
    >
      <span style={{ display: 'flex', alignItems: 'center', gap: '12px', fontSize: '1rem', fontWeight: 600 }}>
        {icon} {label}
      </span>
      <span style={{ fontSize: '0.75rem', opacity: 0.4, letterSpacing: '0.1em' }}>{hint}</span>
    </button>
  )
}
