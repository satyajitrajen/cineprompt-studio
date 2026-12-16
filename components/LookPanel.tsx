'use client';
import { useEffect, useRef, useState } from 'react';
import { aspects, fps, optionImage, options, type LookKey, type Option, type Shot } from '../lib/data';
import { getOption } from '../lib/engine';
import { LIMITS, squish } from '../lib/limits';

export const PICKS: readonly [LookKey, string][] = [['size', 'Shot size'], ['angle', 'Angle'], ['move', 'Movement'], ['move2', 'Second move'], ['camera', 'Camera'], ['lens', 'Lens'], ['focus', 'Focus'], ['filter', 'Filter'], ['light', 'Light'], ['stock', 'Film stock']];

/** The option's reference picture. Movement pictures also act out the move on hover or focus. */
function Picture({ kind, id }: { kind: LookKey; id: string }) {
  const src = optionImage(kind, id), moving = kind === 'move' || kind === 'move2';
  return <span className={`pic${moving ? ` mv mv-${id}` : ''}`}>{src ? <img src={src} alt="" loading="lazy" /> : <span className="nopic">No second move</span>}</span>;
}

function Picker({ kind, current, onPick, onClose }: { kind: LookKey; current: string; onPick: (id: string) => void; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null), [q, setQ] = useState('');
  useEffect(() => { const d = ref.current; if (d && !d.open) d.showModal(); d?.querySelector<HTMLElement>('[aria-pressed=true]')?.focus(); }, []);
  const needle = squish(q).toLowerCase(), all: readonly Option[] = options[kind];
  const hits = all.filter((o) => `${o.name} ${o.look} ${o.films} ${o.use}`.toLowerCase().includes(needle));
  return (
    <dialog ref={ref} aria-labelledby="picker-title" onClose={onClose} onClick={(e) => { if (e.target === ref.current) ref.current.close(); }}>
      <div className="picker-head"><h2 id="picker-title">{PICKS.find(([k]) => k === kind)![1]}</h2>
        <input type="search" aria-label="Search options" placeholder="Search name, film or mood" maxLength={LIMITS.searchMax} value={q} onChange={(e) => setQ(e.target.value)} />
        <button className="quiet" onClick={() => ref.current?.close()}>Close</button></div>
      <div id="picker-list">
        {hits.map((o) => <button key={o.id} className="opt" aria-pressed={o.id === current} onClick={() => { onPick(o.id); ref.current?.close(); }}>
          <Picture kind={kind} id={o.id} /><b>{o.name}</b><span>{o.look}</span><small>Good for: {o.use}</small>{o.films && <small>Seen in: {o.films}</small>}</button>)}
        {!hits.length && <p style={{ padding: 20 }}>No match. Try a film title or a mood.</p>}
      </div>
    </dialog>
  );
}

export default function LookPanel({ shot, onSet }: { shot: Shot; onSet: (patch: Partial<Shot>) => void }) {
  const [open, setOpen] = useState<LookKey | null>(null);
  const pick = <T extends string | number>(label: string, value: T, all: readonly T[], show: (v: T) => string, set: (v: T) => void) => (
    <label>{label}<select value={value} onChange={(e) => { const v = all.find((x) => String(x) === e.target.value); if (v !== undefined) set(v); }}>{all.map((v) => <option key={v} value={v}>{show(v)}</option>)}</select></label>
  );
  return (
    <section aria-labelledby="h-look"><h2 id="h-look">Camera and light</h2><p className="help">Click a picture to compare the options. The scene stays the same, so you see only what the choice changes.</p>
      <div className="look">{PICKS.map(([k, label]) => { const o = getOption(k, shot[k]); return <button key={k} className="pick" onClick={() => setOpen(k)}><Picture kind={k} id={o.id} /><span className="k">{label}</span><span className="v">{o.name}</span><span className="n">{o.look}</span></button>; })}</div>
      <div className="format">
        {pick('Aspect ratio', shot.aspect, aspects, (v) => v, (aspect) => onSet({ aspect }))}
        {pick('Frame rate', shot.fps, fps, (v) => `${v} fps`, (v) => onSet({ fps: v }))}
        {pick('Length', shot.duration, [4, 5, 6, 7, 8], (v) => `${v} seconds`, (duration) => onSet({ duration }))}
      </div>
      {open && <Picker kind={open} current={shot[open]} onPick={(id) => onSet({ [open]: id })} onClose={() => setOpen(null)} />}
    </section>
  );
}
