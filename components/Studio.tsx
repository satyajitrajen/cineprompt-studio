'use client';
import { useEffect, useRef, useState } from 'react';
import Field from './Field';
import LookPanel, { PICKS } from './LookPanel';
import Output from './Output';
import ScriptView from './ScriptView';
import Stage from './Stage';
import VaultView from './VaultView';
import { presets, type Preset, type Shot, type TextKey } from '../lib/data';
import { TEXT_KEYS, cleanProject, csv, getOption, nearestPreset, newId, newShot, ratio, splitScript, type Pace, type Project } from '../lib/engine';
import { LIMITS, check, squish } from '../lib/limits';
import { copyText, download, readStill } from '../lib/browser';
import { load, save } from '../lib/store';

const FIELDS: readonly { key: TextKey; label: string; full?: boolean }[] = [
  { key: 'subject', label: 'Subject and wardrobe' }, { key: 'prop', label: 'Prop (optional)' }, { key: 'action', label: 'One physical action', full: true }, { key: 'environment', label: 'Place and background', full: true },
  { key: 'ambient', label: 'Ambient sound (optional)' }, { key: 'sfx', label: 'Sound effects (optional)' }, { key: 'dialogue', label: 'Dialogue (optional)', full: true }, { key: 'negative', label: 'Avoid in the result', full: true },
];
type View = 'shot' | 'script' | 'vault';
const badField = (s: Shot) => TEXT_KEYS.find((k) => check(k, s[k]));
const stillOf = (s: Shot) => s.image ?? nearestPreset(s).preset.img;

