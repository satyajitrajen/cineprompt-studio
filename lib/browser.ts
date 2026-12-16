import { LIMITS } from './limits';

export async function copyText(text: string): Promise<boolean> {
  try { await navigator.clipboard.writeText(text); return true; } catch {
    const t = document.createElement('textarea'); t.value = text; document.body.append(t); t.select();
    const ok = document.execCommand('copy'); t.remove(); return ok;
  }
}
export function download(name: string, type: string, text: string) {
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type })); a.download = name; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
/** Returns a resized JPEG data URL, or throws an Error whose message can be shown. */
export async function readStill(f: File): Promise<string> {
  if (!['image/png', 'image/jpeg', 'image/webp'].includes(f.type)) throw new Error('Use a PNG, JPEG or WebP image');
  if (f.size > LIMITS.imageBytes) throw new Error('Use an image under 15 MB');
  const bmp = await createImageBitmap(f).catch(() => { throw new Error('That image could not be read. Try saving it again as PNG'); });
  const k = Math.min(1, 1600 / Math.max(bmp.width, bmp.height)), c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(bmp.width * k)); c.height = Math.max(1, Math.round(bmp.height * k));
  c.getContext('2d')!.drawImage(bmp, 0, 0, c.width, c.height); bmp.close();
  return c.toDataURL('image/jpeg', .85);
}
