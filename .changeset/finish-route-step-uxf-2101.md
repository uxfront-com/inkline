---
"@inkline/solid": patch
---

Keep the control that a slot renders in Solid when one of the slot's props changes. Until now, an `IField` drew its control again each time its error showed or cleared, so people lost the focus, the caret and any value the page didn't bind, and a reset in an `IForm` went back to what the new control held. An `ITable` drew a cell's button again when its row's object changed, and took the focus from it. That holds when the slot's function reads its one argument, like `(slot) => slot.row`. One that takes the props apart in its parameters, like `({ row }) => row`, still draws its control again. The copied `IPagination` also passes a strict type check now, where `tsc` printed `TS2345` three times for its links. Both come with `@uxfront/unframework` 0.12.4.
