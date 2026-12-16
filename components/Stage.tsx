'use client';
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import type { Shot } from '../lib/data';
import { nearestPreset, ratio } from '../lib/engine';
import { simulate } from '../lib/simulate';

interface Props { shot: Shot; onAttach: (f: File) => void; onRemove: () => void }
export default function Stage({ shot, onAttach, onRemove }: Props) {
  const [sim, setSim] = useState(false), [thirds, setThirds] = useState(false);
  const canvas = useRef<HTMLCanvasElement>(null), file = useRef<HTMLInputElement>(null);
  const near = nearestPreset(shot);
  useEffect(() => { if (sim && canvas.current) simulate(canvas.current, shot); }, [sim, shot]);
  const caption = sim ? 'A drawn approximation of bokeh shape, flare, bloom and grain.'
    : shot.image ? `Your still, framed at ${shot.aspect}.`
    : `Closest reference: ${near.preset.name}, ${near.same} of ${near.total} settings match.`;
  return (
    <section className="stage" aria-label="Reference still">
      <div className="finder">
        <div className={`frame${thirds ? ' thirds' : ''}`} style={{ '--ar': ratio(shot) } as CSSProperties}>
          {sim ? <canvas ref={canvas} role="img" aria-label="Simulated bokeh, flare and grain for this setup" />
            : <img src={shot.image ?? near.preset.img} alt={shot.image ? 'Your still for this shot' : `Reference still: ${near.preset.name}`} />}
        </div>
      </div>
      <div className="stage-bar">
        <p>{caption}</p>
        <div className="seg" role="group" aria-label="Preview type"><button aria-pressed={!sim} onClick={() => setSim(false)}>Still</button><button aria-pressed={sim} onClick={() => setSim(true)}>Lens simulator</button></div>
        <button className="quiet" aria-pressed={thirds} onClick={() => setThirds(!thirds)}>Thirds grid</button>
      </div>
      <div className="stage-bar">
        <button className="quiet" onClick={() => file.current?.click()}>Attach a still</button>
        {shot.image && <button className="quiet" onClick={onRemove}>Remove still</button>}
        <input ref={file} type="file" hidden accept="image/png,image/jpeg,image/webp" onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ''; if (f) onAttach(f); }} />
      </div>
    </section>
  );
}
