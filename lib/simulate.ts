import type { Shot } from './data';
import { getOption, ratio } from './engine';

/** Lens simulator: coloured point lights drawn with the lens's bokeh shape. An approximation, not a render. */
export function simulate(cv: HTMLCanvasElement, s: Shot) {
  const W = cv.width = 960, H = cv.height = Math.round(960 / ratio(s)), g = cv.getContext('2d')!;
  const lens = getOption('lens', s.lens), light = getOption('light', s.light), foc = getOption('focus', s.focus), grain = getOption('stock', s.stock).grain ?? 0, tone = light.tone ?? ['#222', '#000', '#fff', '#aaa'];
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const bg = g.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, tone[0]); bg.addColorStop(1, tone[1]); g.fillStyle = bg; g.fillRect(0, 0, W, H);
  const base = Math.min(W, H) * .085 * (lens.blur ?? 1) * (foc.blur ?? 1), bloom = s.filter !== 'none' && s.filter !== 'streak', streak = lens.anamorphic || s.filter === 'streak' || s.camera === 'anamorphic-2x';
  g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 46; i++) {
    const x = rnd() * W, y = rnd() * H * .8, r = Math.max(2, base * (.5 + rnd())) * (lens.bokeh === 'tilt' ? .15 + Math.abs(y / H - .4) * 2.4 : 1), c = tone[rnd() > .45 ? 2 : 3]!, a = .16 + rnd() * .3;
    g.save(); g.translate(x, y); g.globalAlpha = a; g.fillStyle = g.strokeStyle = c;
    if (bloom) { const gl = g.createRadialGradient(0, 0, 0, 0, 0, r * 3 + 12); gl.addColorStop(0, c); gl.addColorStop(1, 'transparent'); g.save(); g.globalAlpha = a * .45; g.fillStyle = gl; g.fillRect(-r * 3 - 12, -r * 3 - 12, r * 6 + 24, r * 6 + 24); g.restore(); }
    g.beginPath();
    if (lens.bokeh === 'oval') g.ellipse(0, 0, r * .55, r * 1.1, 0, 0, 7);
    else if (lens.bokeh === 'swirl') { const d = Math.hypot(x - W / 2, y - H / 2) / (W / 2); g.ellipse(0, 0, r * Math.max(.35, 1 - d * .6), r * 1.1, Math.atan2(y - H / 2, x - W / 2), 0, 7); }
    else if (lens.bokeh === 'tri') { for (let k = 0; k < 3; k++) g.lineTo(Math.sin(k * 2.094) * r * 1.2, -Math.cos(k * 2.094) * r * 1.2); g.closePath(); }
    else g.arc(0, 0, r, 0, 7);
    g.fill(); g.lineWidth = 1.5; g.stroke();
    if (streak && i % 6 === 0) { const l = g.createLinearGradient(-W * .35, 0, W * .35, 0); l.addColorStop(0, 'transparent'); l.addColorStop(.5, i % 12 ? '#ffb45c' : '#4fe3ff'); l.addColorStop(1, 'transparent'); g.globalAlpha = .55; g.fillStyle = l; g.fillRect(-W * .35, -1.5, W * .7, 3); }
    g.restore();
  }
  g.globalCompositeOperation = 'source-over';
  const u = H * ({ ews: .1, ws: .24, ms: .5, two: .45, ots: .6, mcu: .72, cu: 1, ecu: 1.7 })[s.size];
  const person = (x: number) => { const cy = H - u * .68; g.fillStyle = '#07090d'; g.strokeStyle = tone[2]; g.lineWidth = Math.max(1, u * .012); g.beginPath(); g.moveTo(x - u * .48, H + 5); g.quadraticCurveTo(x - u * .44, cy + u * .3, x - u * .1, cy + u * .24); g.lineTo(x + u * .1, cy + u * .24); g.quadraticCurveTo(x + u * .44, cy + u * .3, x + u * .48, H + 5); g.fill(); g.stroke(); g.beginPath(); g.ellipse(x, cy, u * .165, u * .215, 0, 0, 7); g.fill(); g.stroke(); };
  if (s.size === 'two' || s.size === 'ots') { person(W * .33); person(W * .67); } else person(W * .5);
  if (grain) { const im = g.getImageData(0, 0, W, H), d = im.data; for (let i = 0; i < d.length; i += 4) { const n = (rnd() - .5) * 46 * grain; for (let k = 0; k < 3; k++) d[i + k]! += n; } g.putImageData(im, 0, 0); }
}
