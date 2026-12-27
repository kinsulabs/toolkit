---
name: final-audit
description: Audits all the work of a task before the user tries it, corrects the errors it finds, and at the end cleans what the work left open. Looks for hidden errors, unfinished parts, complex or repeated code, components that could be reused, vulnerabilities, and patched tests, and reports them in one table with critical, warning, and informative findings. Also closes servers, worktrees, and temporary files without losing work. Use when the code of a task is built, after the user confirms it, after its merge, or when the user says "final audit" or "final cleanup", in any language.
---

This file only points to the full skill, so its rules live in one place.

Before doing anything else, read `.agents/skills/final-audit/SKILL.md` from the root of the
project and follow it completely. If you cannot find it, stop and tell the user.
