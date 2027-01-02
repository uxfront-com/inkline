---
title: Avatar
description: Inkline's Avatar in three pieces, the headless behavior, the recipe's look and the styled component they make, and which to use.
navigation:
  title: Overview
  category: Data display
---

An avatar shows people who's behind a comment, a message or an account, with a photo,
their initials or an icon. Photos go missing, and a broken image tells nobody who it is.

Inkline's Avatar keeps the initials under the photo, so there's something to show when
the photo is slow, fails or is taken away. It has one name for screen readers, and a
status that people can read by its shape as well as its color. It's written once and
compiled to all seven frameworks, with the same props in each.

The Avatar comes in three pieces, and each one has a page in this section. The headless
Avatar is its behavior, the Avatar recipe is its look and the styled Avatar is the two
together. This page shows how they fit, and helps you pick the one you need.

Here's the styled Avatar with a photo, with a photo that fails, with initials alone and
with neither:

::inkline-example{example="avatar/AvatarFallback" title="A photo, a photo that fails, initials and the icon" :height="80"}
::

## At a glance

| Aspect   | Avatar                                                                              |
| -------- | ----------------------------------------------------------------------------------- |
| Styled   | [`IAvatar`](/docs/components/avatar/styled), which you copy into your project       |
| Headless | [`IAvatarBase`](/docs/components/avatar/headless), from `@inkline/<framework>`      |
| Recipe   | [`useAvatarRecipe()`](/docs/components/avatar/recipe), from `@inkline/theme`        |
| Element  | A `<span>`, one image with one name, or hidden from screen readers when it has none |
| Keyboard | None. A link or a button goes around it                                             |
| Colors   | `primary`, `light`, `dark` and `neutral`, the default                               |
| Variants | `solid` and `soft`, the default                                                     |
| Shapes   | `circle`, the default, and `square`                                                 |
| Sizes    | `xs`, `sm`, `md`, the default, `lg` and `xl`                                        |
| Statuses | `online`, `away`, `busy` and `offline`, with none by default                        |
| States   | The photo loading, loaded or failed, and no photo                                   |
| Standard | [Open Components Avatar](https://opencomponents.dev/docs/components/avatar)         |

## How it fits together

An avatar is two things: what it does and how it looks. Inkline builds each one apart
from the other. What it does is a headless component, and how it looks is a
[Styleframe recipe](https://styleframe.dev/docs/api/recipes). Put them together and you
get the styled Avatar:

::component-pieces{headless="IAvatarBase" recipe="useAvatarRecipe()" styled="IAvatar"}
#headless
The photo over the initials, the one name, the status and the watch for a photo that fails. It has no classes.

#recipe
The classes of every color, variant, shape and size, and the look of each part. It has no markup.

#styled
The headless Avatar with the recipe's classes. It's the one you copy into your project.
::

The styled Avatar renders the headless Avatar and hands it the classes the recipe picks
for your color, variant, shape and size, along with the photo, the name and the status.
It sets the defaults, and marks the size in effect with `data-size`.

Every Inkline component is built this way, and
[Component pieces](/docs/getting-started/component-pieces) says what follows from it.

## Which one to use

We recommend the styled Avatar. The other two are for the cases it doesn't cover:

| You want                                                    | Use                 | You bring                             | Page                                                                                |
| ----------------------------------------------------------- | ------------------- | ------------------------------------- | ----------------------------------------------------------------------------------- |
| An Avatar that works and looks right as it comes            | `IAvatar`           | The photo, the name and the initials  | [Styled](/docs/components/avatar/styled)                                            |
| The Avatar's behavior under a design of your own            | `IAvatarBase`       | All of the CSS                        | [Headless](/docs/components/avatar/headless)                                        |
| The Avatar's look on markup that isn't an Inkline component | `useAvatarRecipe()` | The markup, the name and the fallback | [Recipe](/docs/components/avatar/recipe)                                            |
| The Avatar's behavior with a recipe you've changed          | All three           | The recipe's options                  | [Use it with `IAvatarBase`](/docs/components/avatar/recipe#use-it-with-iavatarbase) |

Some changes look like they need more than `IAvatar`, and don't, like other colors or
CSS for one part of your app.
[Component pieces](/docs/getting-started/component-pieces#when-the-styled-component-is-enough)
lists them.
