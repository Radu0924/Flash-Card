import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import { Plus, Layers, Trash2, BookOpen, Sparkles, Loader } from 'lucide-react'

const S = {
  page: {
    minHeight: '100vh',
    padding: '100px 48px 120px',
    background: 'var(--bg)',
    position: 'relative',
    overflow: 'hidden',
  },
  inner: { maxWidth: '1200px', margin: '0 auto', position: 'relative', zIndex: 1 },
  header: {
    display: 'flex',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    marginBottom: '80px',
    flexWrap: 'wrap',
    gap: '32px',
  },
  tag: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '10px',
    color: 'var(--accent)',
    fontSize: '0.75rem',
    letterSpacing: '0.2em',
    textTransform: 'uppercase',
    fontWeight: 600,
    marginBottom: '20px',
    background: 'var(--accent-dim)',
    padding: '10px 20px',
    borderRadius: '30px',
    border: '1px solid rgba(232, 184, 109, 0.15)',
  },
  title: {
    fontSize: '5rem',
    lineHeight: 1,
    color: 'var(--text)',
    letterSpacing: '-0.03em',
    marginBottom: '20px'
  },
  subtitle: {
    color: 'var(--text-secondary)',
    fontSize: '1.1rem',
    lineHeight: 1.6,
    maxWidth: '500px'
  },
  btnPrimary: {
    background: 'var(--accent)',
    color: '#000',
    border: 'none',
    borderRadius: '14px',
    padding: '18px 32px',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    fontFamily: 'DM Mono, monospace',
    fontSize: '0.95rem',
    fontWeight: 600,
    transition: 'all 0.3s cubic-bezier(0.23, 1, 0.32, 1)',
    boxShadow: '0 8px 30px rgba(232, 184, 109, 0.2)',
  },
  createBox: {
    background: 'rgba(255, 255, 255, 0.03)',
    backdropFilter: 'blur(20px)',
    border: '1px solid var(--accent)',
    borderRadius: 'var(--radius-lg)',
    padding: '48px',
    marginBottom: '48px',
    boxShadow: '0 20px 60px rgba(0, 0, 0, 0.3)',
  },
  nameInput: {
    background: 'transparent',
    border: 'none',
    outline: 'none',
    color: 'var(--text)',
    fontFamily: 'Playfair Display, serif',
    fontSize: '2.5rem',
    width: '100%',
    marginBottom: '32px',
    borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
    paddingBottom: '12px',
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))',
    gap: '30px',
  },
  deckCard: {
    position: 'relative',
    padding: '40px',
    cursor: 'pointer',
    transition: 'all 0.4s cubic-bezier(0.23, 1, 0.32, 1)',
    overflow: 'hidden',
  },
  emptyState: { textAlign: 'center', padding: '160px 0' },
}

