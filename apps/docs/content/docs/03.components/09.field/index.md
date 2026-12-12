---
title: Field
description: Inkline's Field in three pieces, the headless markup, the recipe's look and the styled component they make, and which to use.
navigation:
  title: Overview
---

A form control needs words around it: a label that names it, a hint that helps
people fill it in and an error that says what's wrong. Inkline's Field renders
those three around one control, in the order that kind of control needs, and
ties them to it for screen readers. The control stays your Input, Textarea,
Checkbox, Switch, Checkbox Group or Radio Group, with the props it already
takes. The Field is written once and compiled to all seven frameworks.

The Field comes in three pieces, and each one has a page in this section. The
headless Field is its markup, the Field recipe is its look and the styled Field
is the two together. This page shows how they fit, and helps you pick the one
you need.

Here's the styled Field required, optional, disabled and invalid:

::inkline-example{example="field/FieldStates" title="Field states" :height="302"}
::

## At a glance

| Aspect   | Field                                                                                 |
| -------- | ------------------------------------------------------------------------------------- |
| Styled   | [`IField`](/docs/components/field/styled), from `@inkline/<framework>`                |
| Headless | [`IFieldBase`](/docs/components/field/headless), from `@inkline/<framework>/headless` |
| Recipe   | [`useFieldRecipe()`](/docs/components/field/recipe), from `@inkline/theme`            |
| Element  | `<div>` around a `<label>`, a hint `<p>`, the control and an error `<p>`              |
| Keyboard | None of its own. The control keeps its keys                                           |
| Controls | `text`, the default, `checkbox`, `switch`, `checkbox-group` and `radio-group`         |
| Sizes    | `xs`, `sm`, `md`, the default, `lg` and `xl`, handed to the control too               |
| States   | Required, disabled and invalid, each set on the control                               |
| Standard | [Open Components Field](https://opencomponents.dev/docs/components/field)             |

## How it fits together

A field is two things: what it renders around the control and how that looks.
Inkline builds each one apart from the other. What it renders is a headless
component, and how it looks is a
[Styleframe recipe](https://styleframe.dev/docs/api/recipes). Put the two
together and you get the styled Field:

::component-pieces{headless="IFieldBase" recipe="useFieldRecipe()" styled="IField"}
#headless
The label, the hint and the error, in the order the control needs, with the ids and states it hands the control. It has no classes.

#recipe
The classes that lay the parts out at each size and color the hint and the error. It has no markup, and it never styles the control.

#styled
The headless Field with the recipe's classes. It's the one you use as it comes.
::

The styled Field renders the headless Field with the recipe's classes for its
`size`, `md` by default, and passes every other prop on. Its default slot gets
the same props for the control as the headless one's. A class or an attribute
you give it lands on the root `<div>`.

Every Inkline component is built this way, and
[Component pieces](/docs/getting-started/component-pieces) says what follows
from it.

## Which one to use

We recommend the styled Field. The other two are for the cases it doesn't
cover:

| You want                                                   | Use                | You bring              | Page                                                                             |
| ---------------------------------------------------------- | ------------------ | ---------------------- | -------------------------------------------------------------------------------- |
| A labeled, described control that looks right as it comes  | `IField`           | The control            | [Styled](/docs/components/field/styled)                                          |
| The Field's markup under a look of your own                | `IFieldBase`       | All of the CSS         | [Headless](/docs/components/field/headless)                                      |
| The Field's look on markup that isn't an Inkline component | `useFieldRecipe()` | The markup and its ids | [Recipe](/docs/components/field/recipe)                                          |
| The Field's markup with a recipe you've changed            | Both               | The recipe's options   | [Use it with `IFieldBase`](/docs/components/field/recipe#use-it-with-ifieldbase) |

Some changes look like they need more than `IField`, and don't, like another
gap or CSS for one part of your app.
[Component pieces](/docs/getting-started/component-pieces#when-the-styled-component-is-enough)
lists them, and the styled page's
[Customization](/docs/components/field/styled#customization) shows the rest.
