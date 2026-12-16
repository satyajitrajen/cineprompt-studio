/** Cinematography taxonomy. `p` is the phrase used in prompts. Ids are literal types, so a preset cannot name a missing lens. */
type Bokeh = 'round' | 'oval' | 'swirl' | 'tilt' | 'tri';
interface Extra {
  analog?: '16mm-grain' | 'kodak-500t' | 'minidv-color' | 'super8-reversal';
  kind?: 'prime'; anamorphic?: boolean; bokeh?: Bokeh; blur?: number; still?: string;
  tag?: string; energy?: 0 | 1 | 2 | 3; grain?: number; tone?: [string, string, string, string];
}
export interface Option<I extends string = string> extends Extra { id: I; name: string; p: string; look: string; films: string; use: string }
const o = <const I extends string>(id: I, name: string, p: string, look: string, films: string, use: string, extra: Extra = {}): Option<I> => ({ id, name, p, look, films, use, ...extra });

export const camera = [
  o('arri-alexa', 'ARRI Alexa Mini LF / Alexa 35', 'ARRI Alexa 35', 'Wide dynamic range, velvety highlight roll-off, natural skin.', 'Dune, 1917, Parasite, Joker', 'Prestige drama, daylight exteriors, emotional close-ups'),
  o('imax-70mm', 'IMAX 70mm / 65mm Large Format', 'IMAX 70mm large format film', 'Towering frame, shallow depth even on wides, extreme detail.', 'Oppenheimer, Interstellar, Dunkirk, Sinners', 'Massive landscapes, epic scale, enveloping close-ups'),
  o('anamorphic-2x', 'Anamorphic CinemaScope (2x)', 'anamorphic CinemaScope 2x squeeze', 'Oval bokeh, edge distortion, horizontal light streaks.', 'Blade Runner 2049, Drive, The Batman', 'Night cityscapes, wet neon streets, wide two-shots'),
  o('sony-fx', 'Sony FX3 / FX6 / FX30', 'Sony FX3, S-Log3', 'Crisp edges, clean low-light shadows, neutral-cool.', 'The Creator', 'Neon night exteriors, run-and-gun realism'),
  o('red-vraptor', 'RED V-Raptor / Monstro 8K VV', 'RED V-Raptor 8K VV', 'Razor micro-contrast, punchy speculars, high frame rates.', 'Squid Game, Mindhunter', 'Product reveals, glossy thrillers, slow motion'),
  o('16mm-film', 'Arriflex 16SR3 (16mm film)', 'Arriflex 16SR3, 16mm film', 'Clumped organic grain, soft resolve, slight gate weave.', 'The Hurt Locker, Moonrise Kingdom, Black Swan, Aftersun', 'Memory, intimate character studies, raw indie drama', { analog: '16mm-grain' }),
  o('35mm-celluloid', '35mm Celluloid', '35mm celluloid film', 'Fine silver-halide grain, red-orange halation, rich midtones.', 'Succession, Pulp Fiction, Once Upon a Time in Hollywood', 'Classic prestige drama, golden-hour exteriors', { analog: 'kodak-500t' }),
  o('minidv-2000s', 'Sony VX2100 / PD150 MiniDV', 'Sony VX2100 MiniDV camcorder, small CCD sensor, interlaced', 'Small CCD clipping, teal-green shadows, interlaced motion.', '28 Days Later, Mid90s', 'Y2K throwbacks, camcorder POV, home video', { analog: 'minidv-color' }),
  o('super-8mm', 'Super 8mm Analog', 'Super 8mm film camera', 'Heavy grain, frame jitter, faded warm-magenta shift.', 'Sinister, The Florida Project', 'Childhood flashbacks, archival footage', { analog: 'super8-reversal' }),
  o('fujifilm-x', 'Fujifilm X-H2S / X-S20', 'Fujifilm X-H2S, Eterna film simulation', 'Film-simulation color, rich greens, gentle roll-off.', 'Travel films, fashion lookbooks', 'Stylized indie and editorial brand films'),
  o('blackmagic-6k', 'Blackmagic Cinema Camera 6K', 'Blackmagic Cinema Camera 6K', 'Filmic highlights, textured shadows, deep color.', 'Indie features, music videos', 'Narrative shorts and music videos'),
];

