---
title: Toast
description: Inkline's Toast in three pieces, the headless behavior, the recipe's look and the styled component they make, and which one to use.
navigation:
  title: Overview
  category: Feedback
---

A toast tells people that something happened, like "Changes saved", and then goes
away. Inkline's Toast says it out loud to screen readers through the page's one live
region, never takes focus, and stays long enough to read, longer while people point
at it or focus it.

You put one Toaster in your layout and call `toast()` from anywhere in your app,
whether that's a button's handler, a form's submit or the end of an upload. It's
written once and compiled to all seven frameworks, with the same props in each.

The Toast comes in three pieces, and each one has a page in this section. The
headless Toaster is its behavior, the Toast recipe is its look and the styled
Toaster is the two together. This page shows how they fit, and helps you pick the
one you need.

Here's the styled Toaster. Press the button to show a toast:

::inkline-example{example="toast/ToastSaved" title="A toast that confirms a save" :height="224"}
::

## At a glance

| Aspect   | Toast                                                                                               |
| -------- | --------------------------------------------------------------------------------------------------- |
| Styled   | [`IToaster`](/docs/components/toast/styled), which you copy into your project                       |
| Headless | [`IToasterBase`](/docs/components/toast/headless), from `@inkline/<framework>`                      |
| Recipe   | [`useToasterRecipe()` and `useToastRecipe()`](/docs/components/toast/recipe), from `@inkline/theme` |
| Function | `toast(message, options)`, from `@inkline/<framework>`, which shows a toast from anywhere           |
| Element  | A `<section>` landmark, named "Notifications (F8)", with a list of toasts, newest first             |
| Keyboard | `F8` moves focus to the newest toast, `Tab` reaches its buttons and `Escape` closes it              |
| Types    | `info`, the default, `success`, `warning` and `error`                                               |
| Timing   | 6 seconds or more, longer for longer text. A toast with an action, a warning or an error stays      |
| States   | Showing, paused while people point at it or focus it, and waiting while three already show          |
| Standard | [Open Components Toast](https://opencomponents.dev/docs/components/toast)                           |

## How it fits together

A toast is two things: what it does and how it looks. Inkline builds each one
apart from the other. What it does is a headless component, and how it looks is a
[Styleframe recipe](https://styleframe.dev/docs/api/recipes). Put them together and
you get the styled Toaster:

::component-pieces{headless="IToasterBase" recipe="useToasterRecipe()" styled="IToaster"}
#headless
The stack of toasts, their timers, the announcements and the keys, for every `toast()` call. It has no classes.

#recipe
The stack's place in the corner, and each toast's look by its type. It has no markup.

#styled
The headless Toaster with the recipes' classes. It's the one you copy into your project.
::

The styled Toaster renders the headless Toaster and hands it the stack's class,
along with every prop you pass. The toast recipe styles each toast from that class.
It adds Inkline [Buttons](/docs/components/button/styled) for each toast's action
and close button.

The `toast()` function isn't a piece you copy. It comes from your framework's
package, and every Toaster in the page shows what it raises.

Every Inkline component is built this way, and
[Component pieces](/docs/getting-started/component-pieces) says what follows from
it.

## Which one to use

We recommend the styled Toaster. The other two are for the cases it doesn't cover:

| You want                                                   | Use                                         | You bring                     | Page                                                                                 |
| ---------------------------------------------------------- | ------------------------------------------- | ----------------------------- | ------------------------------------------------------------------------------------ |
| Toasts that work and look right as they come               | `IToaster` and `toast()`                    | One Toaster, and each message | [Styled](/docs/components/toast/styled)                                              |
| The Toast's behavior under a design of your own            | `IToasterBase` and `toast()`                | All of the CSS                | [Headless](/docs/components/toast/headless)                                          |
| The Toast's look on markup that isn't an Inkline component | `useToasterRecipe()` and `useToastRecipe()` | The markup and the behavior   | [Recipe](/docs/components/toast/recipe)                                              |
| The Toast's behavior with a recipe you've changed          | All three                                   | The recipe's options          | [Use it with `IToasterBase`](/docs/components/toast/recipe#use-it-with-itoasterbase) |

Some changes look like they need more than `IToaster`, and don't, like other colors
or CSS for one part of your app.
[Component pieces](/docs/getting-started/component-pieces#when-the-styled-component-is-enough)
lists them.
