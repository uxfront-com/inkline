---
title: Dialog
description: Inkline's Dialog in three pieces, the headless behavior, the recipe's look and the styled component they make, and which one to use.
navigation:
  title: Overview
  category: Overlays
---

A dialog asks for someone's full attention, like to confirm a delete or edit a
profile, and the page waits behind it. Inkline's Dialog opens over the page, moves
focus inside and gives it back when it closes. It asks you before it closes, so
`Escape` or a stray press never throws away what people typed. It's written once
and compiled to all seven frameworks, with the same props in each.

The Dialog comes in three pieces, and each one has a page in this section. The
headless Dialog is its behavior, the Dialog recipe is its look and the styled
Dialog is the two together. This page shows how they fit, and helps you pick the
one you need.

Here's the styled Dialog, with a short form in it. Press the button to open it:

::inkline-example{example="dialog/DialogContent" title="A dialog with a form" :height="448"}
::

## At a glance

| Aspect   | Dialog                                                                                      |
| -------- | ------------------------------------------------------------------------------------------- |
| Styled   | [`IDialog`](/docs/components/dialog/styled), which you copy into your project               |
| Headless | [`IDialogBase`](/docs/components/dialog/headless), from `@inkline/<framework>`              |
| Recipe   | [`useDialogRecipe()` and three more](/docs/components/dialog/recipe), from `@inkline/theme` |
| Element  | A native `<dialog>`, opened with `showModal()`                                              |
| Keyboard | `Tab` and `Shift+Tab` stay inside it, and `Escape` asks to close it                         |
| Roles    | `dialog`, the default, and `alertdialog` for a question that needs an answer                |
| Colors   | `neutral`, the default, `light` and `dark`                                                  |
| Variants | `solid`, the default, `soft` and `subtle`                                                   |
| Sizes    | `sm`, `md`, the default, and `lg`                                                           |
| States   | Closed and open, and the rest of the page is inert while it's open                          |
| Standard | [Open Components Dialog](https://opencomponents.dev/docs/components/dialog)                 |

## How it fits together

A dialog is two things: what it does and how it looks. Inkline builds each one
apart from the other. What it does is a headless component, and how it looks is a
[Styleframe recipe](https://styleframe.dev/docs/api/recipes). Put them together and
you get the styled Dialog:

::component-pieces{headless="IDialogBase" recipe="useDialogRecipe()" styled="IDialog"}
#headless
The native dialog with its title, close button, body and actions, where focus goes and what asks to close it. It has no classes.

#recipe
The classes of every color, variant and size, for the panel, its backdrop and each part. It has no markup.

#styled
The headless Dialog with the recipe's classes. It's the one you copy into your project.
::

The styled Dialog renders the headless Dialog and hands it the classes the recipe
picks for your color, variant and size, along with every prop you pass. It adds two
things: the defaults `neutral` and `solid`, and an Inkline
[Button](/docs/components/button/styled) that closes it.

Every Inkline component is built this way, and
[Component pieces](/docs/getting-started/component-pieces) says what follows from
it.

## Which one to use

We recommend the styled Dialog. The other two are for the cases it doesn't cover:

| You want                                                    | Use                                        | You bring                                     | Page                                                                                |
| ----------------------------------------------------------- | ------------------------------------------ | --------------------------------------------- | ----------------------------------------------------------------------------------- |
| A Dialog that works and looks right as it comes             | `IDialog`                                  | Its title, what it holds and the `open` state | [Styled](/docs/components/dialog/styled)                                            |
| The Dialog's behavior under a design of your own            | `IDialogBase`                              | All of the CSS                                | [Headless](/docs/components/dialog/headless)                                        |
| The Dialog's look on markup that isn't an Inkline component | `useDialogRecipe()` and its parts' recipes | The markup and the behavior                   | [Recipe](/docs/components/dialog/recipe)                                            |
| The Dialog's behavior with a recipe you've changed          | All three                                  | The recipe's options                          | [Use it with `IDialogBase`](/docs/components/dialog/recipe#use-it-with-idialogbase) |

Some changes look like they need more than `IDialog`, and don't, like other colors
or CSS for one part of your app.
[Component pieces](/docs/getting-started/component-pieces#when-the-styled-component-is-enough)
lists them.
