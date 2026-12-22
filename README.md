<a name="playwrights-own-ai-written-tests-checked-by-agent-foreman"></a>

# Agent Foreman checks Playwright's TodoMVC example

The Playwright-published example at [examples/todomvc](https://github.com/microsoft/playwright/tree/5b2e4316f09a0dd4f2284ada2fbbbdd5eac1efb2/examples/todomvc) includes 23 tests and a seed file with no assertions. This repo uses [Agent Foreman](https://github.com/kd444/agent-foreman) to check whether those tests notice selected changes to the app.

**What happens if the “Clear completed” button stops working?** The original test still passed. Three extra assertions made it fail on the same broken behavior.

## What Foreman found

The plan says that clicking “Clear completed” removes Task 1 and Task 3. After clicking, the example test `should-clear-all-completed-todos` checks only that Task 2 is visible and the counter says “1 item left”. Both were already true before the click.

| Run | Test | Historical result |
|---|---|---|
| Real app | Original example test | Passed |
| “Clear completed” does nothing | Same test | Still passed (**HOLLOW**) |
| “Clear completed” does nothing | Same test plus checks that Task 1, Task 3 and the button are hidden | Failed as intended (**PROVEN**) |

In run [49415021672](https://github.com/kd444/foreman-todomvc/actions/runs/49415021672), the workflow failed because the original test missed the blocked click. In run [49417694703](https://github.com/kd444/foreman-todomvc/actions/runs/49417694703), the strengthened test passed on the working app and failed when the button did nothing.

Part of Agent Foreman: [the Jira app](https://github.com/kd444/agent-foreman) · [demo app and CI kit](https://github.com/kd444/foreman-demo-app) · [no-install trial](https://kd444.github.io/foreman-demo-app/try/).

<a name="all-23-of-playwrights-ai-written-tests"></a>

## All 23 tests in the Playwright example

The historical audit ran one job per test on [branch `audit/all-tests`](https://github.com/kd444/foreman-todomvc/tree/audit/all-tests) in [CI run 49439222316](https://github.com/kd444/foreman-todomvc/actions/runs/49439222316).

**Historical results.** The audit ran 13 text checks and four control checks. Foreman reported 16 of 17 checks passed and flagged “Clear completed” (C17) as HOLLOW. Six other tests had no text or control check. The original report noted no false alarms among the 16. These figures describe that run only.

**Text-removal limitation.** In a separate local regression with the Foreman demo kit, removing one copy of a price caused a genuine assertion failure while another copy remained visible. The checker incorrectly reported CAUGHT. We have not revalidated these historical results or established that any TodoMVC verdict was wrong. The “Clear completed” example used a blocked click.

- The audit kept the original test bodies. We based the promises on [specs/basic-operations.plan.md](specs/basic-operations.plan.md) and used the test comments for the five `todo-creation` cases outside that plan.
- Foreman tried removing the quoted text or intercepting a click on the named control. A passing check in the table means the corresponding workflow step succeeded.
- The audit excluded the counter because its number sits in a separate tag. For tests of marking todos complete, Foreman targeted the “Clear completed” label because it could not disable checkboxes. The audit excluded the setup stub `seed.spec.ts`.

| | Test | Promise | Historical result |
|---|---|---|---|
| C1 | `should-add-single-todo` | Typing a todo and pressing Enter adds 'Buy groceries' to the list. | Step passed |
| C2 | `should-add-multiple-todos` | Adding three todos one after another lists 'Buy milk', 'Walk the dog' and 'Finish report'. | Step passed |
| C3 | `should-trim-whitespace-from-new-todo` | A new todo typed with leading and trailing spaces is saved as 'Todo with spaces'. | Step passed |
| C4 | `should-not-add-empty-todo` | Pressing Enter in the empty input adds nothing: the todo list stays empty. | No text or control check |
| C5 | `should-complete-single-todo` | Checking a todo's checkbox marks it complete and the 'Clear completed' button appears. | Step passed |
| C6 | `should-uncomplete-completed-todo` | Unchecking a completed todo makes it active again and the Clear completed button disappears. | No text or control check |
| C7 | `should-complete-multiple-todos` | Completing the first and third of three todos shows the 'Clear completed' button. | Step passed |
| C8 | `should-toggle-all-todos-complete` | Checking the toggle-all control marks all three todos complete and the 'Clear completed' button appears. | Step passed |
| C9 | `should-toggle-all-todos-incomplete` | Unchecking the toggle-all control makes all three todos active again. | No text or control check |
| C10 | `should-edit-todo-by-double-clicking` | Double-clicking a todo, changing its text and pressing Enter saves it as 'Buy organic milk'. | Step passed |
| C11 | `should-cancel-edit-on-escape` | Pressing Escape while editing discards the change: the todo still reads 'Original text'. | Step passed |
| C12 | `should-save-edit-on-blur` | Clicking away while editing saves the change: the todo reads 'Schedule dentist appointment'. | Step passed |
| C13 | `should-delete-todo-when-edited-to-empty` | Clearing a todo's text while editing and pressing Enter deletes the todo: the list is empty. | No text or control check |
| C14 | `should-trim-whitespace-when-editing` | Saving an edit typed with leading and trailing spaces stores the todo as 'Edited task'. | Step passed |
| C15 | `should-delete-single-todo` | Clicking 'Delete' on the only todo removes it: the list is empty. | Step passed |
| C16 | `should-delete-specific-todo-from-multiple` | Clicking 'Delete' on the second of three todos removes only that todo. | Step passed |
| C17 | `should-clear-all-completed-todos` | With Task 1 and Task 3 marked complete, clicking 'Clear completed' removes them from the list and only Task 2 remains. | **HOLLOW** |
| C18 | `should-filter-active-todos` | Clicking 'Active' hides the completed todo and keeps the two active todos listed. | Step passed |
| C19 | `add-single-todo` | Typing a todo and pressing Enter adds 'Buy groceries' to the list. | Step passed |
| C20 | `add-multiple-todos` | Adding three todos one after another lists 'Buy groceries', 'Walk the dog' and 'Read a book'. | Step passed |
| C21 | `add-todo-special-chars` | A todo with special characters is listed exactly as 'Buy @groceries & supplies (urgent!)'. | Step passed |
| C22 | `prevent-empty-todo` | Pressing Enter in the empty input adds nothing: the todo list stays empty. | No text or control check |
| C23 | `prevent-whitespace-todo` | Pressing Enter with only spaces in the input adds nothing: the todo list stays empty. | No text or control check |

## How it works

The single-test walkthrough uses **C1** for “Clear completed”. The full audit uses **C17** for that example. Its C1 covers adding a single todo.

- The Jira ticket's acceptance criterion is the promise: *With Task 1 and Task 3 marked complete, clicking 'Clear completed' removes them from the list and only Task 2 remains.*
- On `main`, `tests/foreman/C1.spec.ts` contains the strengthened test with three additional assertions. The original example is in `tests/deleting-todos/should-clear-all-completed-todos.spec.ts`.
- `.github/workflows/foreman-verify.yml` runs the test on the working app, then runs it again with “Clear completed” still visible. The checker intercepts clicks before they reach the app and counts them.
- Agent Foreman can show the verdict, repair guidance and available Proof Replay footage on the Jira ticket.

## Run it yourself

The commands below target the strengthened C1 on `main`. The expected result for the blocked click is `FOREMAN-COUNTER-TAKE-CAUGHT`.

```bash
npm ci && npx playwright install chromium
npx playwright test tests/foreman                       # real app: passes
FOREMAN_TEST_FILE=tests/foreman/C1.spec.ts FOREMAN_CRITERION_ID=C1 \
  FOREMAN_CLICK_TARGETS='["Clear completed"]' node foreman/counter-take.mjs click
```

## What's from where

- `tests/` (except `tests/foreman/`) and `specs/`: Playwright's example at commit 5b2e431, Apache-2.0 (`third_party/PLAYWRIGHT-LICENSE`, `third_party/PLAYWRIGHT-NOTICE`). One change: `tests/fixtures.ts` opens the app from this repo instead of demo.playwright.dev.
- `app/todomvc/`: a copy of the TodoMVC demo Playwright hosts at demo.playwright.dev/todomvc ([TodoMVC](https://todomvc.com), MIT).
- `foreman/`, `server.js`, the workflow: Agent Foreman, MIT.
