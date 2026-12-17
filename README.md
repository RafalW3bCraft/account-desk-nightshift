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

The basic CLI is a single-snapshot diagnostic. Run names are local to a workspace. Use trusted, unmodified target checkouts. The fingerprints cover the six relevant source files, not an entire Git history. The analyst and reviewer use Omega Core with separate traced calls and a journaled handoff. The local model sometimes mistakes identifiers for scores, so narrative output stays private. Tirion generated module and test drafts. Codex corrected invalid output, integrated the code, built the test harness and reviewed the measurements. Playwright, Chromium and FFmpeg support verification and recording.

## Run a longer shift

Use the same environment and local model as above. The shift runner combines the live snapshot and Tirion regression check with Omega's native workflow runner. Run these from the repository root in a separate test checkout.

```sh
node shift.mjs example sample
node check-report.mjs .state/shift-example/report.html
node shift-recovery.mjs
```

The sample tests eight controlled inputs. Each includes a pull request and seven issues competing for five places. Labels, assignment state and source order affect the result. For every case the measure tool calls the real MCP implementation and replays the same input in Chromium at 375 and 1280 pixels. It compares top-five order and source links, checks membership and tries to export stale data. Only the initial public snapshot comes from GitHub.

Omega runs a measure tool, an analyst and a reviewer in sequence. The analyst sees counts. The reviewer sees those counts and the analyst's response. Neither agent can edit files or merge changes. The runner records a trace for each agent, checkpoints after each workflow step and journals tool calls. SQLite commits each completed comparison and its event together. A retry fetches only unfinished cases. The recovery command kills a fresh sample process after the analyst checkpoint and asserts that the restarted reviewer finishes without a second measurement or analysis.

A separate continuous run needs a dedicated, persistent Linux machine with a local model and a fresh, clean main checkout at origin/main. Run the command below only when the machine can stay awake for the entire job. The runner targets 365 minutes of continuous comparison after preflight, in batches of 32. It never sleeps to extend the run. It stops early with an error if it exhausts the finite input set. A failed preflight requires review. Do not use a resumed run as uninterrupted evidence.

```sh
node shift.mjs first-night overnight
```

Keep the private database and agent output in .state/. See runs/first-night.jsonl for ordered public events and .state/shift-first-night/report.html for the local report. Inspect the log before publication. Each case ID is reproducible with scenario(id) from matrix.mjs. The input space has 322,560 distinct combinations. This is a capacity bound. Only rows in the actual log count as tested. Checkpoint records identify the next node and batch records contain both agent trace IDs. GitHub credentials, raw API responses and model prose are excluded from the exported log.

### Inspect the evidence

```sh
node check-log.mjs runs/example.jsonl
node check-log.mjs runs/first-night.jsonl "$(git rev-parse HEAD)"
node compare.mjs 322528 32
```

Without a revision, the log reader checks chronology, case identities, per-batch counts and distinct agent traces. Supply the original runner commit to also require the event window, six hours, an uninterrupted overnight run, a verified Tirion proposal and no unexplained gap over five minutes. The gap threshold is a project safeguard. A consistent log alone cannot prove absence of human intervention. It never certifies SonarQube.

The last command replays a bounded set of 32 controlled inputs on the baseline and the review branch. On December 17 UTC the baseline differed from MCP in the top-five ordering in all 32 cases. The candidate matched MCP in all 32. For example, case 322528 showed 6, 4, 7, 1, 3 in the original browser. The candidate and MCP both showed 6, 4, 7, 3, 2. These are test identifiers. The top choice stayed the same in this example.

### Keep local model output bounded

The small local model can respond with unrelated prose. For reproducible runs use two local llama.cpp processes with the same model file. Replace the single server above with these commands in separate terminals. Reserve port 9931 for the test-design request only. Stop that constrained server before returning to general Tirion coding.

```sh
llama-server -m "$MODEL" -a qwen2.5-coder-1.5b-instruct --host 127.0.0.1 --port 9931 --ctx-size 12288 --parallel 1 --jinja --grammar-file orders.gbnf
llama-server -m "$MODEL" -a qwen2.5-coder-1.5b-instruct --host 127.0.0.1 --port 9932 --ctx-size 12288 --parallel 1 --jinja
```

Export `SHIFT_SPLIT_MODEL=1` in the test terminal. Tirion chooses among four input orders with known ownership first. The grammar constrains the test input only. Both the browser and MCP must compute their own results. The Omega analyst and reviewer use the unrestricted local model on port 9932. Sample mode records an invalid proposal for review so that crash recovery can still be tested. Overnight mode requires a valid proposal and a passing replay.
