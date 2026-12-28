'use client';

import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { HiPlus, HiX } from 'react-icons/hi';
import DotField from './kokonutui/dot-field';
import { cachedFetchJson, writeCachedJson } from '@/lib/clientCache';

const DEFAULT_CARD = {
  id: '001',
  name: 'Sanskar',
  message: 'Welcome to my portfolio',
  x: 50,
  y: 50,
  rotate: 0,
  createdAt: 'seed',
};

export default function PunchCardBoard() {
  const boardRef = useRef(null);
  const [cards, setCards] = useState([DEFAULT_CARD]);
  const [pendingSpot, setPendingSpot] = useState(null);
  const [name, setName] = useState('');
  const [message, setMessage] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    cachedFetchJson('/api/messages', { ttlMs: 1000 * 60 * 60 })
      .then((data) => {
        if (!active || !Array.isArray(data?.cards) || !data.cards.length) return;
        setCards(data.cards);
      })
      .catch(() => null);

    return () => {
      active = false;
    };
  }, []);

  const handleBoardClick = (e) => {
    if (e.target.closest('.punch-card, .punch-composer, button, input, textarea, a')) return;
    const rect = boardRef.current?.getBoundingClientRect();
    if (!rect) return;
    const x = Math.min(86, Math.max(14, ((e.clientX - rect.left) / rect.width) * 100));
    const y = Math.min(82, Math.max(18, ((e.clientY - rect.top) / rect.height) * 100));
    setPendingSpot({ x: Number(x.toFixed(1)), y: Number(y.toFixed(1)) });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const trimmed = message.trim();
    if (!trimmed || !pendingSpot || saving) return;

    setSaving(true);
    setError('');
    try {
      const res = await fetch('/api/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim() || 'Anonymous',
          message: trimmed,
          x: pendingSpot.x,
          y: pendingSpot.y,
        }),
      });
      const data = await res.json();
      if (res.ok && Array.isArray(data?.cards)) {
        setCards(data.cards);
        writeCachedJson('/api/messages', { cards: data.cards });
        setName('');
        setMessage('');
        setPendingSpot(null);
      } else {
        setError(data?.error || 'Could not save card.');
      }
    } catch {
      setError('Network error. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="section punch-section" id="guestbook">
      <motion.div
        className="editorial-section-header punch-header"
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-80px' }}
        transition={{ duration: 0.55 }}
      >
        <div className="punch-header__row">
          <h2 className="section__heading">PUNCH CARD WALL</h2>
          <button
            type="button"
            className="btn btn--secondary punch-add-btn"
            onClick={() => setPendingSpot({ x: 50, y: 50 })}
          >
            <HiPlus size={12} />
            Leave a Card
          </button>
        </div>
        <p className="punch-section__sub">
          Click anywhere on the dot field to stick a message. It stays pinned here.
        </p>
      </motion.div>

      <div ref={boardRef} onClick={handleBoardClick}>
        <DotField className="dot-field-board" spacing={20}>
          {cards.map((card) => (
            <motion.article
              key={`${card.id}-${card.createdAt}`}
              className="punch-card"
              initial={{ opacity: 0, scale: 0.85, x: '-50%', y: '-50%', rotate: card.rotate || 0 }}
              animate={{ opacity: 1, scale: 1, x: '-50%', y: '-50%', rotate: card.rotate || 0 }}
              transition={{ duration: 0.25 }}
              style={{
                left: `${card.x}%`,
                top: `${card.y}%`,
              }}
            >
              <div className="punch-card__holes" aria-hidden="true">
                <span />
                <span />
                <span />
                <span />
              </div>
              <div className="punch-card__head">
                <span className="punch-card__id">#{card.id}</span>
                <span className="punch-card__author">{card.name}</span>
              </div>
              <p className="punch-card__msg">{card.message}</p>
            </motion.article>
          ))}

          {pendingSpot && (
            <form
              className="punch-composer"
              onSubmit={handleSubmit}
              style={{
                left: `${pendingSpot.x}%`,
                top: `${pendingSpot.y}%`,
              }}
            >
              <div className="punch-composer__head">
                <span>NEW PUNCH CARD</span>
                <button
                  type="button"
                  aria-label="Close"
                  className="punch-composer__close"
                  onClick={() => setPendingSpot(null)}
                >
                  <HiX size={14} />
                </button>
              </div>
              <input
                type="text"
                placeholder="Your name (optional)"
                maxLength={32}
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="punch-composer__input"
              />
              <textarea
                placeholder="Leave a message..."
                maxLength={160}
                rows={3}
                required
                autoFocus
                value={message}
                onChange={(e) => { setMessage(e.target.value); if (error) setError(''); }}
                className="punch-composer__textarea"
              />
              {error && <p className="punch-composer__error">{error}</p>}
              <button
                type="submit"
                disabled={saving || !message.trim()}
                className="btn btn--primary punch-composer__submit"
              >
                {saving ? 'Sticking...' : 'Stick Card'}
              </button>
            </form>
          )}
        </DotField>
      </div>
    </section>
  );
}
