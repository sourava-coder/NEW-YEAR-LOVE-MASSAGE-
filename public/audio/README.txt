# Custom Audio Assets (Optional)

The Golden Journey already includes a built-in Web Audio API synthesizer that
generates delicate luxury typing sounds, golden sparkle chimes, realistic
scratching noise, six distinct rocket launch whooshes, firework bursts, and an
optional soft ambient music loop — with zero external files required.

If you'd like to use your own MP3 audio files instead, drop them in this folder:
- `bg-music.mp3`   — Soft romantic instrumental background loop
- `typing.mp3`     — Subtle typewriter click sound
- `sparkle.mp3`    — Golden sparkle chime
- `scratch.mp3`    — Soft metallic scratch loop
- `rocket.mp3`     — Rocket launch whoosh
- `firework.mp3`   — Firework burst

Then update the corresponding paths and set `useCustomFiles: true` inside
`src/config/surpriseConfig.js`. If any file is missing, the app automatically
falls back to its built-in Web Audio synthesizer so nothing ever breaks.
