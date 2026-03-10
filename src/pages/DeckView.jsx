import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import { ArrowLeft, Wand2, Play, Trash2, Edit2, Check, X, Plus, Loader } from 'lucide-react'
import GenerateModal from '../components/GenerateModal'

export default function DeckView({ deck, onBack, onStudy }) {
  const [cards, setCards] = useState([])
  const [loading, setLoading] = useState(true)
  const [showGenerate, setShowGenerate] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [editData, setEditData] = useState({ front: '', back: '' })
  const [addingManual, setAddingManual] = useState(false)
  const [manualCard, setManualCard] = useState({ front: '', back: '' })

  useEffect(() => { fetchCards() }, [deck.id])

  async function fetchCards() {
    const { data } = await supabase
      .from('cards')
      .select('*')
      .eq('deck_id', deck.id)
      .order('created_at')
    setCards(data || [])
    setLoading(false)
  }

  async function addGeneratedCards(newCards) {
    const rows = newCards.map(c => ({ deck_id: deck.id, front: c.front, back: c.back }))
    const { data } = await supabase.from('cards').insert(rows).select()
    if (data) setCards(prev => [...prev, ...data])
    setShowGenerate(false)
  }

  async function addManualCard() {
    const front = manualCard.front.trim()
    const back = manualCard.back.trim()
    if (!front || !back) return
    const { data } = await supabase
      .from('cards')
      .insert({ deck_id: deck.id, front, back })
      .select()
      .single()
    if (data) {
      setCards(prev => [...prev, data])
      setManualCard({ front: '', back: '' })
      setAddingManual(false)
    }
  }

  async function deleteCard(id) {
    await supabase.from('cards').delete().eq('id', id)
    setCards(prev => prev.filter(c => c.id !== id))
  }

  async function saveEdit(id) {
    const front = editData.front.trim()
    const back = editData.back.trim()
    if (!front || !back) return
    await supabase.from('cards').update({ front, back }).eq('id', id)
    setCards(prev => prev.map(c => c.id === id ? { ...c, front, back } : c))
    setEditingId(null)
  }

  function startEdit(card) {
    setEditingId(card.id)
    setEditData({ front: card.front, back: card.back })
  }

  return (
    <div style={{ background: 'var(--bg)', minHeight: '100vh', padding: '80px 48px 120px' }}>
      <div style={{ maxWidth: '1100px', margin: '0 auto' }}>

        {/* Header */}
        <div className="fade-up" style={{ marginBottom: '72px' }}>
          <button
            onClick={onBack}
            style={{
              background: 'transparent',
              border: '1px solid rgba(255,255,255,0.05)',
              borderRadius: '10px',
              cursor: 'pointer',
              color: 'var(--text-secondary)',
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              fontSize: '0.85rem',
              fontFamily: 'DM Mono, monospace',
              marginBottom: '40px',
              padding: '10px 18px',
              transition: 'all 0.2s ease'
            }}
            onMouseEnter={e => { e.currentTarget.style.color = 'var(--text)'; e.currentTarget.style.background = 'rgba(255,255,255,0.05)' }}
            onMouseLeave={e => { e.currentTarget.style.color = 'var(--text-secondary)'; e.currentTarget.style.background = 'transparent' }}
          >
            <ArrowLeft size={16} /> ALL DECKS
          </button>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: '32px' }}>
            <div>
              <h1 style={{ fontSize: '4rem', marginBottom: '16px', letterSpacing: '-0.02em', color: 'var(--text)' }}>{deck.name}</h1>
              <p style={{ color: 'var(--text-secondary)', fontSize: '1rem', fontWeight: 500, letterSpacing: '0.02em' }}>
                {cards.length} flashcard{cards.length !== 1 ? 's' : ''} in repository
              </p>
            </div>
            <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
              <button
                onClick={() => setShowGenerate(true)}
                style={{
                  background: 'var(--accent-dim)',
                  color: 'var(--accent)',
                  border: '1px solid rgba(232,184,109,0.2)',
                  borderRadius: '14px',
                  padding: '16px 28px',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  fontFamily: 'DM Mono, monospace',
                  fontSize: '0.9rem',
                  fontWeight: 600,
                  transition: 'all 0.3s ease'
                }}
                onMouseEnter={e => { e.currentTarget.style.background = 'rgba(232,184,109,0.15)'; e.currentTarget.style.borderColor = 'var(--accent)' }}
                onMouseLeave={e => { e.currentTarget.style.background = 'var(--accent-dim)'; e.currentTarget.style.borderColor = 'rgba(232,184,109,0.2)' }}
              >
                <Wand2 size={18} /> GENERATE AI
              </button>
              <button
                onClick={() => setAddingManual(true)}
                style={{
                  background: 'rgba(255,255,255,0.03)',
                  color: 'var(--text-secondary)',
                  border: '1px solid rgba(255,255,255,0.1)',
                  borderRadius: '14px',
                  padding: '16px 28px',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  fontFamily: 'DM Mono, monospace',
                  fontSize: '0.9rem',
                  transition: 'all 0.3s ease'
                }}
                onMouseEnter={e => { e.currentTarget.style.borderColor = 'rgba(255,255,255,0.2)'; e.currentTarget.style.color = 'var(--text)' }}
                onMouseLeave={e => { e.currentTarget.style.borderColor = 'rgba(255,255,255,0.1)'; e.currentTarget.style.color = 'var(--text-secondary)' }}
              >
                <Plus size={18} /> ADD CARD
              </button>
              {cards.length > 0 && (
                <button
                  onClick={onStudy}
                  style={{
                    background: 'var(--accent)',
                    color: '#000',
                    border: 'none',
                    borderRadius: '14px',
                    padding: '16px 32px',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    fontFamily: 'DM Mono, monospace',
                    fontSize: '0.95rem',
                    fontWeight: 600,
                    transition: 'all 0.4s cubic-bezier(0.23, 1, 0.32, 1)',
                    boxShadow: '0 8px 30px rgba(232, 184, 109, 0.25)'
                  }}
                  onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-4px)'; e.currentTarget.style.boxShadow = '0 12px 40px rgba(232, 184, 109, 0.35)' }}
                  onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 8px 30px rgba(232, 184, 109, 0.25)' }}
                >
                  <Play size={18} /> STUDY SESSION
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Manual add form */}
        {addingManual && (
          <div className="fade-up glass-card" style={{ padding: '40px', marginBottom: '32px' }}>
            <input
              autoFocus
              value={manualCard.front}
              onChange={e => setManualCard({ ...manualCard, front: e.target.value })}
              placeholder="Question / Front side..."
              style={{
                width: '100%',
                background: 'transparent',
                border: 'none',
                borderBottom: '1px solid rgba(255,255,255,0.1)',
                outline: 'none',
                color: 'var(--text)',
                fontSize: '1.2rem',
                padding: '12px 0',
                marginBottom: '24px',
                fontFamily: 'Playfair Display, serif'
              }}
              onFocus={e => e.target.style.borderBottomColor = 'var(--accent)'}
              onBlur={e => e.target.style.borderBottomColor = 'rgba(255,255,255,0.1)'}
            />
            <textarea
              value={manualCard.back}
              onChange={e => setManualCard({ ...manualCard, back: e.target.value })}
              placeholder="Answer / Back side..."
              rows={3}
              style={{
                width: '100%',
                background: 'transparent',
                border: 'none',
                borderBottom: '1px solid rgba(255,255,255,0.1)',
                outline: 'none',
                color: 'var(--text-secondary)',
                fontSize: '1rem',
                padding: '12px 0',
                resize: 'none',
                marginBottom: '32px',
                lineHeight: 1.6
              }}
              onFocus={e => e.target.style.borderBottomColor = 'var(--accent)'}
              onBlur={e => e.target.style.borderBottomColor = 'rgba(255,255,255,0.1)'}
            />
            <div style={{ display: 'flex', gap: '16px' }}>
              <button
                onClick={addManualCard}
                style={{ background: 'var(--accent)', color: '#000', border: 'none', borderRadius: '12px', padding: '14px 28px', cursor: 'pointer', fontFamily: 'DM Mono, monospace', fontSize: '0.9rem', fontWeight: 600 }}
              >
                ADD TO DECK
              </button>
              <button
                onClick={() => setAddingManual(false)}
                style={{ background: 'transparent', color: 'var(--text-secondary)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px', padding: '14px 24px', cursor: 'pointer', fontFamily: 'DM Mono, monospace', fontSize: '0.9rem' }}
              >
                CANCEL
              </button>
            </div>
          </div>
        )}

        {/* Cards list */}
        {loading ? (
          <div style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '120px', fontSize: '1rem' }}>
            <Loader size={24} className="spin" style={{ marginBottom: '16px', display: 'block', margin: '0 auto' }} />
            Syncing vault...
          </div>
        ) : cards.length === 0 && !addingManual ? (
          <div className="fade-up" style={{ textAlign: 'center', padding: '160px 0' }}>
            <Wand2 size={64} style={{ color: 'var(--border)', margin: '0 auto 32px', opacity: 0.5 }} />
            <p style={{ color: 'var(--text-secondary)', fontSize: '1.1rem', marginBottom: '40px', lineHeight: 1.7, maxWidth: '450px', margin: '0 auto 40px' }}>
              Your deck is empty. Experience the magic of AI generation or craft your cards manually.
            </p>
            <button
              onClick={() => setShowGenerate(true)}
              style={{ background: 'var(--accent)', color: '#000', border: 'none', borderRadius: '14px', padding: '18px 40px', cursor: 'pointer', fontFamily: 'DM Mono, monospace', fontSize: '0.95rem', fontWeight: 600, boxShadow: '0 8px 30px rgba(232, 184, 109, 0.25)' }}
            >
              GENERATE WITH AI
            </button>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {cards.map((card, i) => (
              <CardRow
                key={card.id}
                card={card}
                index={i}
                isEditing={editingId === card.id}
                editData={editData}
                onEditChange={setEditData}
                onStartEdit={startEdit}
                onSaveEdit={saveEdit}
                onCancelEdit={() => setEditingId(null)}
                onDelete={() => deleteCard(card.id)}
              />
            ))}
          </div>
        )}
      </div>

      {showGenerate && (
        <GenerateModal
          onClose={() => setShowGenerate(false)}
          onGenerate={addGeneratedCards}
        />
      )}
    </div>
  )
}

