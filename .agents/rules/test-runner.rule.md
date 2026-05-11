---
trigger: model_decision
description: before and after enhancing the test files
---

- run the produced test files. cmd: `yarn test:all`

loop:

- fix the testing errors if there're any, making sure no linting issue before response the conversation
- review the test, re-imagine the test
- enhance the test
- check the terminal for the test result
  end loop:

- repeat until all test errors are fixed.
- response the conversation to the user.
