'use client';
import { useState, type FormEvent } from 'react';
import Field from './Field';
import type { Asset, AssetType } from '../lib/data';
import { LIMITS, check, squish } from '../lib/limits';

interface Props { assets: Asset[]; onSave: (next: Asset[], message: string) => void; onDelete: (tag: string) => void }
export default function VaultView({ assets, onSave, onDelete }: Props) {
  const [form, setForm] = useState<Asset>({ type: 'character', tag: '', desc: '' }), [editing, setEditing] = useState<string | null>(null);
  const [tried, setTried] = useState(false), [tagError, setTagError] = useState(''), [round, setRound] = useState(0);
  const focus = (id: string) => document.getElementById(id)?.focus();
  const submit = (e: FormEvent) => {
    e.preventDefault(); setTried(true);
    if (check('assetTag', form.tag)) return focus('assetTag');
    if (check('assetDesc', form.desc)) return focus('assetDesc');
    const a: Asset = { type: form.type, tag: squish(form.tag), desc: squish(form.desc) };
    if (a.tag !== editing && assets.some((x) => x.tag === a.tag)) { setTagError(`@${a.tag} already exists. Edit it below or pick another tag`); return focus('assetTag'); }
    if (!editing && assets.length >= LIMITS.assetsMax) { setTagError(`The vault holds up to ${LIMITS.assetsMax} items`); return focus('assetTag'); }
    onSave(editing ? assets.map((x) => (x.tag === editing ? a : x)) : [...assets, a], `Saved. Write @${a.tag} in any shot.`);
    setForm({ type: form.type, tag: '', desc: '' }); setEditing(null); setTried(false); setRound(round + 1);
  };
  return (
    <main className="page"><h1>Vault</h1>
      <p>Save characters, places and props once, then write <code>@tag</code> in any shot. Seedance, Kling and Higgsfield prompts keep the tag; the others get the full description.</p>
      <form className="asset-form" noValidate onSubmit={submit} key={round}>
        <div className="field"><label htmlFor="assetType">Type</label><select id="assetType" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value as AssetType })}><option value="character">Character</option><option value="location">Location</option><option value="prop">Prop</option></select></div>
        <Field id="assetTag" rule="assetTag" label="Tag" single placeholder="mira" value={form.tag} show={tried} extraError={tagError} onValue={(tag) => { setForm({ ...form, tag }); setTagError(''); }} />
        <Field id="assetDesc" rule="assetDesc" label="Description" placeholder="a tall woman in her 30s with cropped black hair and a red wool coat" value={form.desc} show={tried} onValue={(desc) => setForm({ ...form, desc })} />
        <button className="primary">{editing ? `Update @${editing}` : 'Save to vault'}</button>
      </form>
      <ul className="assets">
        {assets.map((a) => <li key={a.tag}><code>@{a.tag}</code><small>{a.type}</small><p>{a.desc}</p><button className="quiet" onClick={() => { setForm(a); setEditing(a.tag); setTagError(''); focus('assetDesc'); }}>Edit</button><button className="quiet" onClick={() => { if (editing === a.tag) setEditing(null); onDelete(a.tag); }}>Delete</button></li>)}
        {!assets.length && <li><p>Nothing saved yet. Add your lead character first.</p></li>}
      </ul>
    </main>
  );
}
