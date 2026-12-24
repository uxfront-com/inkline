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

Bring `IFieldGroup` and `useFieldGroupRecipe()` to the Open Components Field Group. The seams now hold on right-to-left pages, around a wrapper like a Field, and around a control that's `hidden`, where corners stayed round in the middle or square at the ends. Every control keeps its four borders and overlaps its neighbor by 1px, so nothing covers a focus ring or an error's border, and a popover, menu or tooltip in the group keeps its own look. Name the group with `label` or `ariaLabelledby`, which give it `role="group"`, and describe it with `ariaDescribedby`. If you wrapped the group in an element with `role="group"`, drop that wrapper when you add `label`, or screen readers announce two groups. The new `responsive` orientation is a column under `40rem` and a row from there up, and the root carries `data-orientation` and `data-block`. Three things look different in a group you already have. A visible line in the label's color separates two solid buttons, a thin band in the page's color runs around the focus ring, and a hovered control shows its border on all four sides. Set `--field-group--focus-band` when the group sits on another color. Badges join now, where they kept their own corners, and so do a Combobox and text in an element with `data-slot="text"`.
