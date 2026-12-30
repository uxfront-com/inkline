---
"@inkline/qwik": patch
---

Type the attributes `IList` takes by both elements it can render, the `<ol>` and the `<ul>`. Before, they were typed by the `<ol>` alone and the headless List took both, so the `IList.tsx` that `npx inkline add list` copies into a project failed the type check with `TS2322`. Now it type-checks.
