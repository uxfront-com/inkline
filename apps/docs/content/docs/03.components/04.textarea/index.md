---
title: Textarea
description: Inkline's Textarea in three pieces, the headless behavior, the recipe's look and the styled component they make, and which to use.
navigation:
  title: Overview
---

A textarea lets people write more than one line, like a message, a comment or a
bio. Inkline's Textarea renders a native `<textarea>`, so typing, pasting,
undoing and spellchecking work as they do everywhere else.

Give it a `limit`,
and it counts what's left without cutting anyone off. Give it `autoGrow`, and it
grows with the text. It's written once and compiled to all seven frameworks,
with the same props in each.

The Textarea comes in three pieces, and each one has a page in this section. The
headless Textarea is its behavior, the Textarea recipe is its look and the
styled Textarea is the two together. This page shows how they fit, and helps you
pick the one you need.

Here's the styled Textarea with a limit of 160 characters, and the count under
its text:

::inkline-example{example="textarea/TextareaCount" title="A textarea with a character count" :height="187"}
::

## At a glance

| Aspect   | Textarea                                                                                                                                     |
| -------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| Styled   | [`ITextarea`](/docs/components/textarea/styled), from `@inkline/<framework>`                                                                 |
| Headless | [`ITextareaBase`, `ITextareaControlBase` and `ITextareaCountBase`](/docs/components/textarea/headless), from `@inkline/<framework>/headless` |
| Recipe   | [`useTextareaRecipe()`](/docs/components/textarea/recipe), from `@inkline/theme`                                                             |
| Element  | A native `<textarea>` inside a `<div>`, with a count after it when it has a `limit`                                                          |
| Keyboard | The browser's own: `Enter` starts a new line, and `Tab` moves focus on                                                                       |
| Variants | `default`, the default, `soft` and `ghost`                                                                                                   |
| Colors   | `neutral`, the default, `light` and `dark`                                                                                                   |
| Sizes    | `xs`, `sm`, `md`, the default, `lg` and `xl`                                                                                                 |
| Height   | 3 rows by default. People resize it on the block axis, or it grows with its text up to `maxRows`                                             |
| States   | Disabled, read-only, invalid and over its limit                                                                                              |
| Standard | [Open Components Textarea](https://opencomponents.dev/docs/components/textarea)                                                              |

## How it fits together

A textarea is two things: what it does and how it looks. Inkline builds each one
apart from the other. What it does is a headless component, and how it looks is
a [Styleframe recipe](https://styleframe.dev/docs/api/recipes). Put the two
together and you get the styled Textarea:

::component-pieces{headless="ITextareaBase, ITextareaControlBase and ITextareaCountBase" recipe="useTextareaRecipe()" styled="ITextarea"}
#headless
A native textarea with its states, its ARIA, its growing and its count. It has no classes.

#recipe
The classes of every color, variant and size, with each state styled. It has no markup.

#styled
The headless Textarea with the recipe's classes. It's the one you use as it comes.
::

The headless Textarea is three parts: a `<div>` that holds the others, the
native `<textarea>` and the count. The textarea is where the behavior lives. It
binds its text, counts it against the `limit` and grows it with `autoGrow`. The
count is a `<span>` that says how many characters are left, and tells screen
readers once people pause near the limit.

The styled Textarea renders the three headless parts and hands them the classes
the recipe picks for your color, variant and size, along with every prop you
pass. It adds three things: the `color`, `variant` and `size` props, with
`neutral`, `default` and `md` as their defaults, the count, wired to the
textarea by its `id`, and data attributes on its root that show its size, its
rows, its limit and whether it grows.

So what's true of a piece is true of the Textarea it's part of:

- **What the headless Textarea does, the styled Textarea does.** They share
  their props, their `value` binding and every accessibility behavior under
  [What's built in](/docs/components/textarea/styled#whats-built-in).
- **What the recipe styles, the styled Textarea shows.** Every variant, color,
  size and state you see on the
  [styled page](/docs/components/textarea/styled#examples) is a class the recipe
  wrote, so markup with those classes looks the same.
- **You can put the two together yourself.** Give the headless Textarea the
  classes of a recipe you've changed, and you have a styled Textarea of your
  own.
  [Use it with `ITextareaBase`](/docs/components/textarea/recipe#use-it-with-itextareabase)
  shows how.

## Which one to use

We recommend the styled Textarea. The other two are for the cases it doesn't
cover:

| You want                                                      | Use                           | You bring                   | Page                                                                                      |
| ------------------------------------------------------------- | ----------------------------- | --------------------------- | ----------------------------------------------------------------------------------------- |
| A Textarea that works and looks right as it comes             | `ITextarea`                   | Your label and your state   | [Styled](/docs/components/textarea/styled)                                                |
| The Textarea's behavior under a design of your own            | `ITextareaBase` and its parts | All of the CSS              | [Headless](/docs/components/textarea/headless)                                            |
| The Textarea's look on markup that isn't an Inkline component | `useTextareaRecipe()`         | The markup and the behavior | [Recipe](/docs/components/textarea/recipe)                                                |
| The Textarea's behavior with a recipe you've changed          | Both                          | The recipe's options        | [Use it with `ITextareaBase`](/docs/components/textarea/recipe#use-it-with-itextareabase) |

Two cases look like they need more than `ITextarea`, and don't:

- **Other colors, spacing or radii.** Keep `ITextarea` and change the design
  tokens its styles read, as [Theming](/docs/getting-started/theming) shows.
- **A change to one textarea, or to the textareas in one part of your app.**
  Keep `ITextarea` and write CSS for its class and its attributes, as
  [Style it from your CSS](/docs/components/textarea/styled#style-it-from-your-css)
  shows.

Pick the headless Textarea when your design shares nothing with Inkline's
default look, and the recipe when the markup isn't an Inkline component, like a
textarea a server template renders.

The Input, `IInput`, still renders a `<textarea>` when its `type` is
`"textarea"`, styled with the [Input recipe](/docs/components/input/recipe). That keeps working for now, and
`ITextarea` replaces it. A new form uses `ITextarea`.