export default function Home({ onOpenDeck }) {
  const [decks, setDecks] = useState([])
  const [loading, setLoading] = useState(true)
  const [creating, setCreating] = useState(false)
  const [newName, setNewName] = useState('')

  useEffect(() => { fetchDecks() }, [])

  async function fetchDecks() {
    const { data } = await supabase
      .from('decks')
      .select('*, cards(count)')
      .order('created_at', { ascending: false })
    setDecks(data || [])
    setLoading(false)
  }

  async function createDeck() {
    const name = newName.trim()
    if (!name) return
    const { data } = await supabase
      .from('decks')
      .insert({ name })
      .select('*, cards(count)')
      .single()
    if (data) {
      setDecks(prev => [data, ...prev])
      setNewName('')
      setCreating(false)
    }
  }

  async function deleteDeck(id, e) {
    e.stopPropagation()
    if (!confirm('Delete this deck and all its cards?')) return
    await supabase.from('decks').delete().eq('id', id)
    setDecks(prev => prev.filter(d => d.id !== id))
  }

  const cardCount = deck => deck.cards?.[0]?.count ?? 0

  return (
    <div style={S.page}>
      <div style={S.inner}>

        {/* Header */}
        <div style={S.header} className="fade-up">
          <div>
            <div style={S.tag}>
              <Sparkles size={14} />
              <span>AI-Powered Study</span>
            </div>
            <h1 style={S.title}>MemoSnap</h1>
            <p style={S.subtitle}>
              {decks.length} deck{decks.length !== 1 ? 's' : ''} · paste text, generate cards, study smarter
            </p>
          </div>
          <button
            style={S.btnPrimary}
            onClick={() => { setCreating(true); setNewName('') }}
            onMouseEnter={e => {
              e.currentTarget.style.transform = 'translateY(-4px)';
              e.currentTarget.style.boxShadow = '0 12px 40px rgba(232, 184, 109, 0.3)';
            }}
            onMouseLeave={e => {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = '0 8px 30px rgba(232, 184, 109, 0.2)';
            }}
          >
            <Plus size={18} /> New Deck
          </button>
        </div>

        {/* Create form */}
        {creating && (
          <div style={S.createBox} className="fade-up">
            <input
              autoFocus
              value={newName}
              onChange={e => setNewName(e.target.value)}
              onKeyDown={e => {
                if (e.key === 'Enter') createDeck()
                if (e.key === 'Escape') setCreating(false)
              }}
              placeholder="Deck name..."
              style={S.nameInput}
            />
            <div style={{ display: 'flex', gap: '14px' }}>
              <button
                onClick={createDeck}
                style={{ ...S.btnPrimary, padding: '14px 28px', fontSize: '0.9rem' }}
              >
                Create
              </button>
              <button
                onClick={() => setCreating(false)}
                style={{
                  background: 'transparent',
                  color: 'var(--text-secondary)',
                  border: '1px solid rgba(255,255,255,0.1)',
                  borderRadius: '12px',
                  padding: '14px 24px',
                  cursor: 'pointer',
                  fontFamily: 'DM Mono, monospace',
                  fontSize: '0.9rem',
                  transition: 'all 0.2s ease'
                }}
                onMouseEnter={e => {
                  e.currentTarget.style.borderColor = 'rgba(255,255,255,0.2)';
                  e.currentTarget.style.background = 'rgba(255,255,255,0.05)';
                  e.currentTarget.style.color = 'var(--text)';
                }}
                onMouseLeave={e => {
                  e.currentTarget.style.borderColor = 'rgba(255,255,255,0.1)';
                  e.currentTarget.style.background = 'transparent';
                  e.currentTarget.style.color = 'var(--text-secondary)';
                }}
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        {/* Deck grid */}
        {loading ? (
          <div style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '120px', fontSize: '1rem', letterSpacing: '0.05em' }}>
            <Loader size={24} className="spin" style={{ marginBottom: '16px', display: 'block', margin: '0 auto' }} />
            Initializing...
          </div>
        ) : decks.length === 0 ? (
          <div style={S.emptyState} className="fade-up">
            <Layers size={64} style={{ color: 'var(--border)', margin: '0 auto 32px', opacity: 0.5 }} />
            <p style={{ color: 'var(--text-secondary)', fontSize: '1.2rem', lineHeight: 1.7, maxWidth: '400px', margin: '0 auto' }}>
              Your knowledge base is empty. Create your first deck to begin.
            </p>
          </div>
        ) : (
          <div style={S.grid}>
            {decks.map((deck, i) => (
              <DeckCard
                key={deck.id}
                deck={deck}
                count={cardCount(deck)}
                index={i}
                onClick={() => onOpenDeck(deck)}
                onDelete={e => deleteDeck(deck.id, e)}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

function DeckCard({ deck, count, index, onClick, onDelete }) {
  const [hover, setHover] = useState(false)

  return (
    <div
      className="fade-up glass-card"
      style={{
        ...S.deckCard,
        animationDelay: `${index * 0.05}s`,
        borderColor: hover ? 'var(--accent)' : 'rgba(255,255,255,0.05)',
        transform: hover ? 'translateY(-8px)' : 'translateY(0)',
        boxShadow: hover ? '0 12px 40px rgba(0,0,0,0.5)' : '0 8px 32px rgba(0,0,0,0.3)',
      }}
      onClick={onClick}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '32px' }}>
        <div style={{
          width: '56px',
          height: '56px',
          borderRadius: '16px',
          background: hover ? 'var(--accent-dim)' : 'rgba(255,255,255,0.03)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          transition: 'all 0.3s ease',
          border: '1px solid rgba(255,255,255,0.05)',
        }}>
          <BookOpen size={24} style={{ color: hover ? 'var(--accent)' : 'var(--text-secondary)', transition: 'color 0.3s' }} />
        </div>
        <button
          onClick={onDelete}
          style={{
            background: 'rgba(239, 68, 68, 0.05)',
            border: 'none',
            borderRadius: '10px',
            cursor: 'pointer',
            color: 'var(--danger)',
            opacity: hover ? 0.6 : 0,
            transition: 'all 0.2s ease',
            padding: '10px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}
          onMouseEnter={e => { e.currentTarget.style.opacity = '1'; e.currentTarget.style.background = 'rgba(239, 68, 68, 0.15)' }}
          onMouseLeave={e => { e.currentTarget.style.opacity = '0.6'; e.currentTarget.style.background = 'rgba(239, 68, 68, 0.05)' }}
          title="Delete deck"
        >
          <Trash2 size={16} />
        </button>
      </div>
      <h3 style={{
        fontFamily: 'Playfair Display, serif',
        fontSize: '1.75rem',
        marginBottom: '16px',
        color: 'var(--text)',
        lineHeight: 1.2,
        letterSpacing: '-0.01em'
      }}>
        {deck.name}
      </h3>
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', letterSpacing: '0.02em', fontWeight: 500 }}>
          {count} flashcard{count !== 1 ? 's' : ''}
        </p>
        <div style={{ width: '4px', height: '4px', borderRadius: '50%', background: 'rgba(255,255,255,0.2)' }} />
        <p style={{ color: 'var(--accent)', fontSize: '0.85rem', fontWeight: 600, letterSpacing: '0.05em' }}>
          READY
        </p>
      </div>
    </div>
  )
}
