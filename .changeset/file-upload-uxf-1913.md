---
"@inkline/react": minor
"@inkline/vue": minor
"@inkline/svelte": minor
"@inkline/solid": minor
"@inkline/angular": minor
"@inkline/qwik": minor
"@inkline/astro": minor
"@inkline/theme": minor
---

Add `IFileUpload`, from `./styled`, which `npx inkline add file-upload` copies into your project, and its base, `IFileUploadBase`, from `.`, as the Open Components File Upload does. People choose files with a button, drop them on its area or paste them, and each file gets a row with its name, its size and a button that takes it out. `accept`, `maxSize` and `maxFiles` are its limits, and a message names each file it left out and why. `files` holds the list as plain data, typed `FileUploadItem`, so your app can start with files that are on your server, and set each one's `status`, `progress` and `error` as it sends them. `fileOf(id)`, from every package but Astro's, returns the browser's `File` for one people added. `remove`, `cancel` and `retry` each carry the file's id. A form sends the new files under `name`, and `labels`, typed `FileUploadLabels`, and `locale` set its language. Before the script runs, and always on Astro, it's the browser's own file field, which a form sends too. In `@inkline/theme`, `useFileUploadRecipe()` is new, with five sizes, three colors and two variants.
