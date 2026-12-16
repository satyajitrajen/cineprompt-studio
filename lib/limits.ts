/** Field limits, cleanup and checks. Lengths count code points. */
export const LIMITS = {
  projectMin: 1, projectMax: 80, sceneMin: 3, sceneMax: 300, propMax: 150, audioMax: 200, negativeMax: 500,
  tagMin: 2, tagMax: 40, assetMin: 3, assetMax: 500, scriptMin: 30, scriptMax: 8000, searchMax: 100,
  durationMin: 4, durationMax: 8, shotsMax: 60, assetsMax: 50, imageBytes: 15e6, importBytes: 60e6,
} as const;
const L = LIMITS;

export const count = (s: string) => Array.from(s).length;
export const clip = (s: string, max: number) => Array.from(s).slice(0, max).join('');
export const squish = (s: string) => s.replace(/\s+/gu, ' ').trim();
export const tidy = (s: string) => s.replace(/\r\n?/g, '\n').replace(/[ \t]+$/gm, '').replace(/\n{3,}/g, '\n\n').trim();
/** Control characters, direction overrides and the byte-order mark, compared as numbers. */
export const hasHidden = (s: string, multi = false) => Array.from(s).some((c) => {
  const n = c.codePointAt(0)!;
  if (multi && (n === 10 || n === 13 || n === 9)) return false;
  return n < 32 || (n >= 127 && n <= 159) || (n >= 0x202a && n <= 0x202e) || (n >= 0x2066 && n <= 0x2069) || n === 0xfeff;
});

interface Rule { min: number; max: number; multi?: boolean }
export const RULES = {
  project: { min: L.projectMin, max: L.projectMax },
  subject: { min: L.sceneMin, max: L.sceneMax }, action: { min: L.sceneMin, max: L.sceneMax }, environment: { min: L.sceneMin, max: L.sceneMax },
  prop: { min: 0, max: L.propMax }, ambient: { min: 0, max: L.audioMax }, sfx: { min: 0, max: L.audioMax }, dialogue: { min: 0, max: L.audioMax },
  negative: { min: 0, max: L.negativeMax }, script: { min: L.scriptMin, max: L.scriptMax, multi: true },
  assetTag: { min: L.tagMin, max: L.tagMax }, assetDesc: { min: L.assetMin, max: L.assetMax },
} satisfies Record<string, Rule>;
export type FieldName = keyof typeof RULES;

export function check(field: FieldName, value: string): string | null {
  const { min, max, multi = false }: Rule = RULES[field];
  const s = multi ? tidy(value) : squish(value), n = count(s);
  if (hasHidden(s, multi)) return 'Remove hidden or invalid characters';
  if (n === 0) return min > 0 ? 'This is required' : null;
  if (n < min) return `Use at least ${min} characters`;
  if (n > max) return `Use at most ${max} characters`;
  if (field === 'assetTag' && !/^[a-z][a-z0-9_]*$/.test(s)) return 'Start with a letter; use lowercase letters, numbers and underscores';
  return null;
}
