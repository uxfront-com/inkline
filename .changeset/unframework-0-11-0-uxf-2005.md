---
"@inkline/vue": patch
---

Give each Vue component its own empty list when you don't bind one. In the Checkbox Group, File Upload, Sidebar, Table, Toggle Group and Tree View, `v-model` values that hold a list, like the Table's `selected`, defaulted to `[]`, one array that every instance on the page shared. `vue-tsc` also rejected that default in the components `npx inkline add` copies into a project. The default is now `() => []`, so each instance starts with its own list and the default type-checks.
