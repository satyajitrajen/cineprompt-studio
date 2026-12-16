/** Prompt compiler, conflict rules and script splitter. No browser code. */
import { NEGATIVE, aspects, fps, models, options, presets, type Asset, type Look, type LookKey, type ModelId, type Option, type Preset, type Shot, type TextKey } from './data';
import { LIMITS, RULES, check, clip, hasHidden, squish, tidy } from './limits';

export const LOOK_KEYS = Object.keys(options) as LookKey[];
export const TEXT_KEYS: TextKey[] = ['subject', 'prop', 'action', 'environment', 'ambient', 'sfx', 'dialogue', 'negative'];
export interface Project { name: string; shots: Shot[]; assets: Asset[]; active: number; model: ModelId }

const list = (k: LookKey): readonly Option[] => options[k];
export const getOption = (k: LookKey, id: string): Option => list(k).find((x) => x.id === id) ?? list(k)[0]!;
export const isOption = (k: LookKey, id: unknown) => list(k).some((x) => x.id === id);
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const bare = (s: string) => s.replace(/[.\s]+$/, '');
const stop = (s: string) => s.replace(/[\s.,;]+$/, '') + (/[!?]["”]?$/.test(s) ? '' : '.');
const join = (a: (string | false | null | undefined)[], sep = ', ') => a.filter(Boolean).join(sep);
export const newId = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36);

export const newShot = (preset: Preset = presets[0]!): Shot => ({ id: newId(), ...preset.look, ...preset.scene, negative: NEGATIVE, image: null });

const record = (v: unknown): Record<string, unknown> => (v && typeof v === 'object' ? (v as Record<string, unknown>) : {});
/** Accepts saved or imported data and always returns a valid shot. */
export function cleanShot(raw: unknown): Shot {
  const r = record(raw), s = newShot(), look = s as unknown as Record<string, unknown>;
  if (typeof r.id === 'string' && /^[a-z0-9]{6,40}$/.test(r.id)) s.id = r.id;
  for (const k of LOOK_KEYS) if (isOption(k, r[k])) look[k] = r[k];
  for (const k of TEXT_KEYS) { const v = r[k]; s[k] = typeof v === 'string' && !hasHidden(squish(v)) ? clip(squish(v), RULES[k].max) : k === 'negative' ? NEGATIVE : ''; }
  s.aspect = aspects.find((a) => a === r.aspect) ?? s.aspect;
  s.fps = fps.find((f) => f === r.fps) ?? s.fps;
  if (validDuration(r.duration)) s.duration = r.duration;
  s.image = typeof r.image === 'string' && /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(r.image) ? r.image : null;
  return s;
}
const validDuration = (v: unknown): v is number => Number.isInteger(v) && (v as number) >= LIMITS.durationMin && (v as number) <= LIMITS.durationMax;
const validAsset = (v: unknown): v is Asset => {
  const a = record(v);
  return (a.type === 'character' || a.type === 'location' || a.type === 'prop') && typeof a.tag === 'string' && typeof a.desc === 'string' && !check('assetTag', a.tag) && !check('assetDesc', a.desc);
};
export function cleanAssets(raw: unknown): Asset[] {
  const seen = new Set<string>();
  return (Array.isArray(raw) ? raw : []).filter(validAsset).map((a) => ({ type: a.type, tag: squish(a.tag), desc: squish(a.desc) }))
    .filter((a) => !seen.has(a.tag) && seen.add(a.tag)).slice(0, LIMITS.assetsMax);
}
export function cleanProject(raw: unknown): Project {
  const r = record(raw), ids = new Set<string>();
  const shots = (Array.isArray(r.shots) ? r.shots : []).slice(0, LIMITS.shotsMax).map(cleanShot);
  if (!shots.length) shots.push(newShot());
  for (const s of shots) { if (ids.has(s.id)) s.id = newId(); ids.add(s.id); }
  return {
    name: typeof r.name === 'string' && !check('project', r.name) ? squish(r.name) : 'Untitled project', shots, assets: cleanAssets(r.assets),
    active: Number.isInteger(r.active) && (r.active as number) >= 0 && (r.active as number) < shots.length ? (r.active as number) : 0,
    model: models.find((m) => m.id === r.model)?.id ?? 'veo',
  };
}

export const tagsIn = (s: Shot) => [...new Set(TEXT_KEYS.flatMap((k) => s[k].match(/@[a-z][a-z0-9_]*/g) ?? []))].map((t) => t.slice(1));
/** keep=true leaves "@tag (description)" on first use; keep=false swaps the tag for its description. */
function expander(assets: Asset[], keep: boolean) {
  const used = new Set<string>(), again = { character: 'person', location: 'place', prop: 'object' };
  return (text: string) => squish(text).replace(/@([a-z][a-z0-9_]*)/g, (m, t: string) => {
    const a = assets.find((x) => x.tag === t); if (!a) return m;
    if (used.has(t)) return keep ? m : 'the same ' + again[a.type];
    used.add(t); return keep ? `${m} (${a.desc})` : a.desc;
  });
}

export interface Fix { label: string; set: Partial<Look> }
export interface Conflict { id: string; level: 'conflict' | 'note'; title: string; why: string; fixes: Fix[] }
export function conflicts(s: Shot, assets: Asset[] = []): Conflict[] {
  const out: Conflict[] = [], add = (id: string, level: Conflict['level'], title: string, why: string, ...fixes: Fix[]) => out.push({ id, level, title, why, fixes });
  const cam = getOption('camera', s.camera), lens = getOption('lens', s.lens), tape = s.camera === 'minidv-2000s';
  if (cam.analog && s.stock === 'clean-digital') add('analog-grain', 'conflict', 'Film or tape camera with a zero-grain grade', `${cam.name} always carries its own texture.`, { label: `Use ${getOption('stock', cam.analog).name}`, set: { stock: cam.analog } });
  if (s.light === 'high-key' && s.stock === 'bleach-bypass') add('highkey-bleach', 'conflict', 'High-key light with bleach bypass', 'Soft pastel light and crushed metallic blacks cancel out.', { label: cam.analog ? `Use ${getOption('stock', cam.analog).name}` : 'Use the clean digital grade', set: { stock: cam.analog ?? 'clean-digital' } });
  if (tape && lens.kind === 'prime') add('minidv-prime', 'conflict', 'Camcorder with a cinema lens', 'A MiniDV camcorder has a fixed built-in zoom.', { label: 'Use the built-in zoom', set: { lens: 'camcorder-zoom' } });
  // On a camcorder the streak filter must go: swapping in an anamorphic lens would trip the rule above again.
  if (s.filter === 'streak' && !lens.anamorphic && s.camera !== 'anamorphic-2x') add('streak-spherical', 'conflict', 'Anamorphic streaks on a spherical lens', 'Horizontal streaks belong to anamorphic glass.', tape ? { label: 'Remove the streak filter', set: { filter: 'none' } } : { label: 'Use the 35mm anamorphic', set: { lens: '35mm-ana' } });
  if (s.lens === '14mm' && (s.focus === 'shallow' || s.focus === 'ultra-lf')) add('wide-shallow', 'conflict', 'Ultra-wide lens with shallow focus', 'A 14mm lens keeps almost everything sharp.', { label: 'Switch to deep focus', set: { focus: 'deep' } }, ...(tape ? [] : [{ label: 'Use the 50mm Cooke', set: { lens: '50mm-cooke' } } satisfies Fix]));
  if (s.move2 !== 'none') {
    if (s.move === s.move2) add('same-move', 'conflict', 'The same movement twice', 'Repeating it adds nothing.', { label: 'Remove the second one', set: { move2: 'none' } });
    else if (s.move === 'locked' || s.move2 === 'locked') {
      const other = s.move === 'locked' ? s.move2 : s.move;
      add('static-motion', 'conflict', 'Locked tripod and a moving camera', 'The model cannot hold still and move at once.', { label: `Keep ${getOption('move', other).name}`, set: { move: other, move2: 'none' } }, { label: 'Keep the tripod', set: { move: 'locked', move2: 'none' } });
    }
  }
  if (/\b(then|after that|afterwards|next|finally)\b/i.test(s.action)) add('multi-action', 'note', 'More than one action', `One physical action reads best in a ${s.duration}-second clip. Move the rest to another shot.`);
  for (const t of tagsIn(s)) if (!assets.some((a) => a.tag === t)) add('tag-' + t, 'note', `@${t} is not in your vault`, 'Add it, or the model will see only the bare tag.');
  return out;
}
export function fixAll(s: Shot): Shot {
  let cur = s;
  for (let i = 0; i < 12; i++) { const fix = conflicts(cur).find((c) => c.fixes.length)?.fixes[0]; if (!fix) break; cur = { ...cur, ...fix.set }; }
  return cur;
}

function parts(s: Shot, assets: Asset[], keep: boolean) {
  const x = expander(assets, keep);
  return { g: (k: LookKey) => getOption(k, s[k]), subject: x(s.subject), prop: x(s.prop), action: x(s.action), env: x(s.environment), ambient: x(s.ambient), sfx: x(s.sfx), dialogue: x(s.dialogue), negative: squish(s.negative) };
}
type Parts = ReturnType<typeof parts>;
const moves = (s: Shot) => join([getOption('move', s.move).p, getOption('move2', s.move2).p], ' plus ');
const scene = (p: Parts) => `${cap(p.subject)}${p.prop ? `, with ${bare(p.prop)},` : ''} ${bare(p.action)}, in ${bare(p.env.replace(/^in(side)?\s+/i, ''))}.`;
const audio = (p: Parts) => join([p.ambient && cap(stop(p.ambient)), p.sfx && 'SFX: ' + stop(p.sfx), p.dialogue && `Dialogue: "${p.dialogue.replace(/^["“]+|["”]+$/g, '')}"`], ' ');
const grade = (p: Parts) => `Lit by ${p.g('light').p}. Graded as ${p.g('stock').p}`;

function json(s: Shot, assets: Asset[]) {
  const p = parts(s, assets, true);
  return {
    shot_metadata: { duration_sec: s.duration, aspect_ratio: s.aspect, fps: s.fps + 'fps' },
    cinematography: { shot_size_and_angle: cap(join([p.g('size').p, p.g('angle').p])), rig_and_movement: cap(moves(s)), camera_system: p.g('camera').p, lens: p.g('lens').p, optical_focus: p.g('focus').p, diffusion_filter: p.g('filter').p || null },
    scene: { subject: p.subject, prop: p.prop || null, action: p.action, environment: p.env },
    look_and_lighting: { lighting_archetype: p.g('light').p, film_stock_and_grade: p.g('stock').p },
    audio: { ambient: p.ambient || null, sfx: p.sfx || null, dialogue: p.dialogue || null },
    negative_constraints: p.negative || null,
  };
}

export function compile(model: ModelId, s: Shot, assets: Asset[] = []): string {
  if (model === 'seedance') return JSON.stringify(json(s, assets), null, 2);
  const p = parts(s, assets, model === 'kling' || model === 'higgsfield'), a = audio(p);
  const frame = cap(join([p.g('size').p, p.g('angle').p])), neg = p.negative && `Negative prompt: ${p.negative}`;
  const optics = `Shot on ${join([p.g('camera').p, p.g('lens').p, p.g('filter').p, p.g('focus').p])}.`;
  switch (model) {
    case 'kling': {
      const used = [getOption('move', s.move), ...(s.move2 === 'none' ? [] : [getOption('move2', s.move2)])];
      const energy = ['none', 'low', 'medium', 'high'][Math.max(...used.map((m) => m.energy ?? 0))];
      return join([`${used.map((m) => `[${m.tag}]`).join(' ')} ${frame}. ${scene(p)}`, `${optics} ${grade(p)}.`, `Camera: ${moves(s)}. Motion intensity: ${energy}. ${s.duration}s, ${s.fps}fps, ${s.aspect}.`, a && `Audio: ${a}`, neg], '\n\n');
    }
    case 'runway': return `${frame}, ${moves(s)}. ${scene(p)} ${cap(p.g('light').p)}. ${cap(join([p.g('lens').p, p.g('focus').p, p.g('stock').p]))}.`;
    case 'still': {
      const still = { ...p, action: p.action.replace(/\b(slowly|gradually|quickly|steadily|suddenly|begins to|starts to)\s+/gi, '') };
      const shape = s.aspect === '9:16' ? 'vertical' : s.aspect === '1:1' ? 'square' : 'landscape';
      return join(['Generate one photorealistic film still, a single frozen frame with no text or watermark. People are fictional.', `${frame}. ${scene(still)}`,
        `Shot on ${join([p.g('camera').p, p.g('lens').p, p.g('filter').p, p.g('focus').still ?? p.g('focus').p])}. ${grade(p)}.`, `Compose for a ${s.aspect} ${shape} frame.`, p.negative && `Avoid: ${p.negative}.`], '\n\n');
    }
    case 'veo': case 'higgsfield': return join([`${frame}, ${moves(s)}. ${scene(p)}`, `${optics} ${grade(p)}, ${s.fps}fps, ${s.aspect}.`, a && `Audio: ${a}`, neg], '\n\n');
  }
}
export function compileAll(model: ModelId, { shots, assets, name }: Project): string {
  if (model === 'seedance') return JSON.stringify({ project: name, total_duration_sec: shots.reduce((n, s) => n + s.duration, 0), asset_bindings: Object.fromEntries(assets.map((a) => ['@' + a.tag, { type: a.type, description: a.desc }])), shots: shots.map((s, i) => ({ shot: i + 1, ...json(s, assets) })) }, null, 2);
  return shots.map((s, i) => `SHOT ${i + 1}\n${compile(model, s, assets)}`).join('\n\n---\n\n');
}

export const ratio = (s: Pick<Shot, 'aspect'>) => { const [w = 1, h = 1] = s.aspect.split(':').map(Number); return w / h; };
const WEIGHT: Partial<Record<LookKey, number>> = { light: 3, stock: 2, camera: 2, lens: 2 };
export function nearestPreset(s: Shot) {
  const keys = LOOK_KEYS.filter((k) => k !== 'move2');
  return presets.map((preset) => {
    const same = keys.filter((k) => preset.look[k] === s[k]);
    return { preset, same: same.length, total: keys.length, score: same.reduce((n, k) => n + (WEIGHT[k] ?? 1), 0) };
  }).sort((a, b) => b.score - a.score)[0]!;
}

interface Beat { subject?: string; action?: string; line?: string; dialogue: string; env: string }
const PRONOUN = /^(He|She|They|It|We|I)$/;
const SUBJECT_VERB = /^((?:(?:An?|The)\s+(?:[\p{Ll}-]+\s+)?[\p{Ll}-]+)|@[a-z][a-z0-9_]*|[\p{Lu}][\p{L}\p{M}'-]*|He|She|They|It|We|I)\s+((?:[\p{Ll}]+ly\s+)?[\p{Ll}\p{M}]+s\b.*)$/u;
const BROLL = [['hands', 'rest still, fingers tightening slightly'], ['a small everyday object', 'sits in the light as dust drifts past'], ['an open doorway', 'frames a slow shift of light'], ['a window', 'catches a passing reflection'], ['an empty chair', 'waits in the half-light']] as const;
export type Pace = 'dynamic' | 'emotional';
/** Rule-based: one sentence becomes one shot, padded with B-roll to 6 and capped at 12. */
export function splitScript(text: string, base: Shot, pace: Pace = 'dynamic', assets: Asset[] = []) {
  const beats: Beat[] = []; let env = '', speaker = '';
  for (const raw of tidy(text).split('\n')) {
    const line = squish(raw); if (!line) { speaker = ''; continue; }
    const slug = line.match(/^(?:INT|EXT|INT\.?\/EXT|I\/E)[.\s]+(.+)$/i);
    if (slug) { env = slug[1]!.toLowerCase().replace(/\s+[-–—]+\s+/g, ', '); speaker = ''; continue; }
    if (/^(CUT TO|FADE (IN|OUT)|DISSOLVE TO)\b/i.test(line) || /^\(.*\)$/.test(line)) continue;
    if (speaker) { beats.push({ subject: speaker, action: 'speaks quietly', dialogue: line, env }); speaker = ''; continue; }
    if (/^[\p{Lu}][\p{Lu}\p{M} .'-]{1,30}(\s*\(.*\))?$/u.test(line) && !/[.!?]$/.test(line)) {
      const name = line.replace(/\s*\(.*\)$/, '').toLowerCase();
      speaker = assets.some((a) => a.tag === name.replace(/ /g, '_')) ? '@' + name.replace(/ /g, '_') : cap(name); continue;
    }
    for (const sent of line.match(/[^.!?]+(?:[.!?]+["”]?|$)/g) ?? []) {
      const q = sent.match(/["“]([^"”]+)["”]/), clean = squish(sent.replace(/["“][^"”]*["”]/g, '')).replace(/[.!?,]+$/, '');
      if (clean || q) beats.push({ line: clean, dialogue: q?.[1] ?? '', env });
    }
  }
  const sizes = ['ws', 'mcu', 'ms', 'cu', 'ots', 'cu'] as const, dynamic = ['crane', 'handheld', 'lateral', 'dolly-in'] as const, slow = pace === 'emotional';
  const shots = beats.slice(0, 12).map((b, i): Shot => {
    let subject = b.subject ?? 'the main character', action = b.action ?? 'speaks quietly';
    if (b.line) {
      const m = b.line.match(SUBJECT_VERB);
      if (m) { subject = PRONOUN.test(m[1]!) ? 'the main character' : m[1]!.replace(/^(An?|The)\b/, (w) => w.toLowerCase()); action = m[2]!; }
      else { subject = b.line; action = 'holds in a single quiet moment'; }
    }
    return { ...base, id: newId(), prop: '', image: null, subject, action, environment: b.env || base.environment, dialogue: b.dialogue, size: i === 0 ? 'ews' : sizes[i % sizes.length]!, angle: 'eye', move: slow ? (i % 2 ? 'handheld' : 'dolly-in') : dynamic[i % 4]!, move2: 'none', duration: slow ? 8 : 4 };
  });
  let added = 0;
  while (shots.length && shots.length < 6) {
    const at = Math.min(1 + added * 2, shots.length), [subject, action] = BROLL[added]!;
    shots.splice(at, 0, { ...shots[at - 1]!, id: newId(), subject, action, dialogue: '', size: 'ecu', move: 'dolly-in', duration: 4 }); added++;
  }
  return { shots: shots.map(cleanShot), added, dropped: Math.max(0, beats.length - 12) };
}

export function csv({ shots, assets }: Project): string {
  const cell = (v: string | number) => { const t = String(v); return '"' + (/^[=+-]/.test(t) ? "'" + t : t).replace(/"/g, '""') + '"'; };
  const head = ['shot', 'duration_sec', 'aspect_ratio', 'fps', ...LOOK_KEYS, ...TEXT_KEYS, ...models.map((m) => 'prompt_' + m.id)];
  const rows = shots.map((s, i) => [i + 1, s.duration, s.aspect, s.fps, ...LOOK_KEYS.map((k) => getOption(k, s[k]).name), ...TEXT_KEYS.map((k) => s[k]), ...models.map((m) => compile(m.id, s, assets))]);
  return [head, ...rows].map((r) => r.map(cell).join(',')).join('\r\n');
}