// bokeh: shape used by the lens simulator. kind 'prime' conflicts with a camcorder body.
export const lens = [
  o('14mm', '14mm Ultra-Wide / Fisheye', '14mm ultra-wide lens', 'Exaggerated space, bent edges, manic faces up close.', 'The Favourite, Fallen Angels', 'Disorientation, tight interiors, action POV', { bokeh: 'round', blur: .35 }),
  o('35mm-ana', '35mm 2x Anamorphic', '35mm 2x anamorphic lens', 'Tall oval bokeh, cyan/amber streaks, edge distortion.', 'Blade Runner 2049, Heat', 'Moody night exteriors, cinematic two-shots', { kind: 'prime', anamorphic: true, bokeh: 'oval', blur: .9 }),
  o('40mm', '40mm Standard Cinema Prime', '40mm cinema prime', 'Natural human-eye perspective.', '1917', 'Immersive long takes, natural dialogue', { kind: 'prime', bokeh: 'round', blur: .65 }),
  o('50mm-cooke', '50mm Cooke Panchro/i Classic', '50mm Cooke Panchro/i Classic', 'Warm skin, gentle contrast, smooth focus fall-off.', "The King's Speech, Phantom Thread", 'Intimate dialogue, melodrama, period work', { kind: 'prime', bokeh: 'round', blur: .85 }),
  o('58mm-helios', '58mm Helios 44-2', '58mm Helios 44-2 vintage lens with swirly bokeh', 'Swirling elliptical bokeh, vintage flares, soft edges.', 'The Batman, Dune: Part Two', 'Dreamlike portraits, isolation in chaos', { kind: 'prime', bokeh: 'swirl', blur: .9 }),
  o('65mm-lf', '65mm Large Format Wide Prime', '65mm large format prime', 'Expansive medium-wide with very shallow depth.', 'Oppenheimer, Lawrence of Arabia', 'Grand landscapes with subject separation', { kind: 'prime', bokeh: 'round', blur: .7 }),
  o('85mm-k35', '85mm Canon K35 (vintage)', '85mm Canon K35 vintage lens', 'Milky shadows, golden-amber flares, creamy bokeh.', 'Aliens, American Hustle, Her', 'Romantic, hazy backlit close-ups', { kind: 'prime', bokeh: 'round', blur: 1.15 }),
  o('100mm-macro', '100mm Macro Cinema Prime', '100mm macro cinema lens', 'Extreme magnification, razor-thin focal plane.', 'Dune (spice inserts)', 'B-roll inserts, hardware reveals, texture', { kind: 'prime', bokeh: 'round', blur: 1.4 }),
  o('tele', '135–300mm Telephoto', '200mm telephoto lens, heavily compressed perspective', 'Flattened depth; background looms behind the subject.', 'Sicario, The Graduate', 'City crowds, surveillance, isolation', { kind: 'prime', bokeh: 'round', blur: 1.25 }),
  o('tilt-shift', 'Tilt-Shift / Swing-Tilt', 'tilt-shift lens with a thin diagonal plane of focus', 'Only a thin sliver sharp; cities look like miniatures.', 'The Social Network, The Assassination of Jesse James', 'Establishing cityscapes, dream states', { kind: 'prime', bokeh: 'tilt', blur: 1 }),
  o('takumar', 'Super Takumar 50mm f/1.4', 'Super Takumar 50mm f/1.4 vintage lens', 'Warm amber coatings, organic flares, smooth bokeh.', 'Indie portrait films', 'Vintage warm character scenes', { kind: 'prime', bokeh: 'round', blur: .95 }),
  o('zeiss-ss', 'Zeiss Super Speeds', 'Zeiss Super Speed lens', 'High micro-contrast, triangular bokeh at mid-apertures.', 'Taxi Driver, The Shining', 'Low-light interiors, gritty urban drama', { kind: 'prime', bokeh: 'tri', blur: .85 }),
  o('camcorder-zoom', 'Built-in Vintage Camcorder Zoom', 'built-in camcorder zoom lens', 'Deep focus, soft corners, consumer zoom.', '28 Days Later, Mid90s', 'MiniDV and found footage', { bokeh: 'round', blur: .25 }),
];

