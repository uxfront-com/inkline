---
"@inkline/qwik": patch
---

Fix `IFileUpload` and `IFileUploadBase` in a Qwik app, where they took no files. Choosing, dropping or pasting a file threw `added is not defined`, and no row appeared. Now each file gets its row, a form sends it, and `fileOf(id)` returns it.
