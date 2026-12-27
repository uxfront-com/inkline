---
"inkline": minor
---

Add the components of Inkline Pro to `inkline add` and `inkline diff`, with your license key in the `INKLINE_PRO_KEY` environment variable. A name your `@inkline/<framework>` package doesn't have used to fail right away, and is now read from `https://pro.inkline.io`. Free components still need no key and no network. When a component needs an `@inkline-pro/*` package your project lacks, `inkline add` prints the registry setup for npm, pnpm, Yarn or Bun above the install line. Neither command prints your key or writes it to a file.