export const focus = [
  o('shallow', 'Shallow (T1.4–T2.0)', 'shallow depth of field at T2', 'Sharp subject, background melts into bokeh.', '', 'Isolating a subject', { blur: 1 }),
  o('ultra-lf', 'Ultra-Shallow Large Format', 'ultra-shallow large format depth of field', 'Background separation even on wide shots.', '', 'Epic portraits', { blur: 1.35 }),
  o('deep', 'Deep Focus', 'deep focus, sharp from foreground to horizon', 'Every plane crisp, from props to horizon.', 'Citizen Kane, The Dark Knight', 'Layered staging', { blur: .18 }),
  o('rack', 'Rack Focus Pull', 'rack focus pull from foreground to background', 'Focus shifts mid-shot to redirect attention.', 'Parasite, Jaws', 'Reveals without cutting', { blur: 1.1, still: 'shallow depth of field with a sharp foreground' }),
  o('diopter', 'Split Diopter', 'split diopter, foreground face and distant background both sharp', 'Near and far both in razor focus.', 'Blow Out, Reservoir Dogs, The Holdovers', 'Tension between two figures', { blur: .6 }),
];

export const filter = [
  o('none', 'None', '', 'Clean glass.', '', 'Maximum clarity'),
  o('promist-8', 'Black Pro-Mist 1/8', 'Tiffen Black Pro-Mist 1/8 filter', 'Soft halo on highlights, blacks stay deep.', 'Euphoria, Knives Out, Uncut Gems', 'Removing harsh AI sharpness'),
  o('promist-4', 'Black Pro-Mist 1/4', 'Tiffen Black Pro-Mist 1/4 filter', 'Stronger bloom around practical lights.', 'Euphoria', 'Night practicals, dreamier skin'),
  o('cinebloom', 'Moment CineBloom 10% / 20%', 'Moment CineBloom 20% diffusion', 'Milky mist around speculars, soft skin.', '', 'Romance, editorial'),
  o('glimmer', 'Tiffen Glimmerglass 1/4', 'Tiffen Glimmerglass 1/4 filter', 'Subtle highlight sparkle, contrast intact.', '', 'Beauty, nostalgia'),
  o('streak', 'Horizontal Anamorphic Streak', 'horizontal cyan and amber anamorphic streak filter', 'Horizontal flares across point lights.', 'Blade Runner 2049', 'Neon nights'),
];

