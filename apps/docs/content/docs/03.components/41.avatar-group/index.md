---
title: Avatar Group
description: Inkline's Avatar Group in three pieces, the headless list, the recipe's look and the styled component they make, and which to use.
navigation:
  title: Overview
  category: Data display
---

An avatar group shows who's on a project, in a conversation or behind a review, in the
space of a few faces. When there are more people than room, a count like "+3" stands for
the rest.

Inkline's Avatar Group is a named list of Inkline's own Avatars, so screen readers say
who's there and how many show. The count opens the names of everyone else, by mouse,
touch or keyboard. When someone leaves with the keyboard focus on their face, focus
moves to the face now in their place. It's written once and compiled to all seven
frameworks, with the same props in each.

The Avatar Group comes in three pieces, and each one has a page in this section. The
headless Avatar Group is its list and its behavior, the Avatar Group recipe is its look
and the styled Avatar Group is the two together. This page shows how they fit, and helps
you pick the one you need.

Here's the styled Avatar Group in its five sizes, each with eight people in it:

::inkline-example{example="avatar-group/AvatarGroupSizes" title="The Avatar Group at each size" :height="304" :height-narrow="372"}
::

## At a glance

| Aspect   | Avatar Group                                                                                   |
| -------- | ---------------------------------------------------------------------------------------------- |
| Styled   | [`IAvatarGroup`](/docs/components/avatar-group/styled), which you copy into your project       |
| Headless | [`IAvatarGroupBase`](/docs/components/avatar-group/headless), from `@inkline/<framework>`      |
| Recipe   | [`useAvatarGroupRecipe()`](/docs/components/avatar-group/recipe), from `@inkline/theme`        |
| Element  | A `<div>`, with a named `<ul>`, an `<li>` per face and the count after the list                |
| Faces    | Inkline's [Avatar](/docs/components/avatar), one in each `<li>`, and the first is on top       |
| Count    | A button that opens a [Popover](/docs/components/popover) with the names, a link or plain text |
| Keyboard | `Tab` reaches each face that's a link, then the count. `Enter` or `Space` opens the names      |
| Shows    | 5 faces, until you set `max`                                                                   |
| Sizes    | `xs`, `sm`, `md`, the default, `lg` and `xl`                                                   |
| Looks    | The Avatar's: `color` is `neutral`, `variant` is `soft` and `shape` is `circle` by default     |
| States   | Everyone shows, some people are hidden, and the names are open                                 |
| Standard | [Open Components Avatar Group](https://opencomponents.dev/docs/components/avatar-group)        |

## How it fits together

An avatar group is two things: a list of people, with a way to reach the ones it hides,
and a row of overlapping faces. Inkline builds each one apart from the other. The list
is a headless component, and the row is a
[Styleframe recipe](https://styleframe.dev/docs/api/recipes). Put them together and you
get the styled Avatar Group:

::component-pieces{headless="IAvatarGroupBase" recipe="useAvatarGroupRecipe()" styled="IAvatarGroup"}
#headless
The named list of headless Avatars, the count, the names it opens and where focus goes
when someone leaves. It has no classes.

#recipe
The overlap at every size, the ring between faces, which one is on top and the count's
look. It has no markup.

#styled
The headless Avatar Group with the recipe's classes, a styled Avatar for each face and a
styled Popover for the names. It's the one you copy into your project.
::

The styled Avatar Group renders the headless Avatar Group and hands it the classes the
recipe picks for your size, along with every prop you pass. It gives each face the
group's size, shape, color and variant, so they overlap evenly. It sets every default
too, like `md` and `circle`.

The group doesn't change its people. You give it `people`, and it works out who shows
and what the count says.

Every Inkline component is built this way, and
[Component pieces](/docs/getting-started/component-pieces) says what follows from it.

## Which one to use

We recommend the styled Avatar Group. The other two are for the cases it doesn't cover:

| You want                                                     | Use                      | You bring                   | Page                                                                                                |
| ------------------------------------------------------------ | ------------------------ | --------------------------- | --------------------------------------------------------------------------------------------------- |
| An Avatar Group that works and looks right as it comes       | `IAvatarGroup`           | Its `people` and a name     | [Styled](/docs/components/avatar-group/styled)                                                      |
| The list, the count and the names under a design of your own | `IAvatarGroupBase`       | All of the CSS              | [Headless](/docs/components/avatar-group/headless)                                                  |
| The overlap on markup that isn't an Inkline component        | `useAvatarGroupRecipe()` | The markup and the behavior | [Recipe](/docs/components/avatar-group/recipe)                                                      |
| The Avatar Group's list with a recipe you've changed         | All three                | The recipe's options        | [Use it with `IAvatarGroupBase`](/docs/components/avatar-group/recipe#use-it-with-iavatargroupbase) |

Some changes look like they need more than `IAvatarGroup`, and don't, like other colors
or CSS for one part of your app.
[Component pieces](/docs/getting-started/component-pieces#when-the-styled-component-is-enough)
lists them.
