---
"@inkline/qwik": patch
---

Fix the type error that stopped a Qwik app from building with `IList` copied in by `npx inkline add list`. `tsc` reported `TS2322` in the copied `IList.tsx`, since the `ref` it passes on was typed for an `<ol>` alone, and `IListBase` renders an `<ol>` or a `<ul>`. Now `IList`, from `./styled` too, takes the attributes and the `ref` of both, and the app type-checks.
