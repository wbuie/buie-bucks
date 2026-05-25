import { useState, useEffect } from 'react';
import { ref, onValue, runTransaction, push, serverTimestamp } from 'firebase/database';
import { db } from './firebase';

const KIDS = [
  { id: 'evelyn', name: 'Evelyn', emoji: '🌸', accent: '#D946EF', bg: 'rgba(217,70,239,0.12)' },
  { id: 'watson', name: 'Watson', emoji: '⚡', accent: '#38BDF8', bg: 'rgba(56,189,248,0.12)' },
  { id: 'wren',   name: 'Wren',   emoji: '🐦', accent: '#FB923C', bg: 'rgba(251,146,60,0.12)' },
];

const EARN = [
  { id: 'bed',        label: 'Make your bed',            amount: 2,  emoji: '🛏️' },
  { id: 'toys',       label: 'Pick up toys / room',       amount: 2,  emoji: '🧸' },
  { id: 'table',      label: 'Set or clear the table',   amount: 2,  emoji: '🍽️' },
  { id: 'dishwasher', label: 'Unload dishwasher',         amount: 3,  emoji: '🫙' },
  { id: 'laundry',    label: 'Help with laundry',         amount: 3,  emoji: '👕' },
  { id: 'outside',    label: 'Play outside 30 min',       amount: 4,  emoji: '☀️' },
  { id: 'sibling',    label: 'Help a sibling',            amount: 3,  emoji: '🤝' },
  { id: 'read',       label: 'Read for 30 min',           amount: 5,  emoji: '📚' },
  { id: 'nowhine',    label: 'No whining / complaining',  amount: 5,  emoji: '😇' },
  { id: 'unprompted', label: 'Chore without being asked', amount: 5,  emoji: '⭐' },
  { id: 'allday',     label: 'All daily tasks done!',     amount: 10, emoji: '🏆' },
];

const SPEND = [
  { id: 'switch30', label: '30 min Nintendo Switch',   cost: 10, emoji: '🎮' },
  { id: 'watch30',  label: "30 min Evelyn's watch",    cost: 8,  emoji: '⌚' },
  { id: 'screen30', label: '30 min extra screen time', cost: 8,  emoji: '📱' },
  { id: 'treat',    label: 'Popsicle or candy treat',  cost: 5,  emoji: '🍭' },
  { id: 'movie',    label: 'Pick the movie tonight',   cost: 15, emoji: '🎬' },
  { id: 'bedtime',  label: 'Stay up 30 min late',      cost: 15, emoji: '🌙' },
  { id: 'dinner',   label: "Pick what's for dinner",   cost: 20, emoji: '🍕' },
  { id: 'icecream', label: 'Ice cream outing',         cost: 30, emoji: '🍦' },
];

function fmt(ts) {
  if (!ts) return '';
  return new Date(ts).toLocaleDateString('en-US', {
    month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit',
  });
}

