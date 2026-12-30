---
"@inkline/solid": patch
---

Keep a slot's elements when its props change. Before, an error that showed or cleared made `IField` draw its control again, so people lost their focus, their caret and any text your page didn't hold, and a Reset went back to what they had typed. New objects for the same rows did the same to the controls in `ITable` and `IList`. Now a slot gets its props as getters, and its elements stay. No slot's type changes. In a slot you write, read each prop where you use it, like `slotProps.item`. One that takes them apart in its parameters still draws again, and in `INavigationMenu`'s `item` slot it keeps the first `current`. A `popup` slot of `IDatePickerBase` no longer runs again for each `round`, so wrap your Calendar in a `<Show>` that's `keyed` by it, or a half-picked range is still there when people come back. The code `npx inkline add` copies for `IPagination` and `ITextarea` also type-checks now.
