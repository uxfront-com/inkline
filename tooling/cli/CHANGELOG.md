# inkline

## 3.1.0

### Minor Changes

- e7fa64b: Add the components of Inkline Pro to `inkline add` and `inkline diff`, with your license key in the `INKLINE_PRO_KEY` environment variable. A name your `@inkline/<framework>` package doesn't have used to fail right away, and is now read from `https://pro.inkline.io`, at the version of the `@inkline-pro/<framework>` package in your project. Free components still need no key and no network. When a key is refused, its year of updates has ended, a component came out after that year, Inkline Pro has the component for another version of the package or keys can't be checked, the message says which one it is and what to do next. Neither command prints your key or writes it to a file.

## 3.0.0

### Major Changes

- 80c095a: Replace the command of the Vue-only Inkline with one for all seven frameworks. `inkline add button` copies the styled Button and its recipe file from the `@inkline/<framework>` package your project has into `src/inkline/`, and `inkline diff button` shows what differs from that package after an update. Neither asks a question, and both exit with 2 when a file differs, so a script can tell. **Breaking:** `inkline init` and `inkline generate` are gone, and both now print how to run them with version 2, like `npx inkline@2 init`. Pin `inkline@2` if your project still uses them.
