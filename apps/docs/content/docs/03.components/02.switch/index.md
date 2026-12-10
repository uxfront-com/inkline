---
title: Switch
description: Inkline's Switch in three pieces, the headless behavior, the recipes' look and the styled component they make, and which to use.
navigation:
  title: Overview
---

A switch lets people turn a setting on or off, like notifications or dark mode,
and the change takes effect right away. Inkline's Switch renders a native
`<input type="checkbox" role="switch">` inside a `<label>`, so a click anywhere
on its text flips it. Screen readers announce it as on or off. It's written once
and compiled to all seven frameworks, with the same props in each.

The Switch comes in three pieces, and each one has a page in this section. The
headless Switch is its behavior, the Switch recipes are its look and the styled
Switch is the two together. This page shows how they fit, and helps you pick the
one you need.

Here's the styled Switch, in each of its states:

::inkline-example{example="switch/SwitchStates" title="Switch states" :height="338"}
::

## At a glance

| Aspect   | Switch                                                                                                                               |
| -------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| Styled   | [`ISwitch`](/docs/components/switch/styled), from `@inkline/<framework>`                                                             |
| Headless | [`ISwitchBase`, `ISwitchControlBase` and `ISwitchLabelBase`](/docs/components/switch/headless), from `@inkline/<framework>/headless` |
| Recipes  | [`useSwitchRecipe()` and `useSwitchFieldRecipe()`](/docs/components/switch/recipe), from `@inkline/theme`                            |
| Element  | `<input type="checkbox" role="switch">` inside a `<label>`                                                                           |
| Keyboard | The `Space` and `Enter` keys flip it                                                                                                 |
| Colors   | `neutral`, the default, `light` and `dark`                                                                                           |
| Sizes    | `xs`, `sm`, `md`, the default, `lg` and `xl`                                                                                         |
| States   | Off, on, disabled, read-only and invalid                                                                                             |
| Standard | [Open Components Switch](https://opencomponents.dev/docs/components/switch)                                                          |

## How it fits together

A switch is two things: what it does and how it looks. Inkline builds each one
apart from the other. What it does is a headless component, and how it looks is
a pair of [Styleframe recipes](https://styleframe.dev/docs/api/recipes). Put the
two together and you get the styled Switch:

::component-pieces{headless="ISwitchBase, ISwitchControlBase and ISwitchLabelBase" recipe="useSwitchRecipe() and useSwitchFieldRecipe()" styled="ISwitch"}
#headless
A native switch with its states, its ARIA and its keyboard, in a label that names it. Its only class is `switch-label`, on the text.

#recipe
The classes of every color and size, with each state styled. It has no markup.

#styled
The headless Switch with the recipes' classes. It's the one you use as it comes.
::

The headless Switch is three parts: the `<label>`, the native `<input>` inside
it and the text that names it. The Switch has two recipes, one for each element
it styles: one lays out the `<label>` and its text, and the other lays the
`<input>` over the track and draws the track and the thumb.

The styled Switch renders the three headless parts and hands them the classes
the recipes pick for your color and size, along with every prop you pass. It
renders the track and its thumb after the `<input>`, hidden from assistive
technology. It adds four things: the `color` and `size` props, with `neutral`
and `md` as their defaults, the `label` prop, `data-size` on its `<label>` and a
rule that hides the empty text of a switch with no visible label, so it leaves
no gap.

So what's true of a piece is true of the Switch it's part of:

- **What the headless Switch does, the styled Switch does.** They share their
  props, their `checked` binding and every accessibility behavior under
  [What's built in](/docs/components/switch/styled#whats-built-in).
- **What the recipes style, the styled Switch shows.** Every color, size and
  state you see on the [styled page](/docs/components/switch/styled#examples) is
  a class the recipes wrote, so markup with those classes looks the same.
- **You can put the two together yourself.** Give the headless Switch the
  classes of recipes you've changed, and you have a styled Switch of your own.
  [Use it with `ISwitchBase`](/docs/components/switch/recipe#use-it-with-iswitchbase)
  shows how.

## Which one to use

We recommend the styled Switch. The other two are for the cases it doesn't
cover:

| You want                                                    | Use                                              | You bring                   | Page                                                                                |
| ----------------------------------------------------------- | ------------------------------------------------ | --------------------------- | ----------------------------------------------------------------------------------- |
| A Switch that works and looks right as it comes             | `ISwitch`                                        | Your label and your state   | [Styled](/docs/components/switch/styled)                                            |
| The Switch's behavior under a design of your own            | `ISwitchBase` and its parts                      | All of the CSS              | [Headless](/docs/components/switch/headless)                                        |
| The Switch's look on markup that isn't an Inkline component | `useSwitchRecipe()` and `useSwitchFieldRecipe()` | The markup and the behavior | [Recipe](/docs/components/switch/recipe)                                            |
| The Switch's behavior with recipes you've changed           | Both                                             | The recipes' options        | [Use it with `ISwitchBase`](/docs/components/switch/recipe#use-it-with-iswitchbase) |

Two cases look like they need more than `ISwitch`, and don't:

- **Other colors, spacing or radii.** Keep `ISwitch` and change the design
  tokens its styles read, as [Theming](/docs/getting-started/theming) shows.
- **A change to one switch, or to the switches in one part of your app.** Keep
  `ISwitch` and write CSS for its class and its attributes, as
  [Style it from your CSS](/docs/components/switch/styled#style-it-from-your-css)
  shows.

Pick the headless Switch when your design shares nothing with Inkline's default
look, and the recipes when the markup isn't an Inkline component, like a switch
a server template renders.
