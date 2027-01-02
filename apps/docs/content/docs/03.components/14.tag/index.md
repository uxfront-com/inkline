---
title: Tag
description: Inkline's Tag in three pieces, the headless markup, the recipe's look and the styled component they make, and which one to use.
navigation:
  title: Overview
  category: Data display
---

A tag says what something is about, like a post's topic, an issue's label or a
filter on a list. People read it, follow it to a page about that topic, or remove
it.

Inkline's Tag is plain text until you give it a link or a remove button, and then
each one is a real `<a>` or `<button>`, side by side. It names its remove button
after its label, like "Remove Bug", so screen reader and voice control users can tell
the buttons in a row apart. It's written once and compiled to all seven frameworks,
with the same props in each.

The Tag comes in three pieces, and each one has a page in this section. The
headless Tag is its markup, the Tag recipe is its look and the styled Tag is the
two together. This page shows how they fit, and helps you pick the one you need.

Here's the styled Tag, plain, as a link, removable, disabled and read-only:

::inkline-example{example="tag/TagStates" title="Tag states" :height="159" :height-narrow="331"}
::

## At a glance

| Aspect   | Tag                                                                                                       |
| -------- | --------------------------------------------------------------------------------------------------------- |
| Styled   | [`ITag`](/docs/components/tag/styled), which you copy into your project                                   |
| Headless | [`ITagBase`](/docs/components/tag/headless), from `@inkline/<framework>`                                  |
| Recipe   | [`useTagRecipe()`](/docs/components/tag/recipe), from `@inkline/theme`                                    |
| Element  | A `<span>`, with an `<a href>` in its label when it has an `href`, and a `<button>` after it to remove it |
| Keyboard | None of its own. `Tab` reaches its link, then its remove button                                           |
| Sizes    | `xs`, `sm`, `md`, the default, `lg` and `xl`                                                              |
| States   | Hover and focus, from its link and its remove button, then disabled and read-only                         |
| Standard | [Open Components Tag](https://opencomponents.dev/docs/components/tag)                                     |

## How it fits together

A tag is two things: its markup and how it looks. Inkline builds each one apart
from the other. Its markup is a headless component, and how it looks is a
[Styleframe recipe](https://styleframe.dev/docs/api/recipes). Put them together and
you get the styled Tag:

::component-pieces{headless="ITagBase" recipe="useTagRecipe()" styled="ITag"}
#headless
The label, its link and the named remove button, with the `remove` event. It has no classes.

#recipe
The classes of every size, the hit areas and each state, from eleven tokens. It has no markup.

#styled
The headless Tag with the recipe's classes. It's the one you copy into your project.
::

The styled Tag renders the headless Tag and hands it the classes the recipe picks
for your size, along with every prop you pass. It sets `md` as the default size and
marks the size in effect with `data-size`.

The Tag doesn't remove itself. Its remove button fires `remove`, on the styled and
the headless Tag alike, and your code takes the tag away and moves focus. The
[styled Tag](/docs/components/tag/styled#remove-a-tag) shows how.

Every Inkline component is built this way, and
[Component pieces](/docs/getting-started/component-pieces) says what follows from
it.

## Which one to use

We recommend the styled Tag. The other two are for the cases it doesn't cover:

| You want                                                 | Use              | You bring                   | Page                                                                       |
| -------------------------------------------------------- | ---------------- | --------------------------- | -------------------------------------------------------------------------- |
| A Tag that works and looks right as it comes             | `ITag`           | Its label, and its `remove` | [Styled](/docs/components/tag/styled)                                      |
| The Tag's markup under a design of your own              | `ITagBase`       | All of the CSS              | [Headless](/docs/components/tag/headless)                                  |
| The Tag's look on markup that isn't an Inkline component | `useTagRecipe()` | The markup and the button   | [Recipe](/docs/components/tag/recipe)                                      |
| The Tag's markup with a recipe you've changed            | All three        | The recipe's options        | [Use it with `ITagBase`](/docs/components/tag/recipe#use-it-with-itagbase) |

Some changes look like they need more than `ITag`, and don't, like other colors or
CSS for one part of your app.
[Component pieces](/docs/getting-started/component-pieces#when-the-styled-component-is-enough)
lists them.