const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Fredoka:wght@400;600;700&family=Nunito:wght@400;600;700;800&display=swap');
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  :root {
    --bg: #080F1A;
    --surface: rgba(255,255,255,0.05);
    --border: rgba(255,255,255,0.09);
    --gold: #F59E0B;
    --gold-dim: rgba(245,158,11,0.18);
    --green: #4ADE80;
    --red: #F87171;
    --muted: #64748B;
  }
  html, body { background: var(--bg); min-height: 100vh; }
  .app {
    min-height: 100vh;
    max-width: 460px;
    margin: 0 auto;
    padding-bottom: 60px;
    font-family: 'Nunito', sans-serif;
    color: white;
    background: radial-gradient(ellipse 120% 60% at 60% 0%, #1a2a1a 0%, var(--bg) 60%);
  }
  .header { padding: 28px 20px 8px; text-align: center; }
  .logo {
    font-family: 'Fredoka', sans-serif;
    font-size: 34px; font-weight: 700; color: var(--gold);
    text-shadow: 0 0 24px rgba(245,158,11,0.45); letter-spacing: .5px;
  }
  .tagline { margin-top: 3px; font-size: 11px; letter-spacing: 2.5px; text-transform: uppercase; color: var(--muted); font-weight: 700; }
  .kid-grid { padding: 20px 16px; display: flex; flex-direction: column; gap: 14px; }
  .kid-card {
    border-radius: 20px; padding: 18px 20px; border: 1px solid var(--border);
    display: flex; align-items: center; gap: 16px; cursor: pointer;
    transition: transform .15s; background: var(--surface); backdrop-filter: blur(6px);
  }
  .kid-card:active { transform: scale(0.97); }
  .kid-ava { width: 58px; height: 58px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 30px; flex-shrink: 0; }
  .kid-name { font-family: 'Fredoka', sans-serif; font-size: 24px; font-weight: 600; }
  .kid-bal-row { display: flex; align-items: baseline; gap: 5px; margin-top: 2px; }
  .kid-bal-num { font-family: 'Fredoka', sans-serif; font-size: 20px; font-weight: 700; color: var(--gold); }
  .kid-bal-lbl { font-size: 12px; color: var(--muted); font-weight: 700; }
  .kid-chev { font-size: 20px; color: #334155; margin-left: auto; }
  .back-btn {
    background: none; border: none; color: var(--muted);
    font-family: 'Nunito', sans-serif; font-size: 14px; font-weight: 700;
    padding: 16px 20px 0; cursor: pointer; display: flex; align-items: center; gap: 5px;
  }
  .kid-hero { padding: 12px 20px 20px; text-align: center; }
  .hero-emoji { font-size: 54px; display: block; }
  .hero-name { font-family: 'Fredoka', sans-serif; font-size: 32px; font-weight: 700; margin-top: 4px; }
  .balance-pill {
    display: inline-flex; align-items: center; gap: 10px;
    background: var(--gold-dim); border: 1.5px solid rgba(245,158,11,0.35);
    border-radius: 50px; padding: 12px 24px; margin-top: 14px;
  }
  .bal-coin { font-size: 24px; }
  .bal-num { font-family: 'Fredoka', sans-serif; font-size: 42px; font-weight: 700; color: var(--gold); line-height: 1; }
  .bal-lbl { font-size: 11px; font-weight: 800; letter-spacing: 1.5px; text-transform: uppercase; color: var(--gold); opacity: .6; }
  .tabs { display: flex; margin: 4px 16px 16px; background: rgba(255,255,255,0.05); border-radius: 14px; padding: 4px; gap: 3px; }
  .tab {
    flex: 1; padding: 10px 4px; border: none; border-radius: 10px;
    background: transparent; color: var(--muted);
    font-family: 'Nunito', sans-serif; font-size: 13px; font-weight: 800;
    cursor: pointer; transition: all .18s; letter-spacing: .2px;
  }
  .tab.on { background: white; color: #0F172A; }
  .section-lbl { padding: 0 18px 10px; font-size: 10px; letter-spacing: 2px; text-transform: uppercase; color: #334155; font-weight: 700; }
  .act-list { padding: 0 16px; display: flex; flex-direction: column; gap: 9px; }
  .act-btn {
    width: 100%; border-radius: 14px; padding: 13px 16px;
    border: 1px solid var(--border); background: var(--surface);
    display: flex; align-items: center; gap: 14px;
    cursor: pointer; text-align: left; color: white; transition: transform .12s;
  }
  .act-btn:active { transform: scale(0.97); }
  .act-btn.locked { opacity: .3; cursor: not-allowed; }
  .act-ico { font-size: 26px; flex-shrink: 0; }
  .act-lbl { font-family: 'Nunito', sans-serif; font-size: 15px; font-weight: 700; flex: 1; }
  .act-amt { font-family: 'Fredoka', sans-serif; font-size: 22px; font-weight: 700; flex-shrink: 0; }
  .earn-col { color: var(--green); }
  .spend-col { color: var(--red); }
  .hist-list { padding: 0 16px; display: flex; flex-direction: column; gap: 8px; }
  .hist-item { background: rgba(255,255,255,0.04); border-radius: 12px; padding: 11px 14px; display: flex; align-items: center; gap: 12px; }
  .hist-lbl { font-size: 14px; font-weight: 700; }
  .hist-date { font-size: 11px; color: #475569; margin-top: 2px; }
  .hist-amt { font-family: 'Fredoka', sans-serif; font-size: 18px; font-weight: 700; margin-left: auto; }
  .empty { text-align: center; padding: 48px 20px; color: #334155; font-size: 15px; font-weight: 700; }
  .flash-wrap { position: fixed; inset: 0; pointer-events: none; z-index: 200; display: flex; align-items: center; justify-content: center; }
  .flash-txt {
    font-family: 'Fredoka', sans-serif; font-size: 56px; font-weight: 700;
    animation: pop 1.4s ease-out forwards;
    text-shadow: 0 4px 24px rgba(0,0,0,0.6);
  }
  @keyframes pop {
    0%   { opacity:0; transform: scale(.4) translateY(30px); }
    25%  { opacity:1; transform: scale(1.15) translateY(-12px); }
    55%  { opacity:1; transform: scale(1) translateY(-24px); }
    100% { opacity:0; transform: scale(.85) translateY(-72px); }
  }
  .modal-bg {
    position: fixed; inset: 0; background: rgba(0,0,0,0.7);
    display: flex; align-items: flex-end; justify-content: center;
    z-index: 300; backdrop-filter: blur(4px);
  }
  .modal { background: #1E293B; border-radius: 24px 24px 0 0; padding: 28px 24px 40px; width: 100%; max-width: 460px; text-align: center; }
  .modal-ico { font-size: 48px; }
  .modal-title { font-family: 'Fredoka', sans-serif; font-size: 22px; font-weight: 700; margin-top: 10px; }
  .modal-sub { font-size: 14px; color: var(--muted); margin-top: 6px; font-weight: 600; }
  .modal-cost { font-family: 'Fredoka', sans-serif; font-size: 36px; color: var(--red); font-weight: 700; margin: 14px 0; }
  .modal-btns { display: flex; gap: 12px; margin-top: 4px; }
  .modal-btn { flex: 1; padding: 14px; border-radius: 14px; border: none; font-family: 'Nunito', sans-serif; font-size: 16px; font-weight: 800; cursor: pointer; transition: transform .1s; }
  .modal-btn:active { transform: scale(0.97); }
  .btn-cancel { background: rgba(255,255,255,0.07); color: white; }
  .btn-confirm { background: var(--red); color: white; }
  .spinner { display: flex; align-items: center; justify-content: center; height: 100vh; background: var(--bg); color: var(--gold); font-family: 'Fredoka', sans-serif; font-size: 22px; }
`;

export default function App() {
  const [balances, setBalances]       = useState({});
  const [txMap, setTxMap]             = useState({});
  const [loading, setLoading]         = useState(true);
  const [view, setView]               = useState('home');
  const [activeKid, setActiveKid]     = useState(null);
  const [tab, setTab]                 = useState('earn');
  const [flash, setFlash]             = useState(null);
  const [confirmSpend, setConfirmSpend] = useState(null);

  // Subscribe to Firebase data
  useEffect(() => {
    const unsub1 = onValue(ref(db, 'balances'), snap => {
      setBalances(snap.val() || {});
      setLoading(false);
    });
    const unsub2 = onValue(ref(db, 'transactions'), snap => {
      setTxMap(snap.val() || {});
    });
    return () => { unsub1(); unsub2(); };
  }, []);

  const showFlash = (amount, positive) => {
    setFlash({ amount, positive });
    setTimeout(() => setFlash(null), 1400);
  };

  const earn = async (kidId, act) => {
    await runTransaction(ref(db, `balances/${kidId}`), val => (val || 0) + act.amount);
    await push(ref(db, 'transactions'), {
      kidId, type: 'earn', label: act.label, amount: act.amount, emoji: act.emoji, ts: Date.now(),
    });
    showFlash(act.amount, true);
  };

  const spend = async (kidId, opt) => {
    const bal = balances[kidId] || 0;
    if (bal < opt.cost) return;
    await runTransaction(ref(db, `balances/${kidId}`), val => (val || 0) - opt.cost);
    await push(ref(db, 'transactions'), {
      kidId, type: 'spend', label: opt.label, amount: opt.cost, emoji: opt.emoji, ts: Date.now(),
    });
    setConfirmSpend(null);
    showFlash(opt.cost, false);
  };

  // Build sorted transaction list for active kid
  const kidTx = activeKid
    ? Object.values(txMap)
        .filter(t => t.kidId === activeKid)
        .sort((a, b) => b.ts - a.ts)
        .slice(0, 50)
    : [];

  const kid = activeKid ? KIDS.find(k => k.id === activeKid) : null;
  const bal = kid ? (balances[kid.id] || 0) : 0;

  if (loading) return (
    <>
      <style>{CSS}</style>
      <div className="spinner">Loading Buie Bucks 🪙</div>
    </>
  );

  return (
    <>
      <style>{CSS}</style>
      <div className="app">

        {flash && (
          <div className="flash-wrap">
            <div className="flash-txt" style={{ color: flash.positive ? '#4ADE80' : '#F87171' }}>
              {flash.positive ? `+${flash.amount}` : `−${flash.amount}`} 🪙
            </div>
          </div>
        )}

        {confirmSpend && (
          <div className="modal-bg" onClick={() => setConfirmSpend(null)}>
            <div className="modal" onClick={e => e.stopPropagation()}>
              <div className="modal-ico">{confirmSpend.opt.emoji}</div>
              <div className="modal-title">{confirmSpend.opt.label}</div>
              <div className="modal-sub">Redeem Buie Bucks?</div>
              <div className="modal-cost">−{confirmSpend.opt.cost} 🪙</div>
              <div className="modal-btns">
                <button className="modal-btn btn-cancel" onClick={() => setConfirmSpend(null)}>Cancel</button>
                <button className="modal-btn btn-confirm" onClick={() => spend(confirmSpend.kidId, confirmSpend.opt)}>Redeem!</button>
              </div>
            </div>
          </div>
        )}

        {/* ── HOME ── */}
        {view === 'home' && (
          <>
            <div className="header">
              <div className="logo">🪙 Buie Bucks</div>
              <div className="tagline">Summer 2026 · Buie Family</div>
            </div>
            <div className="kid-grid">
              {KIDS.map(k => (
                <div
                  key={k.id}
                  className="kid-card"
                  style={{ borderColor: k.accent + '30', boxShadow: `0 2px 20px ${k.accent}12` }}
                  onClick={() => { setActiveKid(k.id); setView('kid'); setTab('earn'); }}
                >
                  <div className="kid-ava" style={{ background: k.bg }}>{k.emoji}</div>
                  <div>
                    <div className="kid-name" style={{ color: k.accent }}>{k.name}</div>
                    <div className="kid-bal-row">
                      <span className="kid-bal-num">{balances[k.id] || 0}</span>
                      <span className="kid-bal-lbl">Buie Bucks</span>
                    </div>
                  </div>
                  <span className="kid-chev">›</span>
                </div>
              ))}
            </div>
          </>
        )}

        {/* ── KID VIEW ── */}
        {view === 'kid' && kid && (
          <>
            <button className="back-btn" onClick={() => setView('home')}>← All Kids</button>
            <div className="kid-hero">
              <span className="hero-emoji">{kid.emoji}</span>
              <div className="hero-name" style={{ color: kid.accent }}>{kid.name}</div>
              <div className="balance-pill">
                <span className="bal-coin">🪙</span>
                <div>
                  <div className="bal-num">{bal}</div>
                  <div className="bal-lbl">Buie Bucks</div>
                </div>
              </div>
            </div>

            <div className="tabs">
              {[['earn','✅ Earn'],['spend','🎁 Spend'],['history','📋 History']].map(([id, label]) => (
                <button key={id} className={`tab ${tab === id ? 'on' : ''}`} onClick={() => setTab(id)}>{label}</button>
              ))}
            </div>

            {tab === 'earn' && (
              <>
                <div className="section-lbl">Tap to award Buie Bucks</div>
                <div className="act-list">
                  {EARN.map(a => (
                    <button key={a.id} className="act-btn" onClick={() => earn(kid.id, a)}>
                      <span className="act-ico">{a.emoji}</span>
                      <span className="act-lbl">{a.label}</span>
                      <span className="act-amt earn-col">+{a.amount}</span>
                    </button>
                  ))}
                </div>
              </>
            )}

            {tab === 'spend' && (
              <>
                <div className="section-lbl">Tap to redeem · Balance: {bal} 🪙</div>
                <div className="act-list">
                  {SPEND.map(s => {
                    const ok = bal >= s.cost;
                    return (
                      <button
                        key={s.id}
                        className={`act-btn ${!ok ? 'locked' : ''}`}
                        onClick={() => ok && setConfirmSpend({ kidId: kid.id, opt: s })}
                      >
                        <span className="act-ico">{s.emoji}</span>
                        <span className="act-lbl">{s.label}</span>
                        <span className="act-amt spend-col">{s.cost}</span>
                      </button>
                    );
                  })}
                </div>
              </>
            )}

            {tab === 'history' && (
              <div className="hist-list">
                {kidTx.length === 0
                  ? <div className="empty">No transactions yet!<br />Start earning 🪙</div>
                  : kidTx.map(t => (
                    <div key={t.ts + t.label} className="hist-item">
                      <span style={{ fontSize: 22 }}>{t.emoji}</span>
                      <div>
                        <div className="hist-lbl">{t.label}</div>
                        <div className="hist-date">{fmt(t.ts)}</div>
                      </div>
                      <span className="hist-amt" style={{ color: t.type === 'earn' ? '#4ADE80' : '#F87171' }}>
                        {t.type === 'earn' ? '+' : '−'}{t.amount}
                      </span>
                    </div>
                  ))
                }
              </div>
            )}
          </>
        )}
      </div>
    </>
  );
}
