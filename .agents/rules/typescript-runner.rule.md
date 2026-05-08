---
trigger: always_on
---

loop:

- run the `yarn check-types`
- fix the typescript errors if there're any
  end loop:

- repeat until all typescript errors are fixed.
- response the conversation to the user.
