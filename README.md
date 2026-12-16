# Account Desk Night Shift

Which issue needs a maintainer first? Night Shift checks whether Account Desk's public browser and MCP handoffs recommend the same next step when they see the same GitHub data.

## First finding

The [target baseline](https://github.com/RafalW3bCraft/account-desk/tree/40e94ec2fbd2dcd39885288163adee6bb3c470c7) returned five commits and zero open items in a December 16, 2026 UTC snapshot. Both interfaces recommended checking release scope for 40e94ec.

A separate controlled replay supplied three ordinary issues. Issue 41 omitted assignment information, 42 had an owner and 43 explicitly had none. In Chromium at 375 and 1280 pixels, the browser suggested assigning 41. MCP selected 43. The distinction matters because missing information gives no evidence that an issue needs an owner. This discrepancy was observed with test data only.

The original target build succeeded. Its suite recorded 135 passes, 7 skips and 0 failures. Three skipped tests involved browser tooling and four needed user namespaces.

## Scope

This new MIT project uses [Account Desk](https://github.com/RafalW3bCraft/account-desk) as a separate test target. Its code remains under its own terms. Any candidate changes stay on [the review branch](https://github.com/RafalW3bCraft/account-desk/tree/hackathon/nightshift-2026). No production deployment, account actions or automatic merges.

Development tools include Tirion with local Qwen2.5-Coder via llama.cpp and Codex for planning, integration, review, testing and documentation. This work is in progress. The unattended run, SonarQube gate and final demo still require verification.

## Reproduce the check

Use Linux, Node 22.18+ (tested on Node 24), npm, curl and a trusted local Chromium executable. Check out this project, then run these commands in its root with fresh sibling paths.

```sh
npm ci --ignore-scripts
git clone https://github.com/RafalW3bCraft/account-desk.git ../desk-before
git -C ../desk-before checkout --detach 40e94ec2fbd2dcd39885288163adee6bb3c470c7
git -C ../desk-before worktree add --detach ../desk-review 57f25a183a1adad593ea41ba8c5a98701628577d
export DESK_BEFORE=../desk-before DESK_ROOT=../desk-review
export CHROMIUM="$(command -v chromium)"
DESK_ROOT="$DESK_BEFORE" DESK_BASELINE=1 npm test
npm test
(cd "$DESK_ROOT" && npm test && npm run build)
```

The browser suite skips when DESK_ROOT is missing. Inspect skips before interpreting any result. With the review branch, a missing assignees field now ranks below explicitly assigned or unassigned issues. The [one-file change](https://github.com/RafalW3bCraft/account-desk/commit/57f25a183a1adad593ea41ba8c5a98701628577d) is available for review. Neither the test nor the report merges it.

## Run the agents

Use a local llama.cpp server with the official [Qwen2.5-Coder 1.5B Instruct GGUF](https://huggingface.co/Qwen/Qwen2.5-Coder-1.5B-Instruct-GGUF). Start this in another terminal with MODEL pointing to the Q4_K_M file.

```sh
llama-server -m "$MODEL" -a qwen2.5-coder-1.5b-instruct --host 127.0.0.1 --port 9931 --ctx-size 12288 --parallel 1 --jinja
```

Install [Tirion](https://www.tirioncode.com/docs/) and configure its build role for the same local model. Use a private workspace. Model output can be wrong. Only measured results drive the comparisons.

```sh
node cli.mjs morning-1
node check-report.mjs .state/morning-1/report.html
node recovery.mjs
```

A run name identifies a single snapshot. Repeat the first command after a failure. Use a new name to collect fresh data. The separate recovery command uses a unique run, kills its own process when the reviewer starts and verifies the journal after restarting. Never run this during a qualifying unattended job on the same workspace.

The CLI checks six relevant source files in each checkout, acquires an exclusive local lock, reads the public GitHub endpoints and persists only ranking fields. It uses Chromium and Account Desk's actual project_handoff RPC implementation on the same snapshot. Each completed stage writes an atomic journal checkpoint under .state/. A changed input digest stops reuse. Keep journals, prompts and raw agent output private.

The Omega analyst receives discrepancy categories and an Omega verification record. The reviewer receives the evidence and analyst output. The report uses measured links and ranks, with separate labels for public data and the synthetic case. A short replay cannot establish overnight autonomy or a passing SonarQube quality gate.

When the controlled fixture exposes ranking drift, Tirion is asked for a different order of the same assignment states. The CLI accepts only an exact permutation and replays it through both interfaces. Unsupported output is referred for review. The CLI gives Tirion no tool permissions and sets offline mode. It independently runs the browser regression suite, rejects missing or skipped evidence and passes the verification record to the Omega agents. A model suggestion is never executed or merged.

### Limits and disclosure

This is a single-snapshot diagnostic. Run names are local to a workspace. Use trusted, unmodified target checkouts. The fingerprints cover the six relevant source files, not an entire Git history. The analyst and reviewer use Omega Core with separate traced calls and a journaled handoff. The local model sometimes mistakes identifiers for scores, so narrative output stays private. Tirion generated module and test drafts. Codex corrected invalid output, integrated the code, built the test harness and reviewed the measurements. Playwright, Chromium and FFmpeg support verification and recording.
