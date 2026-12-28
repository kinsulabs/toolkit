---
name: logging
description: Decides what the product writes in its logs, with which fields and level, in development and in production, so that one request can be followed from start to end with its trace ID. Also defines the number that a person sees when something fails, how support finds it, and the alerts that warn before the users do. Use when building something that runs on the server, calls another service, or can fail, when adding or reading a log, when creating an error page or an error answer, or when connecting a monitoring service.
---

This file only points to the full skill, so its rules live in one place.

Before doing anything else, read `.agents/skills/logging/SKILL.md` from the root of the
project and follow it completely. If you cannot find it, stop and tell the user.
