'use client';
import { useState } from 'react';
import { models, type ModelId, type Shot } from '../lib/data';
import { compile, compileAll, conflicts, fixAll, type Project } from '../lib/engine';
import { count } from '../lib/limits';

interface Props { project: Project; shot: Shot; onModel: (m: ModelId) => void; onShot: (s: Shot) => void; onCopy: (text: string, all: boolean) => void }
export default function Output({ project, shot, onModel, onShot, onCopy }: Props) {
  const [all, setAll] = useState(false);
  const issues = conflicts(shot, project.assets), fixable = issues.filter((c) => c.fixes.length).length;
  const text = all ? compileAll(project.model, project) : compile(project.model, shot, project.assets);
  return (
    <aside className="out" aria-label="Prompt">
      <div id="conflicts" aria-live="polite">{issues.length > 0 && <>
        {issues.map((c) => <div key={c.id} className={`conflict ${c.level}`}><b>{c.title}</b><p>{c.why}</p>{c.fixes.length > 0 && <div>{c.fixes.map((f) => <button key={f.label} onClick={() => onShot({ ...shot, ...f.set })}>{f.label}</button>)}</div>}</div>)}
        {fixable > 1 && <button onClick={() => onShot(fixAll(shot))}>Fix all {fixable}</button>}</>}</div>
      <h2>Prompt</h2>
      <div className="models" role="group" aria-label="Video model">{models.map((m) => <button key={m.id} aria-pressed={m.id === project.model} onClick={() => onModel(m.id)}>{m.name}</button>)}</div>
      <p className="help">{models.find((m) => m.id === project.model)!.note}.</p>
      <pre id="prompt" tabIndex={0}>{text}</pre>
      <div className="out-actions"><button className="primary" onClick={() => onCopy(text, all)}>{all ? 'Copy sequence' : 'Copy prompt'}</button>
        <label className="check"><input type="checkbox" checked={all} onChange={(e) => setAll(e.target.checked)} /> Whole sequence</label><span id="len">{count(text).toLocaleString('en')} chars</span></div>
    </aside>
  );
}
