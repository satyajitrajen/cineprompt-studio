'use client';
import { useState } from 'react';
import Field from './Field';
import type { Pace } from '../lib/engine';
import { check } from '../lib/limits';

/** onSplit returns an error to show under the field, or null when shots were made. */
export default function ScriptView({ onSplit }: { onSplit: (text: string, pace: Pace) => string | null }) {
  const [text, setText] = useState(''), [pace, setPace] = useState<Pace>('dynamic'), [tried, setTried] = useState(false), [error, setError] = useState('');
  const go = () => {
    setTried(true); const bad = check('script', text) ? ' ' : onSplit(text, pace);
    if (bad) { if (bad !== ' ') setError(bad); document.getElementById('script')?.focus(); }
  };
  return (
    <main className="page"><h1>Script to shots</h1>
      <p>Paste a scene. Each sentence becomes one shot, dialogue is kept, and short scenes get B-roll so you end up with 6 to 12 shots. The current shot&apos;s look carries through. This replaces the shots you have now; you can undo it.</p>
      <Field id="script" rule="script" label="Scene" rows={14} value={text} show={tried} extraError={error} onValue={(v) => { setText(v); setError(''); }} placeholder={'INT. KITCHEN - NIGHT\nMira opens the drawer. She finds a brass key.\n\nMIRA\nIt was here all along.'} />
      <div className="row"><label htmlFor="pace">Pace</label><select id="pace" value={pace} onChange={(e) => setPace(e.target.value === 'emotional' ? 'emotional' : 'dynamic')}><option value="dynamic">Dynamic: 4s clips, trim to about 3s each</option><option value="emotional">Emotional: 8s unbroken holds</option></select><button className="primary" onClick={go}>Make shots</button></div>
    </main>
  );
}
