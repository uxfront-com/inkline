---
title: Stepper
description: Inkline's Stepper in three pieces, the headless steps, the recipe's look and the styled component they make, and which to use.
navigation:
  title: Overview
  category: Navigation
---

A stepper shows people which step of a longer task they're on, what's done and what's left. In
a checkout, it also takes them back to a step they've already reached.

Inkline's Stepper renders the steps as an ordered list with a name. It says each step's state in
words, so people who can't see the marks get the same. On a phone it fits the marks in one row,
and one press opens every name. It's written once and compiled to all seven frameworks, with the
same props in each.

The Stepper comes in three pieces, each with a page in this section: the headless Stepper is its
steps and their words, the Stepper recipe is its look and the styled Stepper is the two
together. This page shows how they fit, and helps you pick the one you need.

Here's the styled Stepper, with a step in each state:

::inkline-example{example="stepper/StepperStates" title="A stepper with a step in each state" :height="106" :height-narrow="115"}
::

## At a glance

| Aspect     | Stepper                                                                                          |
| ---------- | ------------------------------------------------------------------------------------------------ |
| Styled     | [`IStepper`](/docs/components/stepper/styled), which you copy into your project                  |
| Headless   | [`IStepperBase`](/docs/components/stepper/headless), from `@inkline/<framework>`                 |
| Recipe     | [`useStepperRecipe()`](/docs/components/stepper/recipe), from `@inkline/theme`                   |
| Element    | `<div>`, around an `<ol>`. Each step is a link, a button or plain text                           |
| Keyboard   | The `Tab` key reaches each step people can go to, and `Enter` goes there                         |
| Directions | `horizontal`, the default, and `vertical`                                                        |
| Sizes      | `sm`, `md`, the default, and `lg`                                                                |
| Colors     | `primary`, the default, and `neutral`                                                            |
| States     | Done, needs a fix, current, optional and not done yet                                            |
| Standard   | [Open Components Stepper](https://opencomponents.dev/docs/components/stepper)                    |
| Contract   | [`stepper.yaml`](https://opencomponents.dev/raw/docs/components/stepper.yaml), for coding agents |

## How it fits together

A stepper is two things: what it says and how it looks. Inkline builds each one apart from the
other. What it says is a headless component, how it looks is a
[Styleframe recipe](https://styleframe.dev/docs/api/recipes), and you get the styled Stepper
when you put the two together:

::component-pieces{headless="IStepperBase" recipe="useStepperRecipe()" styled="IStepper"}
#headless
A named list of steps, each with its state in words, and the way back to one. It has no classes.

#recipe
The classes of every color, direction and size, with the five states and the narrow layout styled. It has no markup.

#styled
The headless Stepper with the recipe's classes. It's the one you copy into your project.
::

The styled Stepper renders the headless Stepper and hands it the classes the recipe picks for
your color, direction and size, along with every prop you pass. It adds one default, `primary`.

Every Inkline component is built this way, and
[Component pieces](/docs/getting-started/component-pieces) says what follows from it.

## Which one to use

We recommend the styled Stepper. The other two are for the cases it doesn't cover:

| You want                                                                                         | Use                  | You bring            | Page                                                                                   |
| ------------------------------------------------------------------------------------------------ | -------------------- | -------------------- | -------------------------------------------------------------------------------------- |
| A Stepper that works and looks right as it comes                                                 | `IStepper`           | Its steps            | [Styled](/docs/components/stepper/styled)                                              |
| The Stepper's steps and words under a design of your own                                         | `IStepperBase`       | All of the CSS       | [Headless](/docs/components/stepper/headless)                                          |
| The Stepper's look on steps that aren't an Inkline component, like ones a server template writes | `useStepperRecipe()` | The markup           | [Recipe](/docs/components/stepper/recipe)                                              |
| The Stepper's steps with a recipe you've changed                                                 | Both                 | The recipe's options | [Use it with `IStepperBase`](/docs/components/stepper/recipe#use-it-with-istepperbase) |

Not every task needs one. A Stepper is for three or more steps you know up front, in an order
that doesn't change. The standard's
[When to use one](https://opencomponents.dev/docs/components/stepper/ux#when-to-use-one) says
what fits the others. For the up and down buttons of a number field, which some people also call
a stepper, use the [Number Input](/docs/components/number-input).

Some changes look like they need more than `IStepper`, and don't, like other colors or CSS for
one part of your app.
[Component pieces](/docs/getting-started/component-pieces#when-the-styled-component-is-enough)
lists them.