// tag: Kling trajectory tag. energy: 0 still, 1 gentle, 2 active, 3 violent.
export const move = [
  o('dolly-in', 'Slow Dolly Push-In', 'slow dolly push-in', 'Forward on tracks; tension or quiet realization.', 'Get Out, There Will Be Blood', 'Realization beats', { tag: 'Push In', energy: 1 }),
  o('dolly-zoom', 'Dolly Zoom (Vertigo)', 'dolly zoom, background warping while the subject stays the same size', 'Background warps, subject size holds.', 'Vertigo, Jaws, Goodfellas', 'Shock, dread', { tag: 'Dolly Zoom', energy: 2 }),
  o('handheld', 'Handheld Micro-Shake', 'handheld camera with subtle breathing micro-shake', 'Human breathing and organic imperfection.', 'Children of Men, Saving Private Ryan', 'Intimacy, urgency', { tag: 'Handheld', energy: 1 }),
  o('lateral', 'Lateral Gimbal Tracking', 'smooth lateral gimbal tracking shot', 'Glides parallel to a moving subject.', 'Oldboy, Goodfellas', 'Walk-and-move action', { tag: 'Track Right', energy: 2 }),
  o('pan-tilt', 'Pan & Tilt', 'controlled pan and tilt', 'Rotation that guides attention or reveals scale.', 'Classic coverage', 'Reveals', { tag: 'Pan Right', energy: 1 }),
  o('whip-pan', 'Whip Pan', 'whip pan with heavy directional motion blur', 'Violent rotation as transition or shock.', 'Whiplash, La La Land, Hot Fuzz', 'Energetic transitions', { tag: 'Whip Pan', energy: 3 }),
  o('crash-zoom', 'Crash Zoom', 'fast crash zoom in', 'High-speed zoom slams onto a focal point.', 'Django Unchained, The Office', 'Comic or dramatic shock', { tag: 'Crash Zoom In', energy: 3 }),
  o('orbit', '360° Steadicam Orbit', 'continuous Steadicam orbit around the subject', 'Circles the subject to heighten intensity.', 'The Avengers, Vertigo, Bad Boys', 'Heroic or romantic peaks', { tag: 'Orbit Left', energy: 2 }),
  o('bullet-time', 'Bullet Time', 'bullet time, subject frozen while the camera sweeps around', 'Frozen subject, sweeping camera.', 'The Matrix', 'Impact moments', { tag: 'Orbit Left', energy: 3 }),
  o('fpv', 'Continuous FPV Drone', 'continuous one-take FPV drone flight', 'Unbroken flight through tight gaps.', 'Enter the Void, Birdman, Extraction', 'Location fly-throughs', { tag: 'FPV Forward', energy: 3 }),
  o('snorricam', 'SnorriCam', 'SnorriCam chest rig, actor locked to center while the world moves behind', 'Actor locked in frame, world spins behind.', 'Requiem for a Dream, Mean Streets', 'Intoxication, panic', { tag: 'SnorriCam', energy: 2 }),
  o('crane', 'Crane / Jib Sweep', 'sweeping crane rise into a vast wide', 'Arc from intimate to establishing.', 'Gone with the Wind, Atonement', 'Openings and endings', { tag: 'Crane Up', energy: 2 }),
  o('locked', 'Locked Tripod Static', 'locked-off tripod, static frame', 'Zero movement; blocking does the work.', 'Wes Anderson films, No Country for Old Men', 'Deadpan or dread', { tag: 'Static', energy: 0 }),
  o('speed-ramp', 'Speed Ramp / Match Cut', 'speed ramp from real time into slow motion', 'Real time decelerates at impact.', '300, 2001: A Space Odyssey', 'Action emphasis', { tag: 'Speed Ramp', energy: 3 }),
];
export const move2 = [o('none', 'None', '', 'One movement only.', '', 'Most shots'), ...move];

export const size = [
  o('ews', 'Extreme Wide', 'extreme wide shot', 'Place dominates; the figure is tiny.', '', 'Establishing'),
  o('ws', 'Wide', 'wide shot', 'Full body in its surroundings.', '', 'Geography'),
  o('ms', 'Medium', 'medium shot', 'Waist up.', '', 'Dialogue'),
  o('mcu', 'Medium Close-Up', 'medium close-up', 'Chest up.', '', 'Emotional dialogue'),
  o('cu', 'Close-Up', 'close-up', 'The face fills the frame.', '', 'Emotion'),
  o('ecu', 'Extreme Close-Up / Insert', 'extreme close-up insert', 'An eye, a hand, a texture.', '', 'Detail, B-roll'),
  o('two', 'Two-Shot', 'two-shot', 'Two people share the frame.', '', 'Relationships'),
  o('ots', 'Over-the-Shoulder', 'over-the-shoulder shot', 'One person seen past another.', '', 'Conversation'),
];
export const angle = [
  o('eye', 'Eye Level', 'eye level', 'Neutral and human.', '', 'Default'),
  o('low', "Low-Angle Hero / Worm's-Eye", 'low angle looking up', 'Imposing, heroic or threatening.', 'Pulp Fiction, The Dark Knight', 'Power'),
  o('high', 'High Angle', 'high angle looking down', 'The subject feels small.', '', 'Vulnerability'),
  o('top', "Top-Down God's-Eye", "90-degree overhead god's-eye view", 'Blocking becomes geometry.', 'Breaking Bad, Taxi Driver, Midsommar', 'Pattern, fate'),
  o('dutch', 'Dutch Angle', 'Dutch angle, canted frame', 'Tilted 15–45° for instability.', 'The Third Man, 12 Monkeys, Inception', 'Paranoia'),
];

