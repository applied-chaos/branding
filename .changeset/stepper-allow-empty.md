---
"@applied-entropy/vue": minor
---

`AeStepper` takes `allowEmpty`, so the field can be blank (`null`). The component is now generic over its value: in a render function write `h(AeStepper<number>, …)`.
