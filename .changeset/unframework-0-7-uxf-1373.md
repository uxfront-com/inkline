---
"@inkline/qwik": patch
---

chore(deps): build the components with Unframework 0.7.2

The Qwik components now pass a label's value into their slot's fallback as it renders, instead of
holding it as a signal, which Unframework changed to keep Qwik's render scheduler out of a loop.
The label still updates when you change it, and the components' API is the same. The other six
packages build the same output as before.
