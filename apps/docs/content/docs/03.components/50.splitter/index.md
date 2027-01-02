---
title: Splitter
description: Inkline's Splitter in three pieces, the headless behavior, the recipe's look and the styled component they make, and which to use.
navigation:
  title: Overview
  category: Layout
---

A splitter lets people give more room to the panel they're working in, like a list of files beside the
open file. Many of them work with a mouse and nothing else. The line is too thin to hit, the drag stops
over an `<iframe>`, and people who use a screen reader can't move it at all.

Inkline's Splitter has a handle people can drag, move with the arrow keys or press for two buttons. It
can fold a panel away and bring it back, and it stacks the panels when there's no room for both. It's
written once and compiled to all seven frameworks, with the same props in each. On Astro it's two panels
at a fixed size, with no handle.

The Splitter comes in three pieces, and each one has a page in this section. The headless Splitter is its
behavior, the Splitter recipe is its look and the styled Splitter is the two together. This page shows
how they fit, and helps you pick the one you need.

Here's the styled Splitter, with a file list beside its text:

::inkline-example{example="splitter/SplitterPlayground" title="A file list beside its text in a Splitter" :height="352"}
::

## At a glance

| Aspect      | Splitter                                                                                                      |
| ----------- | ------------------------------------------------------------------------------------------------------------- |
| Styled      | [`ISplitter`](/docs/components/splitter/styled), which you copy into your project                             |
| Headless    | [`ISplitterBase`](/docs/components/splitter/headless), from `@inkline/<framework>`                            |
| Recipe      | [`useSplitterRecipe()`](/docs/components/splitter/recipe), from `@inkline/theme`                              |
| Element     | A `<div>` with two panels and a handle between them, which holds a native `<input type="range">`              |
| Keyboard    | `Tab` goes to the handle. The arrow keys, `Page Up`, `Page Down`, `Home` and `End` move it, and `Enter` folds |
| Value       | The start panel's share of the room, in percent                                                               |
| Orientation | `horizontal`, the default, for panels side by side, and `vertical` for one over the other                     |
| Colors      | `neutral`, the default, `light` and `dark`                                                                    |
| States      | Hovered, dragged, focused, folded, stacked, and a button that can't go further                                |
| Standard    | [Open Components Splitter](https://opencomponents.dev/docs/components/splitter)                               |

## How it fits together

A splitter is two things, what it does and how it looks, and Inkline builds each one apart from the
other. What it does is a headless component, with the panels, the handle and the two buttons in its
markup. How it looks is a [Styleframe recipe](https://styleframe.dev/docs/api/recipes) that styles every
part and lays the panels out.

Put the two together and you get the styled Splitter:

::component-pieces{headless="ISplitterBase" recipe="useSplitterRecipe()" styled="ISplitter"}
#headless
The panels, the handle, the drag, the keys, the two buttons and what screen readers hear. It has no classes, and it leaves the layout to your CSS.

#recipe
The classes of every color, with each part styled and the panels sized, folded and stacked. It has no markup.

#styled
The headless Splitter with the recipe's classes. It's the one you copy into your project.
::

The styled Splitter renders the headless one and hands it the classes the recipe picks for your color,
along with every prop you pass. It adds the `color` prop.

Every Inkline component is built this way, and
[Component pieces](/docs/getting-started/component-pieces) says what follows from it.

## Which one to use

We recommend the styled Splitter. The other two are for the cases it doesn't cover:

| You want                                                      | Use                                       | You bring                               | Page                                                                                      |
| ------------------------------------------------------------- | ----------------------------------------- | --------------------------------------- | ----------------------------------------------------------------------------------------- |
| A Splitter that works and looks right as it comes             | `ISplitter`                               | Your two panels and a label             | [Styled](/docs/components/splitter/styled)                                                |
| The Splitter's behavior under a design of your own            | `ISplitterBase`                           | All of the CSS                          | [Headless](/docs/components/splitter/headless)                                            |
| The Splitter's look on markup that isn't an Inkline component | `useSplitterRecipe()`                     | The markup, and a script for the handle | [Recipe](/docs/components/splitter/recipe)                                                |
| The Splitter's behavior with a recipe you've changed          | `ISplitterBase` and `useSplitterRecipe()` | The recipe's options                    | [Use it with `ISplitterBase`](/docs/components/splitter/recipe#use-it-with-isplitterbase) |

Some changes look like they need more than `ISplitter`, and don't, like other colors or CSS for one part
of your app.
[Component pieces](/docs/getting-started/component-pieces#when-the-styled-component-is-enough) lists
them.

Many layouts need no handle, or another component:

| What people need                                         | Use                                                 |
| -------------------------------------------------------- | --------------------------------------------------- |
| Two panels at once, at a size that depends on the person | The Splitter                                        |
| Two parts of a page, with content you know               | A layout from a class of yours, at a size that fits |
| A menu out of the way, or back                           | A [Sidebar](/docs/components/sidebar), which folds  |
| To open something, finish and close it                   | A [Drawer](/docs/components/drawer)                 |
| One part at a time                                       | [Tabs](/docs/components/tabs)                       |

The standard has the reasons, under
[When to use one](https://opencomponents.dev/docs/components/splitter/ux#when-to-use-one).
