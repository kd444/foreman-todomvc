# Playwright's own AI-written tests, checked by Agent Foreman

Playwright ships an example of tests written by its AI test agents: [examples/todomvc](https://github.com/microsoft/playwright/tree/5b2e4316f09a0dd4f2284ada2fbbbdd5eac1efb2/examples/todomvc) (24 tests, from a written test plan). This repo runs one of those tests through [Agent Foreman](https://github.com/kd444/agent-foreman), a Jira app that only lets a ticket reach Done when its tests are proven.

**Foreman breaks the app where the ticket's promise lives. If the agent's test still passes, the test is hollow and Done is refused.**

## What Foreman found

The plan says: click 'Clear completed', and Task 1 and Task 3 are removed from the list. The AI-written test `should-clear-all-completed-todos` clicks the button, then checks only that Task 2 is visible and that the counter says "1 item left". Both were already true before the click.

| Run | Test | Result |
|---|---|---|
| Real app | Playwright's AI-written test | passes |
| 'Clear completed' made to do nothing | same test | **still passes: HOLLOW** |
| 'Clear completed' made to do nothing | same test plus three checks that Task 1, Task 3 and the button are gone | fails: **PROVEN** |

Both runs are real: the red run [49415021672](https://github.com/kd444/foreman-todomvc/actions/runs/49415021672) is the HOLLOW verdict on Playwright's own test (red on purpose: the test passed when it should have failed), and the green run [49417694703](https://github.com/kd444/foreman-todomvc/actions/runs/49417694703) is the strengthened test.

Part of Agent Foreman: [the Jira app](https://github.com/kd444/agent-foreman) · [demo app and CI kit](https://github.com/kd444/foreman-demo-app) · [no-install trial](https://kd444.github.io/foreman-demo-app/try/).

## All 23 of Playwright's AI-written tests

We then ran Foreman on every test in the example, not just the one above: [branch `audit/all-tests`](https://github.com/kd444/foreman-todomvc/tree/audit/all-tests), [CI run 49439222316](https://github.com/kd444/foreman-todomvc/actions/runs/49439222316), one job per test.

**Of 17 tests Foreman could attack, 16 check their promise and 1 is hollow. 6 more promise that something does *not* happen, and Foreman can't attack those.**

- Each test is unchanged. Its promise is written from Playwright's own test plan ([specs/basic-operations.plan.md](specs/basic-operations.plan.md)), or from the test's comments for the five `todo-creation` tests the plan doesn't list. The promises are exactly as below; judge them yourself.
- Foreman erases the quoted text from the page, or makes the quoted button or link do nothing, and reruns the test. A test that still passes is HOLLOW.
- What we left out: the item counter ("1 item left") draws its number in a separate tag, which Foreman can't erase, so no promise quotes it. Checkboxes can't be made dead yet, so the completing tests are attacked through the 'Clear completed' button they promise. `seed.spec.ts`, the 24th file, is a setup stub with no checks.
- 16 of 17 is a good result for Playwright's agents. The one miss is the bulk action, the kind of test that looks right and checks the wrong thing. Foreman also raised no false alarm on the 16 honest tests.

| | Test | Promise | Foreman |
|---|---|---|---|
| C1 | `should-add-single-todo` | Typing a todo and pressing Enter adds 'Buy groceries' to the list. | checks it |
| C2 | `should-add-multiple-todos` | Adding three todos one after another lists 'Buy milk', 'Walk the dog' and 'Finish report'. | checks it |
| C3 | `should-trim-whitespace-from-new-todo` | A new todo typed with leading and trailing spaces is saved as 'Todo with spaces'. | checks it |
| C4 | `should-not-add-empty-todo` | Pressing Enter in the empty input adds nothing: the todo list stays empty. | can't attack |
| C5 | `should-complete-single-todo` | Checking a todo's checkbox marks it complete and the 'Clear completed' button appears. | checks it |
| C6 | `should-uncomplete-completed-todo` | Unchecking a completed todo makes it active again and the Clear completed button disappears. | can't attack |
| C7 | `should-complete-multiple-todos` | Completing the first and third of three todos shows the 'Clear completed' button. | checks it |
| C8 | `should-toggle-all-todos-complete` | Checking the toggle-all control marks all three todos complete and the 'Clear completed' button appears. | checks it |
| C9 | `should-toggle-all-todos-incomplete` | Unchecking the toggle-all control makes all three todos active again. | can't attack |
| C10 | `should-edit-todo-by-double-clicking` | Double-clicking a todo, changing its text and pressing Enter saves it as 'Buy organic milk'. | checks it |
| C11 | `should-cancel-edit-on-escape` | Pressing Escape while editing discards the change: the todo still reads 'Original text'. | checks it |
| C12 | `should-save-edit-on-blur` | Clicking away while editing saves the change: the todo reads 'Schedule dentist appointment'. | checks it |
| C13 | `should-delete-todo-when-edited-to-empty` | Clearing a todo's text while editing and pressing Enter deletes the todo: the list is empty. | can't attack |
| C14 | `should-trim-whitespace-when-editing` | Saving an edit typed with leading and trailing spaces stores the todo as 'Edited task'. | checks it |
| C15 | `should-delete-single-todo` | Clicking 'Delete' on the only todo removes it: the list is empty. | checks it |
| C16 | `should-delete-specific-todo-from-multiple` | Clicking 'Delete' on the second of three todos removes only that todo. | checks it |
| C17 | `should-clear-all-completed-todos` | With Task 1 and Task 3 marked complete, clicking 'Clear completed' removes them from the list and only Task 2 remains. | **HOLLOW** |
| C18 | `should-filter-active-todos` | Clicking 'Active' hides the completed todo and keeps the two active todos listed. | checks it |
| C19 | `add-single-todo` | Typing a todo and pressing Enter adds 'Buy groceries' to the list. | checks it |
| C20 | `add-multiple-todos` | Adding three todos one after another lists 'Buy groceries', 'Walk the dog' and 'Read a book'. | checks it |
| C21 | `add-todo-special-chars` | A todo with special characters is listed exactly as 'Buy @groceries & supplies (urgent!)'. | checks it |
| C22 | `prevent-empty-todo` | Pressing Enter in the empty input adds nothing: the todo list stays empty. | can't attack |
| C23 | `prevent-whitespace-todo` | Pressing Enter with only spaces in the input adds nothing: the todo list stays empty. | can't attack |

## How it works

This section follows the single-test walkthrough, where Playwright's *Clear completed* test is **C1**. In the all-23 audit above, the same test is **C17**.

- The Jira ticket's acceptance criterion is the promise: *With Task 1 and Task 3 marked complete, clicking 'Clear completed' removes them from the list and only Task 2 remains.*
- `tests/foreman/C1.spec.ts` is Playwright's test, unchanged except for a header that ties it to that criterion.
- `.github/workflows/foreman-verify.yml` runs the test on the real app in GitHub Actions. Then it runs the same test again with the promised control on screen but doing nothing (`foreman/counter-take.mjs click`: a click on that button is swallowed before the app sees it, and Foreman counts the swallowed clicks so a break that never happened is never called hollow).
- Agent Foreman reads the run and shows the verdict, the fix and a Proof Replay video on the Jira ticket.

## Run it yourself

```bash
npm ci && npx playwright install chromium
npx playwright test tests/foreman                       # real app: passes
FOREMAN_TEST_FILE=tests/foreman/C1.spec.ts FOREMAN_CRITERION_ID=C1 \
  FOREMAN_CLICK_TARGETS='["Clear completed"]' node foreman/counter-take.mjs click   # FOREMAN-HOLLOW
```

## What's from where

- `tests/` (except `tests/foreman/`) and `specs/`: Playwright's example at commit 5b2e431, Apache-2.0 (`third_party/PLAYWRIGHT-LICENSE`, `third_party/PLAYWRIGHT-NOTICE`). One change: `tests/fixtures.ts` opens the app from this repo instead of demo.playwright.dev.
- `app/todomvc/`: a copy of the TodoMVC demo Playwright hosts at demo.playwright.dev/todomvc ([TodoMVC](https://todomvc.com), MIT).
- `foreman/`, `server.js`, the workflow: Agent Foreman, MIT.
