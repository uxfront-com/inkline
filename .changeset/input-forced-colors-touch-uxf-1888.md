---
"@inkline/theme": patch
---

Stop `useInputRecipe()` from drawing two thick bars across an input on a touch screen in forced colors, like a Windows contrast theme. The input's 44px hit area came from a transparent border above and below its text, which forced colors paint. It's padding there now, so the field shows its one border, and the hit area and the text stay where they were. `useNumberInputRecipe()` gets the same fix for its number.
