---
"@inkline/angular": minor
---

Export every slot directive, so a standalone component can import the one its template uses. Before, the package exported only the components, so `<ng-template ufIButtonLeading>` had no directive to import. The base components' directives come from `@inkline/angular`: `IButtonBaseLeading`, `IButtonBaseSpinner`, `IButtonBaseTrailing`, `ICheckboxGroupBaseOptions` and `IFieldBaseDefault`. The styled components' come from `@inkline/angular/styled`: `IButtonLeading`, `IButtonTrailing`, `IFieldDefault`, `IInputActions`, `IInputLeading` and `IInputTrailing`.