// tone: colours for the simulator [background top, background bottom, light A, light B]
export const light = [
  o('overcast-tungsten', 'Overcast Window + Tungsten Rim', 'soft overcast window key light with warm tungsten rim light', 'Cool soft daylight against warm lamps.', 'Decision to Leave, Past Lives, Broker', 'Melodrama, quiet interiors', { tone: ['#31424a', '#17181a', '#ffb469', '#a9c9d6'] }),
  o('practical', 'Motivated Practical', 'motivated practical lighting from in-world lamps', 'All light comes from sources in the scene.', 'Barry Lyndon, John Wick, Collateral', 'Realistic night interiors', { tone: ['#2b1c12', '#0f0b09', '#ffb35c', '#ff8a3c'] }),
  o('neon-wet', 'Motivated Neon & Wet Streets', 'motivated neon signs reflecting off wet streets', 'Colored signs doubled in rain-slick ground.', 'Blade Runner 2049, Drive', 'Sci-fi and urban night', { tone: ['#0d1b33', '#05070d', '#ff4f6d', '#2fd6e8'] }),
  o('chiaroscuro', 'Chiaroscuro / Low-Key Noir', 'low-key chiaroscuro, single hard key light, most of the frame in shadow', 'Hard beams carve deep unlit shadow.', 'Se7en, The Godfather, Blade Runner', 'Noir, menace', { tone: ['#191919', '#040404', '#f3e3c3', '#6d675c'] }),
  o('golden', 'Golden Hour Backlight', 'golden hour backlight with floating dust motes and long shadows', 'Low amber sun, haze, long shadows.', 'Days of Heaven, The Revenant, Dune', 'Romance, epic exteriors', { tone: ['#c07a35', '#3a2012', '#ffe0a0', '#ffb04d'] }),
  o('blue-hour', 'Blue Hour Twilight', 'blue hour twilight with warm amber window glow', 'Cobalt sky against amber windows.', 'Sicario, Skyfall', 'Melancholy exteriors', { tone: ['#1d3f7d', '#081226', '#ffbd66', '#7fa8ef'] }),
  o('high-key', 'High-Key Commercial / Pastel', 'bright high-key diffused lighting with clean pastel separation', 'Bright, low contrast, minimal shadow.', 'The Grand Budapest Hotel, Barbie, Severance', 'Comedy, brand films', { tone: ['#f1d5d3', '#cfdfe4', '#ffffff', '#ffd9a8'] }),
  o('arch-rim', 'High-Contrast Architectural Rim', 'precise steel-blue and cyan rim lighting against a dark matte studio', 'Edge light sculpts silhouettes.', 'Tech product films', 'Hardware and SaaS commercials', { tone: ['#101a26', '#030508', '#5fd9f5', '#8fa9c9'] }),
  o('bleach', 'Bleach Bypass Contrast', 'gritty high-contrast light with metallic highlights', 'Crushed blacks, metallic speculars.', 'Saving Private Ryan, Minority Report, 300', 'War, grit', { tone: ['#5a5f5c', '#131514', '#eef0ea', '#a5aba6'] }),
  o('on-camera', 'On-Camera Light / Fluorescent', 'harsh on-camera light with overhead fluorescent spill', 'Flat hard light, green spill, quick falloff.', 'Mid90s, found footage', 'Y2K, home video', { tone: ['#33453b', '#0a100d', '#f4fff0', '#b7dcc0'] }),
];