export default function Studio() {
  const [project, setProject] = useState<Project | null>(null), [view, setView] = useState<View>('shot');
  const [toast, setToast] = useState<{ text: string; undo?: () => void } | null>(null);
  const [showErrors, setShowErrors] = useState<string | null>(null), [focusId, setFocusId] = useState<string | null>(null);
  const importer = useRef<HTMLInputElement>(null), latest = useRef<Project | null>(null);

  useEffect(() => {
    load().catch(() => null).then((raw) => setProject(cleanProject(raw)));
  }, []);
  useEffect(() => {
    latest.current = project; if (!project) return;
    const t = setTimeout(() => { save(project).catch(() => setToast({ text: 'This browser could not save. Export the project to keep your changes.' })); }, 300);
    return () => clearTimeout(t);
  }, [project]);
  useEffect(() => {
    const flush = () => { if (document.visibilityState === 'hidden' && latest.current) save(latest.current).catch(() => {}); };
    document.addEventListener('visibilitychange', flush); return () => document.removeEventListener('visibilitychange', flush);
  }, []);
  useEffect(() => { if (!toast) return; const t = setTimeout(() => setToast(null), toast.undo ? 8000 : 4500); return () => clearTimeout(t); }, [toast]);
  useEffect(() => { if (focusId) { document.getElementById(focusId)?.focus(); setFocusId(null); } }, [focusId]);

  if (!project) return <p className="loading">Opening your project…</p>;
  const { shots, active, assets } = project, shot = shots[active]!;
  const say = (text: string) => setToast({ text });
  const patch = (p: Partial<Project>) => setProject((cur) => cur && { ...cur, ...p });
  const undoable = (text: string, p: Partial<Project>) => { const before = project; patch(p); setToast({ text, undo: () => setProject(before) }); };
  const patchShot = (id: string, p: Partial<Shot>) => setProject((cur) => cur && { ...cur, shots: cur.shots.map((s) => (s.id === id ? { ...s, ...p } : s)) });
  const go = (v: View) => { setView(v); scrollTo(0, 0); };

  const valid = (list: Shot[]) => {
    const bad = list.find(badField); if (!bad) return true;
    setView('shot'); patch({ active: shots.findIndex((s) => s.id === bad.id) }); setShowErrors(bad.id); setFocusId(badField(bad)!); say('Fix the marked scene fields first'); return false;
  };
  const addShot = (s: Shot) => {
    if (shots.length >= LIMITS.shotsMax) return say(`A project holds up to ${LIMITS.shotsMax} shots`);
    patch({ shots: shots.toSpliced(active + 1, 0, { ...s, id: newId() }), active: active + 1 }); setShowErrors(null);
  };
  const swap = (by: 1 | -1) => { const next = [...shots], to = active + by; next[active] = shots[to]!; next[to] = shot; patch({ shots: next, active: to }); };
  const remove = () => { const next = shots.filter((s) => s !== shot); if (!next.length) next.push(newShot()); undoable('Shot deleted', { shots: next, active: Math.min(active, next.length - 1) }); };
  const applyPreset = (p: Preset) => {
    // Swap in the preset's example scene only while the shot still holds an untouched example.
    const example = presets.some((x) => x.scene.subject === shot.subject && x.scene.action === shot.action && x.scene.environment === shot.environment);
    undoable(`${p.name} applied`, { shots: shots.map((s) => (s === shot ? { ...s, ...p.look, ...(example ? p.scene : {}) } : s)) });
  };

  const split = (text: string, pace: Pace) => {
    const r = splitScript(text, shot, pace, assets); if (!r.shots.length) return 'No action lines found. Describe what happens, one sentence per beat.';
    undoable(`${r.shots.length} shots made${r.added ? `, ${r.added} of them B-roll` : ''}${r.dropped ? `. ${r.dropped} later beats did not fit; split the scene to include them` : ''}`, { shots: r.shots, active: 0 }); go('shot'); return null;
  };
  const exportAs = (kind: string) => {
    if (!kind || !valid(shots)) return; const file = (project.name.replace(/[^\p{L}\p{M}\p{N}]+/gu, '-').replace(/^-|-$/g, '') || 'project').toLowerCase();
    if (kind === 'json') download(`${file}.json`, 'application/json', JSON.stringify(project, null, 2));
    if (kind === 'csv') download(`${file}.csv`, 'text/csv', String.fromCharCode(0xfeff) + csv(project));
    if (kind === 'print') setTimeout(() => print(), 100);
  };
  const importFile = async (f: File) => {
    if (f.size > LIMITS.importBytes) return say('That file is over 60 MB');
    try { const raw: unknown = JSON.parse(await f.text()); if (!raw || typeof raw !== 'object' || !('shots' in raw) || !Array.isArray(raw.shots)) throw new Error(); undoable('Project imported', cleanProject(raw)); go('shot'); } catch { say('That is not a CinePrompt project file'); }
  };

  return <>
    <header className="top">
      <div className="brand">CinePrompt Studio</div>
      <ProjectName key={project.name} name={project.name} onName={(name) => patch({ name })} />
      <nav aria-label="Workspace">{([['shot', 'Shot builder'], ['script', 'Script to shots'], ['vault', 'Vault']] as const).map(([v, label]) => <button key={v} aria-current={view === v ? 'page' : undefined} onClick={() => go(v)}>{label}</button>)}</nav>
      <div className="top-actions"><button className="quiet" onClick={() => importer.current?.click()}>Import</button>
        <select aria-label="Export project" value="" onChange={(e) => exportAs(e.target.value)}><option value="">Export…</option><option value="json">Project (.json)</option><option value="csv">All prompts (.csv)</option><option value="print">Shot list (print / PDF)</option></select>
        <input ref={importer} type="file" hidden accept="application/json,.json" onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ''; if (f) void importFile(f); }} /></div>
    </header>

    {view === 'script' && <ScriptView onSplit={split} />}
    {view === 'vault' && <VaultView assets={assets} onSave={(next, text) => { patch({ assets: next }); say(text); }} onDelete={(tag) => undoable(`@${tag} deleted`, { assets: assets.filter((a) => a.tag !== tag) })} />}
    {view === 'shot' && <main className="studio">
      <aside className="strip" aria-label="Shots">
        <div className="strip-head"><h2>Shots</h2><span>{shots.reduce((n, s) => n + s.duration, 0)}s total</span></div>
        <ol id="shots">{shots.map((s, i) => <li key={s.id} className="shot" aria-current={i === active}>
          <button className="shot-open" aria-label={`Open shot ${i + 1}`} onClick={() => { patch({ active: i }); setShowErrors(null); }}><span className="thumb" style={{ aspectRatio: ratio(s), backgroundImage: `url("${stillOf(s)}")` }} /><span className="t">{i + 1}. {s.action || 'No action yet'}</span></button>
          {i === active && <div className="shot-tools"><button aria-label="Move shot earlier" disabled={i === 0} onClick={() => swap(-1)}>↑</button><button aria-label="Move shot later" disabled={i === shots.length - 1} onClick={() => swap(1)}>↓</button><button onClick={() => addShot(shot)}>Copy</button><button onClick={remove}>Delete</button></div>}
        </li>)}</ol>
        <button className="wide" onClick={() => { addShot({ ...shot, action: '', dialogue: '', sfx: '', image: null }); setFocusId('action'); }}>Add shot</button>
      </aside>
      <div className="work">
        <Stage shot={shot} onRemove={() => undoable('Still removed', { shots: shots.map((s) => (s === shot ? { ...s, image: null } : s)) })}
          onAttach={(f) => { const { id } = shot; readStill(f).then((image) => patchShot(id, { image }), (e: Error) => say(e.message)); }} />
        <section aria-labelledby="h-presets"><h2 id="h-presets">Director looks</h2><div className="presets">{presets.map((p) => <button key={p.id} className="preset" onClick={() => applyPreset(p)} aria-pressed={(Object.keys(p.look) as (keyof Preset['look'])[]).every((k) => p.look[k] === shot[k])}><i style={{ backgroundImage: `url("${p.img}")` }} /><b>{p.name}</b><small>{p.blurb}</small></button>)}</div></section>
        <LookPanel shot={shot} onSet={(p) => patchShot(shot.id, p)} />
        <section aria-labelledby="h-scene"><h2 id="h-scene">Scene</h2><p className="help">Type <code>@tag</code> to use a character, place or prop from your vault.</p>
          <div className="fields" key={shot.id}>{FIELDS.map((f) => <Field key={f.key} id={f.key} rule={f.key} label={f.label} full={f.full} rows={f.key === 'negative' ? 3 : 2} value={shot[f.key]} show={showErrors === shot.id} onValue={(v) => patchShot(shot.id, { [f.key]: v })} />)}</div></section>
      </div>
      <Output project={project} shot={shot} onModel={(model) => patch({ model })} onShot={(s) => patchShot(s.id, s)} onCopy={async (text, all) => { if (valid(all ? shots : [shot])) say((await copyText(text)) ? 'Prompt copied' : 'Copy was blocked. Select the prompt text and copy it.'); }} />
    </main>}

    {toast && <div id="toast" role="status">{toast.text}{toast.undo && <button onClick={() => { toast.undo!(); setToast(null); }}>Undo</button>}</div>}
    <PrintList project={project} />
  </>;
}

