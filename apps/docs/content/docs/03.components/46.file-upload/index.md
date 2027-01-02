---
title: File Upload
description: Inkline's File Upload in three pieces, the headless behavior, the recipe's look and the styled one, and which one to use.
navigation:
  title: Overview
  category: Forms
---

A file upload lets people add files to a form, like a CV, a few receipts or their photos. Many leave
people guessing: an "Invalid file" that names no file, one large photo that sends back the nine that came
with it, or a list that's gone when they come back to the form. Inkline's File Upload keeps the files that
fit, and says which of the others broke which limit. Each file gets a row, where people see how its upload
goes and can take it out.

It makes no request. A form sends the files, or your app does. It's written once and compiled to all seven
frameworks, with the same props in each. On Astro it's the browser's own file field in Inkline's look.

The File Upload comes in three pieces, and each one has a page in this section. The headless File Upload is
its behavior, the File Upload recipe is its look and the styled File Upload is the two together, ready to
copy into your project. This page shows how they fit, and helps you pick the one you need.

Here's the styled File Upload with three uploads. A timer stands in for the server, and `forest.jpg` fails
the first time:

::inkline-example{example="file-upload/FileUploadUploads" title="Three uploads, one of which fails the first time" :height="431"}
::

## At a glance

| Aspect   | File Upload                                                                                         |
| -------- | --------------------------------------------------------------------------------------------------- |
| Styled   | [`IFileUpload`](/docs/components/file-upload/styled), which you copy into your project              |
| Headless | [`IFileUploadBase`](/docs/components/file-upload/headless), from `@inkline/<framework>`             |
| Recipe   | [`useFileUploadRecipe()`](/docs/components/file-upload/recipe), from `@inkline/theme`               |
| Element  | A `<button>` in an area for dropping files, a native `<input type="file">` and a list of files      |
| Files    | One, or several with `multiple`, by choosing, dropping or pasting them                              |
| Limits   | The types in `accept`, the size in `maxSize` and the count in `maxFiles`                            |
| Keyboard | `Tab` goes through its buttons, `Enter` and `Space` press them, and a paste adds files              |
| Variants | `default`, the default, and `soft`                                                                  |
| Colors   | `neutral`, the default, `light` and `dark`                                                          |
| Sizes    | `xs`, `sm`, `md`, the default, `lg` and `xl`                                                        |
| States   | Files over it, wrong, required, read-only and disabled, and a file that's uploading, done or failed |
| Standard | [Open Components File Upload](https://opencomponents.dev/docs/components/file-upload)               |

## How it fits together

A file upload is two things: what it does and how it looks. Inkline builds each one apart from the other,
so what it does is a headless component and how it looks is a [Styleframe
recipe](https://styleframe.dev/docs/api/recipes). Put the two together and you get the styled File Upload:

::component-pieces{headless="IFileUploadBase" recipe="useFileUploadRecipe()" styled="IFileUpload"}
#headless
The button, the drops, the pastes, the checks, the list and what the form sends. It has no styles.

#recipe
The classes of the root, with a look for the area, the errors and each file's row. It has no markup.

#styled
The headless File Upload with the recipe's classes. It's the one you copy into your project.
::

Its buttons and its bars are the [Button](/docs/components/button) and the
[Progress](/docs/components/progress), so the styled one gives them those two recipes' classes.

The styled File Upload adds only the look, so the two share their props. It has `color` and `variant` on
top, and the headless one has `classes`.

Every Inkline component is built this way, and [Component
pieces](/docs/getting-started/component-pieces) says what follows from it.

## Which one to use

We recommend the styled File Upload. The other two are for the cases it doesn't cover:

| You want                                                         | Use               | You bring                            | Page                                                                                             |
| ---------------------------------------------------------------- | ----------------- | ------------------------------------ | ------------------------------------------------------------------------------------------------ |
| Files in a form, or uploads your app sends                       | `IFileUpload`     | Its label, its limits and the server | [Styled](/docs/components/file-upload/styled)                                                    |
| The File Upload's behavior under a design of your own            | `IFileUploadBase` | All of the CSS                       | [Headless](/docs/components/file-upload/headless)                                                |
| The File Upload's look on markup that isn't an Inkline component | The recipe        | The markup and the behavior          | [Recipe](/docs/components/file-upload/recipe)                                                    |
| The File Upload's behavior with a recipe you've changed          | Both              | The recipe's options                 | [Use it with `IFileUploadBase`](/docs/components/file-upload/recipe#use-it-with-ifileuploadbase) |

Some changes look like they need more than `IFileUpload`, and don't, like other colors or CSS for one part
of your app. [Component pieces](/docs/getting-started/component-pieces#when-the-styled-component-is-enough)
lists them.

Some jobs need less, or another component:

| What people do                                    | Use                                     |
| ------------------------------------------------- | --------------------------------------- |
| Add files, see them in a list and take one out    | The File Upload                         |
| Follow an upload, cancel it or try it again       | The File Upload                         |
| Come back to files they added before              | The File Upload                         |
| Add one file in a short form, with no script      | `<input type="file">`                   |
| See how one long task goes, with no files to pick | A [Progress](/docs/components/progress) |
| Hear that uploads are down for everyone           | An [Alert](/docs/components/alert)      |

The standard has the reasons, under [File Upload or something
else?](https://opencomponents.dev/docs/components/file-upload/ux#file-upload-or-something-else).
