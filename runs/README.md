# Recovery evidence

The December 17, 2026 UTC recovery sample covers 65.724 seconds including an intentional SIGKILL. It cannot establish six hours of unattended work.

The run used the source files published in [04b065e](https://github.com/RafalW3bCraft/account-desk-nightshift/tree/04b065e5904fb4bd1d95f603e9df426d32b4ce00). The source digest in the first record identifies the code in the local test workspace. No Git revision was attached to that workspace.

The sample tested eight controlled cases. The analyst finished before shutdown. After restart, Omega resumed at the reviewer. Each case ID occurs once. The final seconds field covers only the comparison loop in the resumed process. Use the first and last timestamps for the whole session.

From the project root, inspect the log with `node src/check-log.mjs runs/recovery-sample-2026-12-17.jsonl`. Run `node src/shift-recovery.mjs` in a separate test checkout to reproduce the interruption. See the project README for local model setup.