export const stock = [
  o('kodak-500t', 'Kodak Vision3 500T (5219)', 'Kodak Vision3 500T 5219 emulation, teal-cyan shadows, warm skin, fine grain, subtle halation', 'Teal shadows, warm skin, fine grain.', 'Nightcrawler, Drive', 'Night and tungsten interiors', { grain: .5 }),
  o('kodak-250d', 'Kodak Vision3 250D (5207)', 'Kodak Vision3 250D 5207 emulation, crisp contrast, earthy greens, warm golden highlights, fine grain', 'Crisp, earthy greens, golden highlights.', '', 'Daylight exteriors', { grain: .35 }),
  o('cinestill-800t', 'CineStill 800T', 'CineStill 800T emulation, glowing red-orange halation around lights', 'Red-orange halation around neon.', '', 'Neon nights', { grain: .6 }),
  o('portra-400', 'Kodak Portra 400', 'Kodak Portra 400 emulation, soft pastel highlights, flattering warm skin', 'Pastel highlights, gentle contrast.', '', 'Sunlit editorial, nostalgia', { grain: .35 }),
  o('bleach-bypass', 'Bleach Bypass Grade', 'bleach bypass grade, desaturated color, crushed blacks, metallic highlights', 'Desaturated silver-retention look.', 'Saving Private Ryan, 300', 'Grit', { grain: .6 }),
  o('clean-digital', 'Clean Commercial Digital (Zero Grain)', 'clean commercial digital grade, zero grain, neutral color', 'No grain, razor speculars, neutral.', '', 'Product and brand', { grain: 0 }),
  o('16mm-grain', '16mm Vintage Film Grain', '16mm film grain with subtle gate weave', 'Visible clumped grain, gate weave.', 'Moonrise Kingdom, Aftersun', 'Indie nostalgia', { grain: 1 }),
  o('minidv-color', 'Early-2000s MiniDV Color', 'early-2000s MiniDV color, clipped highlights, cool teal-green shadows', 'Digital clipping, teal-green shadows.', '28 Days Later, Mid90s', 'Y2K', { grain: .7 }),
  o('super8-reversal', 'Super 8mm Reversal', 'Super 8mm reversal stock, coarse grain, faded magenta-amber tint, gate jitter', 'Coarse grain, faded magenta-amber.', 'Sinister', 'Home movies', { grain: 1.3 }),
];

export const aspects = ['2.39:1', '1.90:1', '1.85:1', '16:9', '1.66:1', '1.43:1', '4:3', '1:1', '9:16'] as const;
export const fps = [24, 30, 60] as const;

export const NEGATIVE = 'plastic skin, waxy face, warped fingers, extra limbs, morphing background, sudden camera jump, jitter, oversaturated neon, harsh digital sharpening, text overlay, watermark, blurry face';

export const options = { size, angle, move, move2, camera, lens, focus, filter, light, stock };
export type LookKey = keyof typeof options;
export type Id<K extends LookKey> = (typeof options)[K][number]['id'];
/** Reference picture for an option. The second move reuses the movement pictures; "none" has no picture there. */
/** Folder the site is served from, such as /cineprompt-studio on GitHub Pages. Empty when run locally. */
const base = process.env.NEXT_PUBLIC_BASE_PATH ?? '';
export const optionImage = (k: LookKey, id: string): string | null => (k === 'move2' ? (id === 'none' ? null : `${base}/refs/move-${id}.jpg`) : `${base}/refs/${k}-${id}.jpg`);
export type Aspect = (typeof aspects)[number];
export type Fps = (typeof fps)[number];
export type Look = { [K in LookKey]: Id<K> } & { aspect: Aspect; fps: Fps; duration: number };
export interface Scene { subject: string; prop: string; action: string; environment: string; ambient: string; sfx: string; dialogue: string }
export type TextKey = keyof Scene | 'negative';
export interface Shot extends Look, Scene { id: string; negative: string; image: string | null }
export type AssetType = 'character' | 'location' | 'prop';
export interface Asset { type: AssetType; tag: string; desc: string }
export interface Preset { id: string; name: string; blurb: string; look: Look; scene: Scene; img: string }

