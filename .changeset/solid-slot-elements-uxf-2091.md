---
"@inkline/solid": patch
---

Keep the elements a slot renders in Solid when its props change. Before, an `IField` whose error showed or cleared rendered a new control, so people lost their focus and any text you hadn't bound, and a form's Reset went back to what the new control started with. In an `IList`, a `labelContent` of your own kept showing the old text after `items` changed. Now a slot's props are getters, so a slot that spreads them or reads them in its markup, like `props.item.label`, updates in place. One that destructures them still runs again where it did before, and renders new elements. The types are the same. If you pass `IDatePickerBase` a `popup` of your own, put its Calendar in `<For each={[props.round]}>`, since the slot no longer renders a new one each time the popup closes.
