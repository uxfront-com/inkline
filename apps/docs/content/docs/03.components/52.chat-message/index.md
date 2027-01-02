---
title: Chat Message
description: Inkline's Chat Message in three pieces, the headless markup, the recipe's look and the styled component, and which to use.
navigation:
  title: Overview
  category: Data display
---

A chat message is one turn in a conversation, between people or with an assistant. People read who
said what, scroll back to find an answer, and act on it, like copying it or asking for another try.
It's often built as a colored box on the left or the right, and a screen reader user can't tell whose
words those are. A reply that streams in is often worse, since it's read out in pieces or not at all.

Inkline's Chat Message puts its author in a real heading and says in words where a reply stands. With
`announce`, screen reader users hear that a reply is on its way and how it ended, once each. It's
written once and compiled to all seven frameworks, with the same props in each.

The Chat Message comes in three pieces, and each one has a page in this section. The headless Chat
Message is its markup and its announcements, the Chat Message recipe is its look and the styled Chat
Message is the two together. This page shows how they fit, and helps you pick the one you need.

Here's the styled Chat Message, in a chat between two people:

::inkline-example{example="chat-message/ChatMessagePeople" title="Two people in a chat" :height="268"}
::

## At a glance

| Aspect    | Chat Message                                                                                                         |
| --------- | -------------------------------------------------------------------------------------------------------------------- |
| Styled    | [`IChatMessage`](/docs/components/chat-message/styled), which you copy into your project                             |
| Headless  | [`IChatMessageBase`](/docs/components/chat-message/headless), from `@inkline/<framework>`                            |
| Recipe    | [`useChatMessageRecipe()`](/docs/components/chat-message/recipe) and three more for its parts, from `@inkline/theme` |
| Element   | An `<article>`, named by its author and its time                                                                     |
| Keyboard  | None of its own. The `Tab` key reaches the links in its content and then its actions                                 |
| Colors    | `neutral`, the default, `light` and `dark`                                                                           |
| Variants  | `subtle`, the default, `soft`, `solid`, `outline` and `ghost`                                                        |
| Sizes     | `sm`, `md`, the default, and `lg`                                                                                    |
| States    | Waiting, streaming, stopped, failed, edited and continued                                                            |
| Announced | Only when you set `announce`. On Astro, `announce` does nothing                                                      |
| Standard  | [Open Components Chat Message](https://opencomponents.dev/docs/components/chat-message)                              |

## How it fits together

A chat message is two things: what it says and how it looks. Inkline builds each one apart from the
other. What it says is a headless component, and how it looks is a
[Styleframe recipe](https://styleframe.dev/docs/api/recipes). Put them together and you get the styled
Chat Message:

::component-pieces{headless="IChatMessageBase" recipe="useChatMessageRecipe()" styled="IChatMessage"}
#headless
The article, the author's heading, the parts you give it, the status in words and the announcements. It has no classes.

#recipe
The classes of the colors, variants, sizes and sides, with the bubble, each part's place and the focus ring. It has no markup.

#styled
The headless Chat Message with the recipe's classes. It's the one you copy into your project.
::

The styled Chat Message renders the headless one and hands it the class the recipe picks for your
color, variant, size and side, along with every prop you pass. It adds two things: the defaults of
those four, and the side and the size in `data-side` and `data-size`.

Every Inkline component is built this way, and
[Component pieces](/docs/getting-started/component-pieces) says what follows from it.

## Which one to use

We recommend the styled Chat Message. The other two are for the cases it doesn't cover:

| You want                                                     | Use                                             | You bring                              | Page                                                                                                |
| ------------------------------------------------------------ | ----------------------------------------------- | -------------------------------------- | --------------------------------------------------------------------------------------------------- |
| A message that works and looks right as it comes             | `IChatMessage`                                  | Its words, its picture and its actions | [Styled](/docs/components/chat-message/styled)                                                      |
| The message's markup and announcements under your own design | `IChatMessageBase`                              | All of the CSS                         | [Headless](/docs/components/chat-message/headless)                                                  |
| The message's look on markup that isn't an Inkline component | `useChatMessageRecipe()` and its parts' recipes | The markup and the announcements       | [Recipe](/docs/components/chat-message/recipe)                                                      |
| The message's markup with a recipe you've changed            | Both                                            | The recipe's options                   | [Use it with `IChatMessageBase`](/docs/components/chat-message/recipe#use-it-with-ichatmessagebase) |

All three are one message. The list around the messages, the text box and the connection to your server
are yours, and
[Put messages in a conversation](/docs/components/chat-message/styled#put-messages-in-a-conversation)
says what the messages need from them.

Some changes look like they need more than `IChatMessage`, and don't, like another bubble color or a
wider message. [Component pieces](/docs/getting-started/component-pieces#when-the-styled-component-is-enough)
lists them.
