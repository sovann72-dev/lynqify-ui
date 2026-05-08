---
trigger: model_decision
description: when working with testing
---

- run the produced test files

loop:

- fix the testing errors if there're any, making sure no linting issue before response the conversation
- review the test, re-imagine the test
- enhance the test
  end loop:

- run the produced test files before you want to response the conversation with user.
