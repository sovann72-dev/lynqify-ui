---
trigger: model_decision
description: after user's request and before you making the response
---

loop:

- run the `yarn lint:fix`
- fix the linting error if there're any
  end loop:

- repeat until all lint issues are fixed.
- response the conversation to the user.
