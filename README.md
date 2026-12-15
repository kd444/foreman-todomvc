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

## How it works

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
