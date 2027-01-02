---
title: OTP Input
description: Inkline's OTP Input in three pieces, the headless behavior, the recipes' look and the styled component, and which one to use.
navigation:
  title: Overview
  category: Forms
---

An OTP input lets people type or paste a short one-time code, like the 6 digits a site sends to
their phone. Many are a separate field for each digit, so a pasted code lands in the first one, a
screen reader counts six fields, and `Backspace` stops at every edge. Inkline's OTP Input is one
native text field, over cells that are only drawn. A pasted `123 456` goes in as `123456`.

It's written once and compiled to all seven frameworks, with the same props in each.

The OTP Input comes in three pieces, and each one has a page in this section. The headless parts
are its behavior, the recipes are its look and the styled OTP Input is the two together. This page
shows how they fit, and helps you pick the one you need.

Here's the styled OTP Input, with its six digits in two groups:

::inkline-example{example="otp-input/OtpInputGrouped" title="A security code in two groups" :height="147"}
::

## At a glance

| Aspect   | OTP Input                                                                                                                                 |
| -------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| Styled   | [`IOtpInput`](/docs/components/otp-input/styled), which you copy into your project                                                        |
| Headless | [`IOtpInputBase` and `IOtpInputControlBase`](/docs/components/otp-input/headless), from `@inkline/<framework>`                            |
| Recipe   | [`useOtpInputRowRecipe()`, `useOtpInputCellRecipe()` and `useOtpInputRecipe()`](/docs/components/otp-input/recipe), from `@inkline/theme` |
| Element  | One native `<input>` for the whole code                                                                                                   |
| Codes    | 4 to 10 characters, of digits or of letters and digits                                                                                    |
| Keyboard | The browser's own, as in any text field                                                                                                   |
| Colors   | `light`, `dark` and `neutral`, the default                                                                                                |
| Variants | `default`, the default, `soft` and `ghost`                                                                                                |
| Sizes    | `sm`, `md`, the default, and `lg`                                                                                                         |
| States   | Disabled, read-only, required and invalid                                                                                                 |
| Standard | [Open Components OTP Input](https://opencomponents.dev/docs/components/otp-input)                                                         |

## How it fits together

An OTP input is two things: what it does and how it looks. Inkline builds each one apart from the
other. What it does is two headless parts, and how it looks is a set of three
[Styleframe recipes](https://styleframe.dev/docs/api/recipes). Put them together and you get the
styled OTP Input:

::component-pieces{headless="IOtpInputBase and its control" recipe="useOtpInputRecipe()" styled="IOtpInput"}
#headless
A root, and the native input that holds the code. They clean what people paste and say when the code is complete. They have no classes.

#recipe
The classes that space the text out over the cells and style every state. Two more recipes lay out the row and draw a cell. They have no markup.

#styled
The headless parts and a cell for each character, with the classes of all three recipes. It's the one you copy into your project.
::

The styled OTP Input draws the cells from `length`, puts the native input over them and hands each
part its props. The text people see is the input's own, spaced out so each character sits in a
cell. That's why a selection, a paste and autofill work the way people know them from every other field
on your site.

Every Inkline component is built this way, and
[Component pieces](/docs/getting-started/component-pieces) says what follows from it.

## Which one to use

We recommend the styled OTP Input. The other two are for the cases it doesn't cover:

| You want                                                       | Use                                        | You bring                          | Page                                                                                       |
| -------------------------------------------------------------- | ------------------------------------------ | ---------------------------------- | ------------------------------------------------------------------------------------------ |
| A code field that works and looks right as it comes            | `IOtpInput`                                | Its label, its hint and its errors | [Styled](/docs/components/otp-input/styled)                                                |
| The OTP Input's behavior under a design of your own            | `IOtpInputBase` and `IOtpInputControlBase` | The cells and all of the CSS       | [Headless](/docs/components/otp-input/headless)                                            |
| The OTP Input's look on markup that isn't an Inkline component | The recipes                                | The markup and the script          | [Recipe](/docs/components/otp-input/recipe)                                                |
| The OTP Input's behavior with recipes you've changed           | All of them                                | The recipes' options               | [Use it with `IOtpInputBase`](/docs/components/otp-input/recipe#use-it-with-iotpinputbase) |

Some changes look like they need more than `IOtpInput`, and don't, like other colors or CSS for one
part of your app.
[Component pieces](/docs/getting-started/component-pieces#when-the-styled-component-is-enough)
lists them.

Cells tell people how many characters to expect, so a code that doesn't match them looks wrong. Most
other text needs a plain field:

| What people enter                                                   | Use                                                       |
| ------------------------------------------------------------------- | --------------------------------------------------------- |
| A short code with a fixed length, like 6 digits from a text message | The OTP Input                                             |
| A code whose length you don't know, or that can change              | An [Input](/docs/components/input)                        |
| A code of more than 10 characters, like a license key               | An [Input](/docs/components/input)                        |
| A password, or a PIN they've saved                                  | An [Input](/docs/components/input) with `type="password"` |
| A phone number or a card number                                     | An [Input](/docs/components/input)                        |

The standard has the reasons, under
[OTP Input or something else?](https://opencomponents.dev/docs/components/otp-input/ux#otp-input-or-something-else).
