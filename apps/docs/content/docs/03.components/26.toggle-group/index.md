---
title: Toggle Group
description: Inkline's Toggle Group in three pieces, the headless behavior, the recipes' look and the styled component, and which one to use.
navigation:
  title: Overview
  category: Actions
---

A toggle group lets people switch between a few short choices and see the effect at once,
like the view of a list or the style of a text. Many are rows of plain buttons, so
screen reader users never hear that picking Board turned List off, and nothing works until the
page's code runs. Inkline's Toggle Group keeps one on at a time as native radios, and any number
on with one prop.

It's written once and compiled to all seven frameworks, with the same props in each.

The Toggle Group comes in three pieces, and each one has a page in this section. The headless
Toggle Group is its behavior, the Toggle Group recipe is its look and the styled Toggle Group
is the two together. This page shows how they fit, and helps you pick the one you need.

Here's the styled Toggle Group with one on. Below it, three with several on show only their
icons:

::inkline-example{example="toggle-group/ToggleGroupIcons" title="A view, and a text's style in three sizes" :height="135" :height-narrow="197"}
::

## At a glance

| Aspect   | Toggle Group                                                                                                                                    |
| -------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| Styled   | [`IToggleGroup`](/docs/components/toggle-group/styled), which you copy into your project                                                        |
| Headless | [`IToggleGroupBase`, `IToggleGroupRadioBase` and `IToggleGroupButtonBase`](/docs/components/toggle-group/headless), from `@inkline/<framework>` |
| Recipe   | [`useToggleGroupRecipe()` and `useToggleGroupItemRecipe()`](/docs/components/toggle-group/recipe), from `@inkline/theme`                        |
| Element  | Native radios with one on, and `<button>`s with `aria-pressed` with several on                                                                  |
| Keyboard | The browser's own: the arrow keys between radios, and `Space` or `Enter` on a button                                                            |
| Variants | `solid`, the default, `outline` and `ghost`                                                                                                     |
| Colors   | `neutral`, the default, `light` and `dark`                                                                                                      |
| Sizes    | `sm`, `md`, the default, and `lg`                                                                                                               |
| States   | On, off and disabled                                                                                                                            |
| Standard | [Open Components Toggle Group](https://opencomponents.dev/docs/components/toggle-group)                                                         |

## How it fits together

A toggle group is two things: what it does and how it looks. Inkline builds each one apart
from the other. What it does is three headless components, and how it looks is a pair of
[Styleframe recipes](https://styleframe.dev/docs/api/recipes), one for the group and one for
its items. Put them together and you get the styled Toggle Group:

::component-pieces{headless="IToggleGroupBase" recipe="useToggleGroupRecipe()" styled="IToggleGroup"}
#headless
The group, its role and its name, with a radio or a button for each item in two more parts. It has no classes.

#recipe
The classes of the row or the column, and the space in it. A second recipe, `useToggleGroupItemRecipe()`, styles each item. They have no markup.

#styled
The headless parts with the classes of both recipes, from a list of options. It's the one you copy into your project.
::

The styled Toggle Group loops over your `options`, renders a headless item for each one and
gives it the classes the recipes pick for your color, variant and size. It adds the icons too,
and puts the first value back when a form resets.

Every Inkline component is built this way, and
[Component pieces](/docs/getting-started/component-pieces) says what follows from it.

## Which one to use

We recommend the styled Toggle Group. The other two are for the cases it doesn't cover:

| You want                                                          | Use                | You bring                           | Page                                                                                                |
| ----------------------------------------------------------------- | ------------------ | ----------------------------------- | --------------------------------------------------------------------------------------------------- |
| A toggle group that works and looks right as it comes             | `IToggleGroup`     | Its options, its name and its value | [Styled](/docs/components/toggle-group/styled)                                                      |
| The Toggle Group's behavior under a design of your own            | The headless parts | All of the CSS                      | [Headless](/docs/components/toggle-group/headless)                                                  |
| The Toggle Group's look on markup that isn't an Inkline component | Both recipes       | The markup and the behavior         | [Recipe](/docs/components/toggle-group/recipe)                                                      |
| The Toggle Group's behavior with recipes you've changed           | All of them        | The recipes' options                | [Use it with `IToggleGroupBase`](/docs/components/toggle-group/recipe#use-it-with-itogglegroupbase) |

Some changes look like they need more than `IToggleGroup`, and don't, like other colors or CSS
for one part of your app.
[Component pieces](/docs/getting-started/component-pieces#when-the-styled-component-is-enough)
lists them.

Some choices need another component:

| What people do                                | Use                                                                 |
| --------------------------------------------- | ------------------------------------------------------------------- |
| Switch a view, or turn formatting on and off  | The Toggle Group                                                    |
| Answer a form's question with one option      | The [Radio Group](/docs/components/radio-group)                     |
| Answer a form's question with several options | The [Checkbox Group](/docs/components/checkbox-group)               |
| Swap between panels of content                | [Tabs](/docs/components/tabs)                                       |
| Turn one setting on or off                    | The [Switch](/docs/components/switch)                               |
| Turn one action on or off, like Mute          | A [Button with `ariaPressed`](/docs/components/button/styled#props) |
| Pick one of many options                      | The [Select](/docs/components/select)                               |

The standard has the reasons, under
[Toggle Group or something else?](https://opencomponents.dev/docs/components/toggle-group/ux#toggle-group-or-something-else).
