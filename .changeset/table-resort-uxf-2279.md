---
"@inkline/react": patch
"@inkline/vue": patch
"@inkline/svelte": patch
"@inkline/solid": patch
"@inkline/angular": patch
"@inkline/qwik": patch
---

Stop `ITable` and `ITableBase` from redrawing forever and changing which rows are selected, on React. It happened when a selectable table got new rows twice in a row, like when your app goes back to the first page in an effect after a sort. The table could redraw without end, and `selected` could gain, lose or repeat rows that nobody pressed. Now the table settles after each sort, and `selected` changes only when people press a checkbox or your app sets it. `ICheckbox` and `ICheckboxControlBase` had the same fault: when `checked` changed twice in a row, the box could show the wrong state. It now shows the last one. Only React showed the problem. The other frameworks share the code, and work as before.
