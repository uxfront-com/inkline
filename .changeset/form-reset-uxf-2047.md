---
"@inkline/react": patch
"@inkline/vue": patch
"@inkline/svelte": patch
"@inkline/solid": patch
"@inkline/angular": patch
"@inkline/qwik": patch
"@inkline/astro": patch
---

Put the Input, the Checkbox, the Checkbox Group, the Switch, the Radio Group and the OTP Input back to their first value when their form resets. Before, a reset could leave them showing what people had changed, or leave a value your page binds out of step with what they showed. Now `IInput`, `ICheckbox`, `ICheckboxGroup`, `ISwitch`, `IRadioGroup` and `IOtpInput`, and their bases, go back to the value they were mounted with and write it to the value you bind, as the Select and the other form controls already did. A reset your page cancels changes nothing. On Astro, which runs no code in the page, the browser puts back what the markup says, as before.
