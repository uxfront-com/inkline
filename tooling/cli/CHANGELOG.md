# inkline

## 3.0.0

### Major Changes

- 80c095a: Replace the command of the Vue-only Inkline with one for all seven frameworks. `inkline add button` copies the styled Button and its recipe file from the `@inkline/<framework>` package your project has into `src/inkline/`, and `inkline diff button` shows what differs from that package after an update. Neither asks a question, and both exit with 2 when a file differs, so a script can tell. **Breaking:** `inkline init` and `inkline generate` are gone, and both now print how to run them with version 2, like `npx inkline@2 init`. Pin `inkline@2` if your project still uses them.
