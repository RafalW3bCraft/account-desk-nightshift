# Account Desk Night Shift

Which issue needs a maintainer first? Night Shift checks whether Account Desk's public browser and MCP handoffs recommend the same next step when they see the same GitHub data.

## First finding

The [target baseline](https://github.com/RafalW3bCraft/account-desk/tree/40e94ec2fbd2dcd39885288163adee6bb3c470c7) returned five commits and zero open items in a December 16, 2026 UTC snapshot. Both interfaces recommended checking release scope for 40e94ec.

A separate controlled replay supplied three ordinary issues. Issue 41 omitted assignment information, 42 had an owner and 43 explicitly had none. In Chromium at 375 and 1280 pixels, the browser suggested assigning 41. MCP selected 43. The distinction matters because missing information gives no evidence that an issue needs an owner. This discrepancy was observed with test data only.

The original target build succeeded. Its suite recorded 135 passes, 7 skips and 0 failures. Three skipped tests involved browser tooling and four needed user namespaces.

## Scope

This new MIT project uses [Account Desk](https://github.com/RafalW3bCraft/account-desk) as a separate test target. Its code remains under its own terms. Any candidate changes stay on [the review branch](https://github.com/RafalW3bCraft/account-desk/tree/hackathon/nightshift-2026). No production deployment, account actions or automatic merges.

Development tools include Tirion with local Qwen2.5-Coder via llama.cpp and Codex for planning, integration, review, testing and documentation. This work is in progress. The unattended run, SonarQube gate and recorded restart still require verification.
