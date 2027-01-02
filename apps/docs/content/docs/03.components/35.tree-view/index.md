---
title: Tree View
description: Inkline's Tree View in three pieces, the headless behavior, the recipe's look and the styled component, and which one to use.
navigation:
  title: Overview
  category: Data display
---

A tree view lets people browse items that hold other items, like the folders and files in a
project. They open the branches they need, leave the rest closed and pick what they came for.

Inkline's Tree View takes your items as one nested list and works out the rest. People move
through it with a mouse, a finger or the arrow keys, and typing the start of a name goes to
it. A branch can load its items when it opens, and says so when that fails. It's written once
and compiled to all seven frameworks, with the same props in each.

The Tree View comes in three pieces, and each one has a page in this section. The headless
Tree View is its behavior, the Tree View recipe is its look and the styled Tree View is the
two together. This page shows how they fit, and helps you pick the one you need.

Here's the styled Tree View, with a box beside each item:

::inkline-example{example="tree-view/TreeViewCheckboxes" title="Files that people check, three levels deep" :height="200"}
::

## At a glance

| Aspect   | Tree View                                                                                                        |
| -------- | ---------------------------------------------------------------------------------------------------------------- |
| Styled   | [`ITreeView`](/docs/components/tree-view/styled), which you copy into your project                               |
| Headless | [`ITreeViewBase`](/docs/components/tree-view/headless), from `@inkline/<framework>`                              |
| Recipe   | [`useTreeViewRecipe()`](/docs/components/tree-view/recipe), from `@inkline/theme`                                |
| Element  | A `<div role="tree">` that holds every item on screen in one flat list. An item with an `href` is an `<a>`       |
| Keyboard | One stop for `Tab`. The arrow keys move, open and close, `Enter` and `Space` pick, and typing finds a name       |
| Picking  | `none`, `single`, the default, or `multiple`, with a box on each item                                            |
| Sizes    | `sm`, `md`, the default, and `lg`                                                                                |
| States   | Open, closed, picked, checked, mixed and disabled, and loading, empty and failed for a branch                    |
| Astro    | It shows the branches you open in the code, and links work. Opening a branch needs another framework's Tree View |
| Standard | [Open Components Tree View](https://opencomponents.dev/docs/components/tree-view)                                |

A site's navigation isn't a tree. Use nested lists of links in a `<nav>` for it, so `Tab`
reaches each one.

## How it fits together

A tree view is two things: what it does and how it looks. Inkline builds each one apart from
the other. What it does is a headless component, and how it looks is a
[Styleframe recipe](https://styleframe.dev/docs/api/recipes). Put the two together and you
get the styled Tree View:

::component-pieces{headless="ITreeViewBase" recipe="useTreeViewRecipe()" styled="ITreeView"}
#headless
The items on screen, with their levels and states, the keyboard, the focus and the branches that load. It has no classes.

#recipe
The rows, the indent, the chevrons, the boxes and the mark on the picked item, at three sizes. It has no markup.

#styled
The headless Tree View with the recipe's class. It's the one you copy into your project.
::

The styled Tree View renders the headless Tree View and hands it the class the recipe picks
for your size, along with every prop you pass. The recipe draws the chevrons and the boxes, so
the styled Tree View adds no icons of its own.

Every Inkline component is built this way, and
[Component pieces](/docs/getting-started/component-pieces) says what follows from it.

## Which one to use

We recommend the styled Tree View. The other two are for the cases it doesn't cover:

| You want                                                       | Use                   | You bring                   | Page                                                                                       |
| -------------------------------------------------------------- | --------------------- | --------------------------- | ------------------------------------------------------------------------------------------ |
| A Tree View that works and looks right as it comes             | `ITreeView`           | Your items and a name       | [Styled](/docs/components/tree-view/styled)                                                |
| The Tree View's behavior under a design of your own            | `ITreeViewBase`       | All of the CSS              | [Headless](/docs/components/tree-view/headless)                                            |
| The Tree View's look on markup that isn't an Inkline component | `useTreeViewRecipe()` | The markup and the behavior | [Recipe](/docs/components/tree-view/recipe)                                                |
| The Tree View's behavior with a recipe you've changed          | Both                  | The recipe's options        | [Use it with `ITreeViewBase`](/docs/components/tree-view/recipe#use-it-with-itreeviewbase) |

Some changes look like they need more than `ITreeView`, and don't, like other colors or CSS
for one part of your app.
[Component pieces](/docs/getting-started/component-pieces#when-the-styled-component-is-enough)
lists them.
