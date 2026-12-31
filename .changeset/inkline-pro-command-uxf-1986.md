---
"inkline": minor
---

Add the components of Inkline Pro to `inkline add` and `inkline diff`, with your license key in the `INKLINE_PRO_KEY` environment variable. A name your `@inkline/<framework>` package doesn't have used to fail right away, and is now read from `https://pro.inkline.io`, at the version of the `@inkline-pro/<framework>` package in your project. Free components still need no key and no network. When a key is refused, its year of updates has ended, a component came out after that year, Inkline Pro has the component for another version of the package or keys can't be checked, the message says which one it is and what to do next. Neither command prints your key or writes it to a file.
