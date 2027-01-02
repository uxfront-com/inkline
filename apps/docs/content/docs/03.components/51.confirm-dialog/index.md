---
title: Confirm Dialog
description: Inkline's Confirm Dialog in three pieces, its behavior, its look and the styled component they make, and which one to use.
navigation:
  title: Overview
  category: Overlays
---

A confirm dialog asks people one question before something they can't undo, like
"Delete Atlas?", and waits for a yes or a no. Inkline's Confirm Dialog asks with one
call from anywhere in your app. Focus starts on the button that changes nothing, so a
stray `Enter` never deletes anything. The question stays open while the action runs, and if
it fails, it says what went wrong so people can try again or leave.

You put one Confirm Dialog in your layout and call `confirmDialog()` where you need an
answer. It gives `true` once people say yes, and `false` for everything else. It's
written once and compiled to all seven frameworks, with the same props in each. Astro
runs no code in the page, so there you ask with a page.

The Confirm Dialog comes in three pieces, and each one has a page in this section. The
headless Confirm Dialog is its behavior, the Confirm Dialog recipe is what it adds to
the look of a Dialog, and the styled Confirm Dialog is the two together. This page
shows how they fit, and helps you pick the one you need.

Here's the styled Confirm Dialog. Press a button to be asked:

::inkline-example{example="confirm-dialog/ConfirmDialogDestructive" title="A destructive question and one that isn't" :height="448"}
::

## At a glance

| Aspect   | Confirm Dialog                                                                                                    |
| -------- | ----------------------------------------------------------------------------------------------------------------- |
| Styled   | [`IConfirmDialog`](/docs/components/confirm-dialog/styled), which you copy into your project                      |
| Headless | [`IConfirmDialogBase`](/docs/components/confirm-dialog/headless), from `@inkline/<framework>`                     |
| Recipe   | [`useConfirmDialogRecipe()`](/docs/components/confirm-dialog/recipe), from `@inkline/theme`                       |
| Function | `confirmDialog(options)`, from `@inkline/<framework>`, which asks from anywhere and gives a promise of the answer |
| Element  | A native `<dialog>` with `role="alertdialog"`, opened with `showModal()`                                          |
| Keyboard | Focus starts on the button that changes nothing, `Tab` moves between the two and `Escape` says no                 |
| Colors   | The yes button is `primary`, or `error` for a destructive question                                                |
| Sizes    | `sm`, the default, `md` and `lg`                                                                                  |
| States   | Closed, asking, running the action, and failed with an error                                                      |
| Standard | [Open Components Confirm Dialog](https://opencomponents.dev/docs/components/confirm-dialog)                       |

## How it fits together

A confirm dialog is two things: what it does and how it looks. Inkline builds each one
apart from the other. What it does is a headless component, and how it looks is a
[Styleframe recipe](https://styleframe.dev/docs/api/recipes). Put them together and
you get the styled Confirm Dialog:

::component-pieces{headless="IConfirmDialogBase" recipe="useConfirmDialogRecipe()" styled="IConfirmDialog"}
#headless
The questions, one at a time, with where focus goes, the action as it runs and the error if it fails. It has no classes.

#recipe
What a question needs on top of the Dialog's, the Button's and the Alert's recipes. It has no markup.

#styled
The headless Confirm Dialog with all of those recipes' classes. It's the one you copy into your project.
::

The headless Confirm Dialog is made of Inkline's headless
[Dialog](/docs/components/dialog/headless), two
[Buttons](/docs/components/button/headless), an
[Alert](/docs/components/alert/headless) for the error and a
[Spinner](/docs/components/spinner/headless) for the wait. The styled one gives each of
them the look it has everywhere else in your app, so a question matches your Dialogs
and your Buttons.

The `confirmDialog()` function isn't a piece you copy. It comes from your framework's
package, and the Confirm Dialog in your layout shows what it asks.

Every Inkline component is built this way, and
[Component pieces](/docs/getting-started/component-pieces) says what follows from it.

## Which one to use

We recommend the styled Confirm Dialog. The other two are for the cases it doesn't
cover:

| You want                                                            | Use                                               | You bring                                     | Page                                                                                                      |
| ------------------------------------------------------------------- | ------------------------------------------------- | --------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| Questions that work and look right as they come                     | `IConfirmDialog` and `confirmDialog()`            | One Confirm Dialog, and each question's words | [Styled](/docs/components/confirm-dialog/styled)                                                          |
| The Confirm Dialog's behavior under a design of your own            | `IConfirmDialogBase` and `confirmDialog()`        | All of the CSS                                | [Headless](/docs/components/confirm-dialog/headless)                                                      |
| The Confirm Dialog's look on markup that isn't an Inkline component | `useConfirmDialogRecipe()` and its parts' recipes | The markup and the behavior                   | [Recipe](/docs/components/confirm-dialog/recipe)                                                          |
| The Confirm Dialog's behavior with recipes you've changed           | All three                                         | The recipes' options                          | [Use it with `IConfirmDialogBase`](/docs/components/confirm-dialog/recipe#use-it-with-iconfirmdialogbase) |

Some changes look like they need more than `IConfirmDialog`, and don't, like other
colors or CSS for one part of your app.
[Component pieces](/docs/getting-started/component-pieces#when-the-styled-component-is-enough)
lists them.

A question with a third answer, or one that asks for text, is a
[Dialog](/docs/components/dialog/styled). News that needs no answer is a
[Toast](/docs/components/toast/styled) or an [Alert](/docs/components/alert/styled).