function ProjectName({ name, onName }: { name: string; onName: (n: string) => void }) {
  const [text, setText] = useState(name), error = check('project', text);
  return <div className="project"><input aria-label="Project name" maxLength={LIMITS.projectMax + 20} value={text} aria-invalid={!!error} aria-describedby="project-err" onChange={(e) => setText(e.target.value)} onBlur={() => { if (!error) onName(squish(text)); }} onKeyDown={(e) => { if (e.key === 'Enter') e.currentTarget.blur(); }} /><span className="err" id="project-err" role="alert">{error}</span></div>;
}

function PrintList({ project }: { project: Project }) {
  return <div id="print"><h1>{project.name}</h1>{project.shots.map((s, i) => <article key={s.id}><img src={stillOf(s)} alt="" style={{ aspectRatio: ratio(s) }} /><div>
    <b>Shot {i + 1}, {s.duration}s, {s.aspect}, {s.fps} fps</b><p>{s.subject}: {s.action}</p><p>{s.environment}</p>
    <p>{PICKS.filter(([k]) => s[k] !== 'none').map(([k, label]) => `${label}: ${getOption(k, s[k]).name}`).join('. ')}</p>{s.dialogue && <p>Dialogue: {s.dialogue}</p>}{!s.image && <p>Image is a look reference, not this scene.</p>}</div></article>)}</div>;
}
