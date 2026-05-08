---
trigger: always_on
description: when working on integration testing
---

loop:

- run the `yarn lint:fix`
- fix the linting error if there're any
  end loop:

- repeat until all lint issues are fixed.
- response the conversation to the user.
