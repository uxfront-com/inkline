---
title: Tag Group
description: Inkline's Tag Group in three pieces, the headless list, the recipe's look and the styled component they make, and which one to use.
navigation:
  title: Overview
  category: Data display
---

A tag group holds the tags that belong together, like an issue's labels, a post's
topics or the filters on a search. People scan them, follow them and clear them one by
one.

Inkline's Tag Group is a named list of Inkline's own Tags, so screen readers say what
the tags are and how many there are. It wraps onto as many rows as it needs, with rows
far enough apart that a thumb doesn't land on the tag below. When a tag is removed, it
moves focus to the next one and says what went, so keyboard users stay in place. It's
written once and compiled to all seven frameworks, with the same props in each.

The Tag Group comes in three pieces, and each one has a page in this section. The
headless Tag Group is its list and its behavior, the Tag Group recipe is its look and
the styled Tag Group is the two together. This page shows how they fit, and helps you
pick the one you need.

Here's the styled Tag Group, as filters that people remove, with Reset to bring them
back:

::inkline-example{example="tag-group/TagGroupRemove" title="Filters that people remove" :height="61" :height-narrow="121"}
::

## At a glance

| Aspect   | Tag Group                                                                                    |
| -------- | -------------------------------------------------------------------------------------------- |
| Styled   | [`ITagGroup`](/docs/components/tag-group/styled), which you copy into your project           |
| Headless | [`ITagGroupBase`](/docs/components/tag-group/headless), from `@inkline/<framework>`          |
| Recipe   | [`useTagGroupRecipe()`](/docs/components/tag-group/recipe), from `@inkline/theme`            |
| Element  | A `<div>`, with a named `<ul>` and an `<li>` per tag, or an empty state when there are none  |
| Tags     | Inkline's [Tag](/docs/components/tag), one in each `<li>`                                    |
| Keyboard | None of its own. `Tab` reaches each tag's link and remove button in turn, with no arrow keys |
| Sizes    | `xs`, `sm`, `md`, the default, `lg` and `xl`                                                 |
| States   | Removable, disabled, read-only and empty                                                     |
| Standard | [Open Components Tag Group](https://opencomponents.dev/docs/components/tag-group)            |

## How it fits together

A tag group is two things: its list, with what happens when a tag goes, and how it
looks. Inkline builds each one apart from the other. Its list is a headless component,
and how it looks is a [Styleframe recipe](https://styleframe.dev/docs/api/recipes). Put
them together and you get the styled Tag Group:

::component-pieces{headless="ITagGroupBase" recipe="useTagGroupRecipe()" styled="ITagGroup"}
#headless
The named list of headless Tags, the focus after a removal and the announcement. It has no classes.

#recipe
The space between tags and rows at every size, and the empty state, from five tokens. It has no markup.

#styled
The headless Tag Group with the recipe's class and a styled Tag in each item. It's the one you copy into your project.
::

The styled Tag Group renders the headless Tag Group and hands it the class the recipe
picks for your size, along with every prop you pass. It puts a styled Tag in each item,
sets `md` as the default size and marks the size in effect with `data-size`.

The Tag Group doesn't remove a tag itself. A remove button fires `remove`, and your code
drops the tag from `tags`. The group then moves focus and announces what went. The
[styled Tag Group](/docs/components/tag-group/styled#remove-a-tag) shows how.

Every Inkline component is built this way, and
[Component pieces](/docs/getting-started/component-pieces) says what follows from
it.

## Which one to use

We recommend the styled Tag Group. The other two are for the cases it doesn't cover:

| You want                                                       | Use                   | You bring                           | Page                                                                                       |
| -------------------------------------------------------------- | --------------------- | ----------------------------------- | ------------------------------------------------------------------------------------------ |
| A Tag Group that works and looks right as it comes             | `ITagGroup`           | Its `tags`, a name and its `remove` | [Styled](/docs/components/tag-group/styled)                                                |
| The Tag Group's list and behavior under a design of your own   | `ITagGroupBase`       | All of the CSS                      | [Headless](/docs/components/tag-group/headless)                                            |
| The Tag Group's look on markup that isn't an Inkline component | `useTagGroupRecipe()` | The markup and the behavior         | [Recipe](/docs/components/tag-group/recipe)                                                |
| The Tag Group's list with a recipe you've changed              | All three             | The recipe's options                | [Use it with `ITagGroupBase`](/docs/components/tag-group/recipe#use-it-with-itaggroupbase) |

Some changes look like they need more than `ITagGroup`, and don't, like other colors or
CSS for one part of your app.
[Component pieces](/docs/getting-started/component-pieces#when-the-styled-component-is-enough)
lists them.
