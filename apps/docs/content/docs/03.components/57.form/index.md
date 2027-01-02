---
title: Form
description: Inkline's Form in three pieces, the headless form, the recipe that spaces it and the styled component.
navigation:
  title: Overview
  category: Forms
---

A form asks people for several things at once, and something is often wrong when they send it.
Left to each page, the errors show in different places, focus stays on the button and a screen
reader says nothing. Inkline's Form lists what's wrong at the top, moves focus there and links
each error to its control.

It's written once and compiled to all seven frameworks, with the same props in each.

The Form comes in three pieces, and each one has a page in this section. The headless Form is
the `<form>` and what happens after a submit, the Form recipe is the space between its parts and
the styled Form is the two together. This page shows how they fit, and helps you pick the one
you need.

Here's the styled Form. Press Send invitation with the fields empty:

::inkline-example{example="form/FormPlayground" title="A form that lists its errors and links to each field" :height="266"}
::

## At a glance

| Aspect           | Form                                                                             |
| ---------------- | -------------------------------------------------------------------------------- |
| Styled           | [`IForm`](/docs/components/form/styled), which you copy into your project        |
| Headless         | [`IFormBase`](/docs/components/form/headless), from `@inkline/<framework>`       |
| Recipe           | [`useFormRecipe()`](/docs/components/form/recipe), from `@inkline/theme`         |
| Element          | A `<form>` with `novalidate`                                                     |
| Summary          | An error [Alert](/docs/components/alert) at the top, with a link to each control |
| Values and rules | Yours. The Form takes the list of what's wrong                                   |
| Size             | `sm`, `md`, the default, and `lg`                                                |
| Keyboard         | None of its own: each control keeps its keys                                     |
| Standard         | [Open Components Form](https://opencomponents.dev/docs/components/form)          |

## How it fits together

A form that says what's wrong is two things: markup that acts after a submit, and the space
between its parts. Inkline builds each one apart from the other. The markup is a headless
component, and the space is a [Styleframe recipe](https://styleframe.dev/docs/api/recipes). Put
them together and you get the styled Form:

::component-pieces{headless="IFormBase" recipe="useFormRecipe()" styled="IForm"}
#headless
A `<form>` with a summary of its errors and a status message. It moves focus after a failed submit, fires `check` and drops a second submit. It has no classes.

#recipe
The classes that lay the form out in one column and set the space between its parts. It has no markup.

#styled
The headless Form with the recipe's classes, from a `size`, and the Alert's on its summary. It's the one you copy into your project.
::

The fields stay components of their own. A [Field](/docs/components/field) in a Form is the same
Field as anywhere else, and the Form finds its control by its `name`.

Every Inkline component is built this way, and
[Component pieces](/docs/getting-started/component-pieces) says what follows from it.

## Which one to use

We recommend the styled Form. The other two are for the cases it doesn't cover:

| You want                                           | Use               | You bring                              | Page                                                                          |
| -------------------------------------------------- | ----------------- | -------------------------------------- | ----------------------------------------------------------------------------- |
| Inkline's fields in a form that says what's wrong  | `IForm`           | The fields, the checks and the words   | [Styled](/docs/components/form/styled)                                        |
| The same form under a design of your own           | `IFormBase`       | All of the CSS, the summary's included | [Headless](/docs/components/form/headless)                                    |
| The same space on a form that isn't an Inkline one | `useFormRecipe()` | The markup, the summary and the script | [Recipe](/docs/components/form/recipe)                                        |
| The headless Form with a recipe you've changed     | Both              | The recipe's options                   | [Use it with `IFormBase`](/docs/components/form/recipe#use-it-with-iformbase) |

Some changes look like they need more than `IForm`, and don't, like other spacing or CSS for one
part of your app.
[Component pieces](/docs/getting-started/component-pieces#when-the-styled-component-is-enough)
lists them.

Some choices need another component:

| What people do                                       | Use                                                   |
| ---------------------------------------------------- | ----------------------------------------------------- |
| Fill in several fields and send them                 | The Form                                              |
| Read a label, a hint or an error for one control     | The [Field](/docs/components/field)                   |
| Read news that isn't about a form                    | The [Alert](/docs/components/alert)                   |
| Answer one question before something can't be undone | The [Confirm Dialog](/docs/components/confirm-dialog) |
| Fill in a field and press the button that uses it    | The [Field Group](/docs/components/field-group)       |

A form of one or two fields still takes the Form, with its summary off, as
[A short form](/docs/components/form/styled#a-short-form) shows.
