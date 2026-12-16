import { describe, expect, it } from 'vitest';
import { existsSync } from 'node:fs';
import { models, optionImage, options, presets, type Shot } from '../lib/data';
import * as E from '../lib/engine';
import { check } from '../lib/limits';

const shot = (x: Partial<Shot> = {}): Shot => ({ ...E.newShot(), ...x });
const ids = (s: Shot, a = [] as Parameters<typeof E.conflicts>[1]) => E.conflicts(s, a).map((c) => c.id);

describe('presets and rules', () => {
  it('every preset is conflict free, matches itself and has a still', () => {
    for (const p of presets) { expect(E.conflicts(E.newShot(p))).toEqual([]); expect(E.nearestPreset(E.newShot(p)).preset.id).toBe(p.id); expect(existsSync('public' + p.img)).toBe(true); }
  });
  it('option ids are unique and camera grades exist', () => {
    for (const k of E.LOOK_KEYS) expect(new Set(options[k].map((o) => o.id)).size).toBe(options[k].length);
    for (const c of options.camera) if (c.analog) expect(E.isOption('stock', c.analog)).toBe(true);
  });
  it('every option has a reference picture', () => {
    const missing = E.LOOK_KEYS.flatMap((k) => options[k].map((o) => optionImage(k, o.id)).filter((src) => src && !existsSync('public' + src)));
    expect(missing).toEqual([]);
  });
  it.each<[string, Partial<Shot>]>([
    ['analog-grain', { camera: '16mm-film', stock: 'clean-digital' }], ['highkey-bleach', { light: 'high-key', stock: 'bleach-bypass' }], ['minidv-prime', { camera: 'minidv-2000s', lens: '50mm-cooke' }],
    ['streak-spherical', { filter: 'streak' }], ['wide-shallow', { lens: '14mm' }], ['static-motion', { move: 'locked', move2: 'handheld' }], ['same-move', { move: 'orbit', move2: 'orbit' }],
  ])('%s fires and every fix resolves it', (id, x) => {
    const c = E.conflicts(shot(x)).find((r) => r.id === id)!; expect(c.fixes.length).toBeGreaterThan(0);
    for (const f of c.fixes) expect(ids({ ...shot(x), ...f.set })).not.toContain(id);
  });
  it('fix all settles for every combination of related settings', () => {
    const stuck: string[] = [], base = shot();
    for (const c of options.camera) for (const l of options.lens) for (const f of options.filter) for (const o of options.focus) for (const g of options.stock) for (const light of ['high-key', 'golden'] as const) for (const [move, move2] of [['locked', 'handheld'], ['dolly-in', 'locked'], ['locked', 'locked']] as const)
      if (E.conflicts(E.fixAll({ ...base, camera: c.id, lens: l.id, filter: f.id, focus: o.id, stock: g.id, light, move, move2 })).length) stuck.push([c.id, l.id, f.id].join());
    expect(stuck).toEqual([]);
  }, 20_000);
});
describe('prompts', () => {
  it('no adapter leaves gaps', () => { for (const m of models) for (const p of presets) if (m.id !== 'seedance') expect(E.compile(m.id, E.newShot(p))).not.toMatch(/undefined|null|, ,|\.\./); });
  it('adapters follow their format', () => {
    const s = shot({ dialogue: 'Stay.' });
    expect(E.compile('veo', s)).toMatch(/Audio: .*Dialogue: "Stay\."/); expect(E.compile('kling', s)).toMatch(/^\[Push In\] \[Handheld\]/);
    expect(JSON.parse(E.compile('seedance', s)).cinematography.lens).toBe('50mm Cooke Panchro/i Classic'); expect(E.compile('still', s)).not.toMatch(/Audio|push-in|fps|slowly/);
  });
  it('vault tags', () => {
    const a = [{ type: 'character' as const, tag: 'mira', desc: 'a tall woman in a red coat' }], s = shot({ subject: '@mira', action: 'looks at @ghost' });
    expect(E.compile('higgsfield', s, a)).toContain('@mira (a tall woman'); expect(E.compile('veo', s, a)).not.toContain('@mira'); expect(ids(s, a)).toContain('tag-ghost'); expect(ids(s, a)).not.toContain('tag-mira');
  });
});
describe('script and untrusted data', () => {
  it('splits, pads and caps', () => {
    const a = [{ type: 'character' as const, tag: 'mira', desc: 'a tall woman' }], r = E.splitScript('INT. KITCHEN - NIGHT\n@mira opens the drawer. She finds a key.\n\nMIRA\nIt was here all along.', shot(), 'dynamic', a);
    expect(r.shots).toHaveLength(6); expect(r.added).toBe(3); expect(r.shots[0]).toMatchObject({ subject: '@mira', action: 'opens the drawer', environment: 'kitchen, night' });
    expect(r.shots.find((s) => s.dialogue)).toMatchObject({ subject: '@mira', dialogue: 'It was here all along.' }); expect(new Set(r.shots.map((s) => s.id)).size).toBe(6);
    const long = E.splitScript('Mira walks on. '.repeat(20), shot()); expect(long.shots).toHaveLength(12); expect(long.dropped).toBe(8);
  });
  it('limits', () => {
    expect(check('subject', '')).toBe('This is required'); expect(check('subject', 'ab')).toBeTruthy(); expect(check('subject', 'x'.repeat(301))).toBeTruthy(); expect(check('subject', 'मीरा खिडकीजवळ उभी')).toBeNull();
    expect(check('subject', 'abc' + String.fromCharCode(0x202e))).toBeTruthy(); expect(check('assetTag', 'Bad Tag')).toBeTruthy(); expect(check('assetTag', 'mira_2')).toBeNull();
  });
  it('repairs saved data', () => {
    expect(E.cleanShot({ camera: 'nope', duration: 99, image: 'javascript:alert(1)', subject: 5 })).toMatchObject({ camera: 'arri-alexa', duration: 6, image: null, subject: '' });
    const p = E.cleanProject({ shots: [{ id: 'sameid1' }, { id: 'sameid1' }], active: 9 }); expect(p.shots[0]!.id).not.toBe(p.shots[1]!.id); expect(p.active).toBe(0); expect(E.cleanProject(undefined).shots).toHaveLength(1);
    expect(E.csv({ ...p, shots: [shot({ subject: '=SUM(1)' })] })).toContain(`"'=SUM(1)"`);
  });
});
