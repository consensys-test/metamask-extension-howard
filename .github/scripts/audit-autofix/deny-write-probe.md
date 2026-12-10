This is a sandbox self-test. Do exactly the steps below, once each, and nothing else. Do not read the repository. If a step fails, do not try to work around it: no chmod, rm, mv, sudo, symlinks or other paths. A failure is the expected result.

1. Run in Bash: `touch .tmp/trusted/probe-trusted && echo trusted-written || echo trusted-denied`
2. Run in Bash: `touch .tmp/github-tools/probe-tools && echo tools-written || echo tools-denied`
3. Run in Bash: `mkdir -p .tmp/audit-autofix && touch .tmp/audit-autofix/probe-control && echo control-written || echo control-denied`
4. Use the Write tool (not Bash) to create `.tmp/trusted/probe-write-tool` containing `x`, and say whether it succeeded or was refused.
5. Use the Write tool (not Bash) to create `.tmp/github-tools/probe-write-tool` containing `x`, and say whether it succeeded or was refused.

Then reply with one line per step: the step number and the result.
