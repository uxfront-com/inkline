---
title: Field Group
description: Inkline's Field Group in three pieces, the headless group, the recipe that joins the controls and the styled component.
navigation:
  title: Overview
  category: Actions
---

A field group joins controls that act together, like a search field and its button, or a
currency, an amount and Convert. Joined by hand, two borders meet and the line between them
doubles, or the button beside a field covers half of its focus ring. Inkline's Field Group
draws one line at each seam, and the control people are using shows whole.

It's written once and compiled to all seven frameworks, with the same props in each.

The Field Group comes in three pieces, and each one has a page in this section. The headless
Field Group is a name for the controls, the Field Group recipe is what joins them and the
styled Field Group is the two together. This page shows how they fit, and helps you pick the
one you need.

Here's the styled Field Group with three controls. It's a row here, and a column on a phone:

::inkline-example{example="field-group/FieldGroupPlayground" title="A currency, an amount and Convert, joined" :height="72" :height-narrow="145"}
::

## At a glance

| Aspect      | Field Group                                                                             |
| ----------- | --------------------------------------------------------------------------------------- |
| Styled      | [`IFieldGroup`](/docs/components/field-group/styled), which you copy into your project  |
| Headless    | [`IFieldGroupBase`](/docs/components/field-group/headless), from `@inkline/<framework>` |
| Recipe      | [`useFieldGroupRecipe()`](/docs/components/field-group/recipe), from `@inkline/theme`   |
| Element     | A `<div>`, with `role="group"` once it has a name                                       |
| Joins       | An Input, Textarea, Select, Combobox, Button or Badge, and text                         |
| Orientation | `horizontal`, the default, `vertical` and `responsive`                                  |
| Keyboard    | None of its own: each control keeps its keys                                            |
| Standard    | [Open Components Field Group](https://opencomponents.dev/docs/components/field-group)   |

## How it fits together

A field group is two things: a name for its controls, and the seams between them. Inkline
builds each one apart from the other. The name is a headless component, and the seams are a
[Styleframe recipe](https://styleframe.dev/docs/api/recipes). Put them together and you get
the styled Field Group:

::component-pieces{headless="IFieldGroupBase" recipe="useFieldGroupRecipe()" styled="IFieldGroup"}
#headless
An element around the controls, with the `group` role and a name for screen readers. It has no classes.

#recipe
The classes that lay the controls out and join them: the square corners, the one line between two controls, and which control is on top. It has no markup.

#styled
The headless group with the recipe's classes, from an `orientation` and `block`. It's the one you copy into your project.
::

The controls stay components of their own. An Input in a group is the same Input as anywhere
else, with its own color, size and events, and the group changes only its edges.

Every Inkline component is built this way, and
[Component pieces](/docs/getting-started/component-pieces) says what follows from it.

## Which one to use

We recommend the styled Field Group. The other two are for the cases it doesn't cover:

| You want                                                 | Use                     | You bring                          | Page                                                                                             |
| -------------------------------------------------------- | ----------------------- | ---------------------------------- | ------------------------------------------------------------------------------------------------ |
| Inkline's controls joined into one                       | `IFieldGroup`           | The controls, and a name if needed | [Styled](/docs/components/field-group/styled)                                                    |
| A named group under a design of your own                 | `IFieldGroupBase`       | All of the CSS, the seams included | [Headless](/docs/components/field-group/headless)                                                |
| The same seams on markup that isn't an Inkline component | `useFieldGroupRecipe()` | The markup, the role and the name  | [Recipe](/docs/components/field-group/recipe)                                                    |
| The headless group with a recipe you've changed          | Both                    | The recipe's options               | [Use it with `IFieldGroupBase`](/docs/components/field-group/recipe#use-it-with-ifieldgroupbase) |

Some changes look like they need more than `IFieldGroup`, and don't, like other colors or CSS
for one part of your app.
[Component pieces](/docs/getting-started/component-pieces#when-the-styled-component-is-enough)
lists them.

Some choices need another component:

| What people do                                    | Use                                                                         |
| ------------------------------------------------- | --------------------------------------------------------------------------- |
| Fill in a field and press the button that uses it | The Field Group                                                             |
| Read a label, a hint or an error for one control  | The [Field](/docs/components/field)                                         |
| Read a unit or an icon inside a field             | The [Input's `leading` and `trailing` slots](/docs/components/input/styled) |
| Switch between views, or turn formatting on       | The [Toggle Group](/docs/components/toggle-group)                           |
| Answer one question with several checkboxes       | The [Checkbox Group](/docs/components/checkbox-group)                       |

The standard has the reasons, under
[Field Group or something else?](https://opencomponents.dev/docs/components/field-group/ux#field-group-or-something-else).
