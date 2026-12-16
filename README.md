# CinePrompt Studio

Build prompts for AI video models by choosing from pictures. Every shot size, angle, movement, camera, lens, focus, filter, light and film stock has its own reference picture, so you can see what a choice does before you use it.

**[Try it in your browser](https://satyajitrajen.github.io/cineprompt-studio/)**

![Demo: pick a look, compare lenses, preview camera moves, fix a clash and copy the prompt](docs/demo.gif)

[Watch it as a sharper video (MP4)](docs/demo.mp4)

## What it does
- Writes prompts for Veo 3.1, Kling 3.0 Omni, Seedance 2.5, Runway Gen-4.5 and Higgsfield, plus still frames.
- Warns when settings clash, such as anamorphic streaks on a spherical lens, and offers a fix.
- Splits a script into shots.
- Keeps characters, places and props in a vault, so you can reuse them with an `@tag`.
- Exports a project as JSON, CSV or a printable shot list.

Projects are saved in your browser. There is no account, no server storage and no API key. The app writes prompts; it does not generate video.

![The light picker, with a picture for each lighting style](docs/picker.jpg)

## Run it
You need Node.js 22.12 or newer. The first build also needs internet access, to download the fonts.

1. `npm install`
2. `npm run build`
3. `npm start`, then open http://localhost:4174

Use `npm run dev` while changing code.

Every push to `main` is tested and published to GitHub Pages by `.github/workflows/pages.yml`.

## Where things are
- `lib/data.ts`: cameras, lenses, lights, film stocks and director looks
- `lib/engine.ts`: prompts for each model, conflict rules, script splitter
- `lib/limits.ts`: field limits and checks
- `components/`: screens
- `public/refs/`: reference pictures, named by setting and option, such as `lens-14mm.jpg`

## Contribute
Issues and pull requests are welcome. To add an option, add it to `lib/data.ts` and put its picture (about 16:10) in `public/refs/`. A test fails if an option has no picture. Before opening a pull request, run `npm test`, `npm run typecheck` and `npm run build`.

## Pictures and names
The reference pictures were made with ChatGPT. They show AI interpretations of each look, not test footage from the named equipment, and the people in them are fictional. Camera, lens, film and model names belong to their owners; this project is not affiliated with them.

## License
[MIT](LICENSE)
