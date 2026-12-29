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

Add `IChatMessage`, from `./styled`, which `npx inkline add chat-message` copies into your project, and its base, `IChatMessageBase`, from `.`, as the Open Components Chat Message does. It's one message in a conversation, between people or with an assistant: `author` in a real heading, what it says in the default slot, a picture in `avatar`, where screen readers skip it, and Buttons in `actions`. `status` shows a word for a reply that's waiting, streaming, stopped or failed. With `announce="status"`, screen readers hear that a reply is on its way and how it ended, once each, and with `announce="message"` they hear a finished one read out. The pieces of a streamed reply are never announced. On Astro, it says nothing, since that package runs no code in the page. It never moves focus, and it can take focus from your code, for when "Try again" goes. In `@inkline/theme`, `useChatMessageRecipe()` now styles all of its parts, with `--chat-message--` tokens to restyle them with one class. In `useChatMessageContentRecipe()`, two pairs have a new fill: `outline` with `light` is white and `outline` with `dark` is `gray-900`, in both color modes, since their text couldn't be read on a page of the other mode. A polite `IAlert` and `IEmptyState` no longer read out what's folded away in a closed `<details>`.
