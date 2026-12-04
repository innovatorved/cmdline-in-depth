# Contributing to Command Line In Depth

Thanks for helping improve the course. Good contributions include fixing a wrong command or flag, clarifying a kernel explanation, improving accessibility, and adding a check script to a lab.

## Ground rules

- Every command shown in a lesson must run on the course image. Say which image version you tested.
- Explain *why* a command behaves as it does (the kernel or shell mechanism), not only its syntax.
- Cite primary sources only: GNU manuals, the POSIX specification, man7.org, kernel.org and the Bash Reference Manual.
- Lab `check` scripts must exit `0` only when the learner's fix is correct, and print a helpful hint before failing.

## Before you open a pull request

- [ ] `npm test` passes.
- [ ] `npm run build` passes.
- [ ] Any new lab was verified: the solution passes `check` and the starter fails it.
- [ ] The page works at 390px wide and in both themes.
