---
title: Slider
description: Inkline's Slider in three pieces, the headless behavior, the recipes' look and the styled component, and which one to use.
navigation:
  title: Overview
  category: Forms
---

A slider lets people pick a rough value on a scale they know, like a volume, or a range,
like the lowest and the highest price. Many are a `<div>` with a script, so touch screen
readers often can't move them, and people who can't drag have no other way. Inkline's
Slider puts a native `<input type="range">` under each thumb, and one press on the track
sets the value.

It's written once and compiled to all seven frameworks, with the same props in each.

The Slider comes in three pieces, and each one has a page in this section. The headless
Slider is its behavior, the Slider recipe is its look and the styled Slider is the two
together. This page shows how they fit, and helps you pick the one you need.

Here's the styled Slider with a price range, which keeps $10 between its two ends:

::inkline-example{example="slider/SliderRange" title="A price range" :height="82"}
::

## At a glance

| Aspect   | Slider                                                                                                                                                        |
| -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Styled   | [`ISlider`](/docs/components/slider/styled), which you copy into your project                                                                                 |
| Headless | [`ISliderBase`](/docs/components/slider/headless), from `@inkline/<framework>`                                                                                |
| Recipe   | [`useSliderRecipe()`, `useSliderTrackRecipe()`, `useSliderRangeRecipe()` and `useSliderThumbRecipe()`](/docs/components/slider/recipe), from `@inkline/theme` |
| Element  | A native `<input type="range">`, or two for a range                                                                                                           |
| Keyboard | The browser's own: the arrow keys, `Page Up`, `Page Down`, `Home` and `End`                                                                                   |
| Colors   | `primary`, the default, `secondary`, `success`, `info`, `warning`, `error`, `light`, `dark` and `neutral`                                                     |
| Sizes    | `xs`, `sm`, `md`, the default, `lg` and `xl`                                                                                                                  |
| States   | Disabled and invalid                                                                                                                                          |
| Standard | [Open Components Slider](https://opencomponents.dev/docs/components/slider)                                                                                   |

## How it fits together

A slider is two things: what it does and how it looks. Inkline builds each one apart from the
other. What it does is a headless component, and how it looks is a set of four
[Styleframe recipes](https://styleframe.dev/docs/api/recipes), one for each part. Put them
together and you get the styled Slider:

::component-pieces{headless="ISliderBase" recipe="useSliderRecipe()" styled="ISlider"}
#headless
The native inputs, with their names, the value in words and the gap between the thumbs of a range. It has no classes.

#recipe
The classes that lay the parts out over the native inputs. Three more recipes style the track, the fill and the thumb. They have no markup.

#styled
The headless Slider with the classes of all four recipes. It's the one you copy into your project.
::

The styled Slider hands the headless one its props, and draws the track, the fill and the
thumbs with the classes the recipes pick for your color, size and orientation. People press
the native input, which is invisible over the parts it moves.

Every Inkline component is built this way, and
[Component pieces](/docs/getting-started/component-pieces) says what follows from it.

## Which one to use

We recommend the styled Slider. The other two are for the cases it doesn't cover:

| You want                                                    | Use           | You bring                         | Page                                                                                |
| ----------------------------------------------------------- | ------------- | --------------------------------- | ----------------------------------------------------------------------------------- |
| A slider that works and looks right as it comes             | `ISlider`     | Its name, its value and its words | [Styled](/docs/components/slider/styled)                                            |
| The Slider's behavior under a design of your own            | `ISliderBase` | All of the CSS                    | [Headless](/docs/components/slider/headless)                                        |
| The Slider's look on markup that isn't an Inkline component | The recipes   | The markup and the script         | [Recipe](/docs/components/slider/recipe)                                            |
| The Slider's behavior with recipes you've changed           | All of them   | The recipes' options              | [Use it with `ISliderBase`](/docs/components/slider/recipe#use-it-with-isliderbase) |

Some changes look like they need more than `ISlider`, and don't, like other colors or CSS
for one part of your app.
[Component pieces](/docs/getting-started/component-pieces#when-the-styled-component-is-enough)
lists them.

Some values need another component:

| What people do                                   | Use                                                                                                                                 |
| ------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------- |
| Pick a rough value, or a range, on a known scale | The Slider                                                                                                                          |
| Give an exact number, like an age                | A [Number Input](/docs/components/number-input)                                                                                     |
| Do either, like a budget                         | Both, as in [An exact value](/docs/components/slider/styled#an-exact-value)                                                         |
| Pick one of a few options that have names        | A [Radio Group](/docs/components/radio-group), or a Slider with [marks](/docs/components/slider/styled#marks) when they're in order |
| Turn something on or off                         | The [Switch](/docs/components/switch)                                                                                               |
| See how far along a task is                      | The [Progress](/docs/components/progress)                                                                                           |

The standard has the reasons, under
[Slider or something else?](https://opencomponents.dev/docs/components/slider/ux#slider-or-something-else).