const P = (id: string, name: string, blurb: string, look: Look, scene: Scene): Preset => ({ id, name, blurb, look, scene, img: `${base}/refs/` + id + '.jpg' });
export const presets: readonly Preset[] = [
  P('melodrama', 'Korean Melodrama', 'Rain, warm lamps, held breath',
    { size: 'mcu', angle: 'eye', move: 'dolly-in', move2: 'handheld', camera: 'arri-alexa', lens: '50mm-cooke', focus: 'shallow', filter: 'promist-8', light: 'overcast-tungsten', stock: 'kodak-500t', aspect: '2.39:1', fps: 24, duration: 6 },
    { subject: 'a woman in her late 20s in a damp beige trench coat', prop: 'a warm ceramic mug', action: 'slowly wraps both hands around the mug and gazes toward the rain', environment: 'a dimly lit wooden cafe with rain streaking down the window panes', ambient: 'gentle rain on glass, quiet room tone', sfx: 'soft ceramic clink on wood', dialogue: '' }),
  P('scifi', 'Neon Sci-Fi', 'Wet streets, oval bokeh, haze',
    { size: 'ws', angle: 'eye', move: 'lateral', move2: 'none', camera: 'anamorphic-2x', lens: '35mm-ana', focus: 'shallow', filter: 'streak', light: 'neon-wet', stock: 'cinestill-800t', aspect: '2.39:1', fps: 24, duration: 6 },
    { subject: 'a lone courier in a translucent raincoat', prop: 'a glowing parcel', action: 'walks steadily through the crowd, holding the parcel close', environment: 'a narrow futuristic market street at night, steam rising, neon signs mirrored in puddles', ambient: 'rain, distant traffic hum', sfx: 'wet footsteps, buzzing neon', dialogue: '' }),
  P('epic', 'Large-Format Epic', 'Desert scale, low sun, dust',
    { size: 'ews', angle: 'eye', move: 'crane', move2: 'none', camera: 'imax-70mm', lens: '65mm-lf', focus: 'ultra-lf', filter: 'none', light: 'golden', stock: 'kodak-250d', aspect: '1.90:1', fps: 24, duration: 8 },
    { subject: 'a solitary traveler in a weathered sand-colored cloak', prop: '', action: 'stands on a dune crest as wind lifts the cloak', environment: 'an endless desert with a monumental stone ruin on the horizon', ambient: 'low wind across sand', sfx: 'fabric snapping in the wind', dialogue: '' }),
  P('product', 'Tech Product Hero', 'Macro metal, cyan edge light',
    { size: 'ecu', angle: 'low', move: 'lateral', move2: 'orbit', camera: 'red-vraptor', lens: '100mm-macro', focus: 'rack', filter: 'none', light: 'arch-rim', stock: 'clean-digital', aspect: '16:9', fps: 60, duration: 5 },
    { subject: 'an unbranded brushed-aluminum smart speaker', prop: '', action: 'catches a thin line of light that travels along its machined edge', environment: 'a dark matte studio with a faint reflective floor', ambient: 'deep sub-bass drone', sfx: 'precise metallic tick', dialogue: '' }),
  P('indie', '16mm Indie Nostalgia', 'Swirly bokeh, desk lamp, grain',
    { size: 'cu', angle: 'eye', move: 'handheld', move2: 'none', camera: '16mm-film', lens: '58mm-helios', focus: 'shallow', filter: 'glimmer', light: 'practical', stock: '16mm-grain', aspect: '1.66:1', fps: 24, duration: 6 },
    { subject: 'a middle-aged man in a faded corduroy shirt', prop: 'an old postcard', action: 'turns the postcard over and smiles faintly', environment: 'a cluttered study at night with a warm desk lamp and shelves of books', ambient: 'soft room tone, a clock ticking', sfx: 'paper rustle', dialogue: '' }),
  P('y2k', 'Y2K Found Footage', 'Camcorder flash, parking lot',
    { size: 'ms', angle: 'eye', move: 'whip-pan', move2: 'crash-zoom', camera: 'minidv-2000s', lens: 'camcorder-zoom', focus: 'deep', filter: 'none', light: 'on-camera', stock: 'minidv-color', aspect: '4:3', fps: 30, duration: 4 },
    { subject: 'a skateboarder in their 20s in a baggy hoodie', prop: 'a scuffed skateboard', action: 'lands a trick and grins at the camera', environment: 'an empty parking lot at night under a fluorescent canopy', ambient: 'night insects, camcorder motor hum', sfx: 'skateboard wheels cracking on concrete', dialogue: '' }),
];

export const models = [
  { id: 'veo', name: 'Veo 3.1', note: 'Natural prose with a separate audio line' },
  { id: 'kling', name: 'Kling 3.0 Omni', note: 'Camera trajectory tags and motion intensity' },
  { id: 'seedance', name: 'Seedance 2.5', note: 'Structured JSON with @tag bindings' },
  { id: 'runway', name: 'Runway Gen-4.5', note: 'Short prose, camera first' },
  { id: 'higgsfield', name: 'Higgsfield', note: 'Prose with @tags kept' },
  { id: 'still', name: 'Still frame', note: 'One frozen frame for image models, no motion or audio' },
] as const;
export type ModelId = (typeof models)[number]['id'];