function CardRow({ card, index, isEditing, editData, onEditChange, onStartEdit, onSaveEdit, onCancelEdit, onDelete }) {
  const [hover, setHover] = useState(false)

  if (isEditing) {
    return (
      <div className="fade-up glass-card" style={{ padding: '32px 40px' }}>
        <input
          autoFocus
          value={editData.front}
          onChange={e => onEditChange({ ...editData, front: e.target.value })}
          style={{ width: '100%', background: 'transparent', border: 'none', borderBottom: '1px solid rgba(255,255,255,0.1)', outline: 'none', color: 'var(--text)', fontSize: '1.2rem', padding: '12px 0', marginBottom: '20px', fontFamily: 'Playfair Display, serif' }}
        />
        <textarea
          value={editData.back}
          onChange={e => onEditChange({ ...editData, back: e.target.value })}
          rows={3}
          style={{ width: '100%', background: 'transparent', border: 'none', borderBottom: '1px solid rgba(255,255,255,0.1)', outline: 'none', color: 'var(--text-secondary)', fontSize: '1rem', padding: '12px 0', resize: 'none', marginBottom: '28px', lineHeight: 1.6 }}
        />
        <div style={{ display: 'flex', gap: '16px' }}>
          <button onClick={() => onSaveEdit(card.id)} style={{ background: 'var(--accent)', color: '#000', border: 'none', borderRadius: '12px', padding: '12px 24px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '10px', fontFamily: 'DM Mono, monospace', fontSize: '0.88rem', fontWeight: 600 }}>
            <Check size={16} /> SAVE CHANGES
          </button>
          <button onClick={onCancelEdit} style={{ background: 'transparent', color: 'var(--text-secondary)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px', padding: '12px 24px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '10px', fontFamily: 'DM Mono, monospace', fontSize: '0.88rem' }}>
            <X size={16} /> DISCARD
          </button>
        </div>
      </div>
    )
  }

  return (
    <div
      className="fade-up glass-card"
      style={{
        animationDelay: `${index * 0.03}s`,
        padding: '32px 40px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        gap: '40px',
        transition: 'all 0.3s ease',
        border: `1px solid ${hover ? 'rgba(232,184,109,0.3)' : 'rgba(255,255,255,0.05)'}`,
        transform: hover ? 'translateX(8px)' : 'translateX(0)',
      }}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
    >
      <div style={{ flex: 1, minWidth: 0 }}>
        <p style={{ fontSize: '1.35rem', marginBottom: '12px', color: 'var(--text)', lineHeight: 1.4, fontFamily: 'Playfair Display, serif' }}>{card.front}</p>
        <p style={{ fontSize: '0.95rem', color: 'var(--text-secondary)', lineHeight: 1.7, maxWidth: '800px' }}>{card.back}</p>
      </div>
      <div style={{ display: 'flex', gap: '12px', flexShrink: 0, opacity: hover ? 1 : 0, transition: 'all 0.2s ease' }}>
        <button
          onClick={() => onStartEdit(card)}
          style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px', cursor: 'pointer', color: 'var(--text-secondary)', padding: '12px', lineHeight: 0, transition: 'all 0.2s ease' }}
          onMouseEnter={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.08)'; e.currentTarget.style.color = 'var(--text)' }}
          onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.03)'; e.currentTarget.style.color = 'var(--text-secondary)' }}
          title="Edit card"
        >
          <Edit2 size={18} />
        </button>
        <button
          onClick={onDelete}
          style={{ background: 'rgba(239, 68, 68, 0.05)', border: '1px solid rgba(239, 68, 68, 0.1)', borderRadius: '12px', cursor: 'pointer', color: 'var(--danger)', padding: '12px', lineHeight: 0, transition: 'all 0.2s ease' }}
          onMouseEnter={e => { e.currentTarget.style.background = 'rgba(239, 68, 68, 0.15)'; e.currentTarget.style.borderColor = 'rgba(239, 68, 68, 0.3)' }}
          onMouseLeave={e => { e.currentTarget.style.background = 'rgba(239, 68, 68, 0.05)'; e.currentTarget.style.borderColor = 'rgba(239, 68, 68, 0.1)' }}
          title="Delete card"
        >
          <Trash2 size={18} />
        </button>
      </div>
    </div>
  )
}
