---
name: final-audit
description: Audits all the work of a task before the user tries it and corrects the errors it finds. Looks for hidden errors, unfinished parts, complex or repeated code, components that could be reused, vulnerabilities, and patched tests, and reports them in one table with critical, warning, and informative findings. With the phrase "clean project", also closes servers, removes worktrees and temporary files without losing work, asks about finished pending documents, and finds code left over from what was deleted. Use when the code of a task is built, after its tests pass, or when the user says "final audit", "clean project", or asks to start the cleanup, in any language.
---

This file only points to the full skill, so its rules live in one place.

Before doing anything else, read `.agents/skills/final-audit/SKILL.md` from the root of the
project and follow it completely. If you cannot find it, stop and tell the user.
