"use client";

import { useCallback, useRef, useState } from "react";

const NAGGING = [
  "No! Wrong button. Try again :)",
  "Are you sure? :(",
  "Really? Think about it...",
  "The Yes button is right there!",
  "My heart is breaking...",
  "Come onnn, just say yes!",
  "Okay this is getting sad...",
  "I'll keep asking forever!",
  "You can't say no to this face 🥺",
  "The button is scared of you now!",
  "It's literally impossible to say no!"
];

const NO_LABELS = [
  "No",
  "No 🙅‍♀️",
  "Are you sure?",
  "Really?",
  "Think again!",
  "Last chance!",
  "You can't click me!",
  "Nope",
  "Nice try!",
  "You can't catch me!"
];

const EMOJIS = ["❤️", "💖", "💘", "💝", "💕", "💗", "🌹", "🎉", "💞", "✨", "🥰", "💐"];

export default function Home() {
  const [accepted, setAccepted] = useState(false);
  const [attempts, setAttempts] = useState(0);
  const [noOffset, setNoOffset] = useState<{ x: number; y: number } | null>(null);
  const [bursts, setBursts] = useState<
    { id: number; x: number; y: number; emoji: string; delay: number; duration: number }[]
  >([]);
  const burstId = useRef(0);
  const noRef = useRef<HTMLButtonElement>(null);
  const areaRef = useRef<HTMLDivElement>(null);

  const dodgeAway = useCallback((px: number, py: number) => {
    const el = noRef.current;
    const area = areaRef.current;
    if (!el || !area) return;
    const rect = el.getBoundingClientRect();
    const areaRect = area.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const dist = Math.hypot(px - cx, py - cy);
    if (dist < 140) {
      const dx = px - cx;
      const dy = py - cy;
      const len = Math.max(Math.hypot(dx, dy), 1);
      const targetLeft = Math.min(
        Math.max(areaRect.left, cx - (dx / len) * 90),
        areaRect.right - rect.width
      );
      const targetTop = Math.min(
        Math.max(areaRect.top, cy - (dy / len) * 60),
        areaRect.bottom - rect.height
      );
      setNoOffset({ x: targetLeft - rect.left, y: targetTop - rect.top });
      setAttempts((a) => Math.min(a + 1, NAGGING.length));
    }
  }, []);

  const sayYes = useCallback(() => {
    const pieces = Array.from({ length: 60 }, () => ({
      id: burstId.current++,
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight * 0.7,
      emoji: EMOJIS[Math.floor(Math.random() * EMOJIS.length)],
      delay: Math.random() * 0.5,
      duration: 1.8 + Math.random() * 1.4
    }));
    setBursts(pieces);
    setTimeout(() => setAccepted(true), 700);
  }, []);

  const noScale = Math.max(0.6, 1 - attempts * 0.03);
  const noStyle: React.CSSProperties = noOffset
    ? {
        transform: `translate(${noOffset.x}px, ${noOffset.y}px) scale(${noScale})`,
        position: "relative",
        zIndex: 2
      }
    : { transform: `scale(${noScale})`, position: "relative", zIndex: 2 };

  return (
    <main
      onPointerMove={(e) => dodgeAway(e.clientX, e.clientY)}
      onTouchMove={(e) => {
        const t = e.touches[0];
        if (t) dodgeAway(t.clientX, t.clientY);
      }}
    >
      <div className="float-hearts">
        {Array.from({ length: 14 }, (_, i) => (
          <span
            key={i}
            className="heart"
            style={{
              left: `${(i * 73) % 100}%`,
              fontSize: `${18 + ((i * 13) % 26)}px`,
              animationDuration: `${9 + ((i * 7) % 9)}s`,
              animationDelay: `${-((i * 5) % 12)}s`
            }}
          >
            {EMOJIS[i % EMOJIS.length]}
          </span>
        ))}
      </div>

      {accepted ? (
        <div className="final">
          <div className="big-heart">💖</div>
          <h1>YAYYY! You said yes!!</h1>
          <p>I knew you couldn&apos;t resist. It&apos;s a date! 🥳</p>
          <p>Picking you up on Saturday at 1. Wear something cute!</p>
        </div>
      ) : (
        <div className="card">
          <div className="big-heart">❤️</div>
          <h1>Will you go on a date with me?</h1>
          <p className="sub">No pressure... but yes is the only right answer</p>
          <div className="buttons" ref={areaRef}>
            <button
              className="btn btn-yes"
              style={{ transform: `scale(${1 + attempts * 0.04})` }}
              onClick={sayYes}
            >
              Yes!
            </button>
            <button
              ref={noRef}
              className="btn btn-no"
              style={noStyle}
              onPointerDown={(e) => dodgeAway(e.clientX, e.clientY)}
              onTouchStart={(e) => {
                e.preventDefault();
                const t = e.touches[0];
                if (t) dodgeAway(t.clientX, t.clientY);
              }}
              onClick={(e) => dodgeAway(e.clientX, e.clientY)}
            >
              {NO_LABELS[Math.min(attempts, NO_LABELS.length - 1)]}
            </button>
          </div>
          <p className="question">
            {attempts === 0
              ? "I have flowers and snacks ready 🌹"
              : NAGGING[Math.min(attempts - 1, NAGGING.length - 1)]}
          </p>
        </div>
      )}

      <div className="celebration">
        {bursts.map((b) => (
          <span
            key={b.id}
            style={{
              left: b.x,
              top: b.y,
              animationDelay: `${b.delay}s`,
              animationDuration: `${b.duration}s`
            }}
          >
            {b.emoji}
          </span>
        ))}
      </div>
    </main>
  );
}