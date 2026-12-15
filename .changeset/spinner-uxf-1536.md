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

feat(components): add the Spinner, and render it in the Button's loading state

`ISpinner`, from `./styled`, and `ISpinnerBase`, from `.`, render the Open Components Spinner: an
`<svg viewBox="0 0 16 16" aria-hidden="true">` with a `circle[data-slot=track]` and a
`path[data-slot=indicator]`, drawn in `currentColor`. They take no props. A class or an attribute
you pass lands on the `<svg>`. `ISpinner` adds the `spinner` class and the spinner circle recipe,
so it turns, pulses instead when someone prefers reduced motion, and is `1em` wide, the size of the
text around it.

Say what's loading in text beside it, like a status message: the Spinner itself says nothing.

`IButton` renders `ISpinner` while it's loading, and `IButtonBase` renders `ISpinnerBase`, in place
of a copy of the same markup. The Button's markup is the same, but for the classes on the
spinner's `<svg>`.

In `@inkline/theme`:

- `useSpinnerCircleRecipe()` adds the `--spinner--size` variable, `1em` by default, and its
  `inherit` size reads it, so a class on the spinner or around it sets another size.
- `useButtonRecipe()` hides a loading button's content and centers its spinner without a child
  combinator before the spinner, so they also match when a host element sits between the button
  and the spinner, as on Angular.
