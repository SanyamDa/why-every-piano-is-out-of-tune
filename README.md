# Why every piano is slightly out of tune on purpose

An interactive explainer, laid out as a small dark museum. The main exhibit is a brass ring made of twelve musical steps that should bring you back to the note you started on. They overshoot, and the ring won't close. You decide how to force it shut, then hear and see who pays for it.

**Play it:** https://sanyamda.github.io/why-every-piano-is-out-of-tune/

You don't need to read music. The page is silent until you press a sound button, and everything you can hear is also drawn.

## What's inside

- **The ring that will not close** (the main interactive). Narrow all twelve steps together, or one at a time. However you close the ring, the average "major third" ends up out by the same amount.
- **Two strings, one slightly off:** turn a tuning pin and watch, count and hear the beats.
- **One chord, three tunings:** the same chord in two older tunings and the modern one, including the "wolf" that older tunings had to hide.
- **A string that is partly a rod:** the second reason pianos are off, which comes from the steel. It starts with a prediction.
- **Two grand pianos, tuned by ear:** measurements from the 1800s.

All the objects are drawn in code, and all the sound is synthesised in the browser. There are no image or audio files.

## Built with

- Plain HTML, CSS and JavaScript, with the Web Audio API for sound. No frameworks, libraries or build step.
- Fonts: [Bodoni Moda](https://fonts.google.com/specimen/Bodoni+Moda) and [Work Sans](https://fonts.google.com/specimen/Work+Sans), from Google Fonts (SIL Open Font License).
- Written with help from Claude, Anthropic's AI assistant.

## How to run it

Open `index.html` in a browser. Or serve the folder locally:

```bash
python3 -m http.server 8000
```

Then go to http://localhost:8000.

## Files

| File | What it does |
|---|---|
| `index.html` | The page and all its text |
| `styles.css` | The museum look |
| `model.js` | The tuning arithmetic, beats and stiff strings |
| `audio.js` | The sound: one chord or pair at a time, with a stop and a volume control |
| `draw.js` | The brass, steel, wood and felt |
| `main.js` | The exhibits and their controls |
| `FACTS.md` | Every claim on the page and its source |

## Credits and sources

Every claim on the page is sourced in [`FACTS.md`](FACTS.md), which also says which papers were read only as abstracts. The sources are listed at the bottom of the page too. The main ones:

- D. J. Benson, *Music: A Mathematical Offering*
- H. Helmholtz, *On the Sensations of Tone*, with A. J. Ellis's appendix
- H. Hinrichsen (2012), "Entropy-based tuning of musical instruments"
- R. W. Young (1952) and H. Fletcher (1964), on stiff piano strings, *Journal of the Acoustical Society of America*

## License

[MIT](LICENSE)
