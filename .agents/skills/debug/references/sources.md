# Sources
Checked on 2026-12-28.

| Rule | Source |
|---|---|
| Reproduce, look instead of guessing, change one thing at a time, write what you tried, and check that it is really corrected | David Agans, *Debugging: The 9 Indispensable Rules* (2002). Summary: https://dougct.github.io/notes/books/debugging |
| Follow the error backwards to its origin, understand it before correcting, look for the same mistake in other places, and mark a workaround as temporary | Andreas Zeller, *Why Programs Fail*: https://www.st.cs.uni-saarland.de/whyprogramsfail/pdf/FixingTheDefect.pdf |
| Possible causes that are tested, dividing the system in half, looking at recent changes, stopping the damage first, and discarded causes as progress | Google, *Site Reliability Engineering*, chapter 12: https://sre.google/sre-book/effective-troubleshooting/ |
| Logs at several points, for several possible causes, with the person repeating the error, and removing them at the end | Cursor, Debug Mode: https://cursor.com/blog/debug-mode |
| Values from the execution help a model more than only the final error | DebugRepair (2026): https://arxiv.org/pdf/2604.19305 and ReLog (2026): https://arxiv.org/abs/2603.29122 |
| A correction can pass its own tests and still be wrong. It happened in 21.8% and 33.0% of the cases with two models | Ahmed and others, *Investigating Test Overfitting on SWE-bench*: https://arxiv.org/pdf/2511.16858v2 |
| Finding the change that broke it | https://git-scm.com/docs/git-bisect |
| The HAR file without cookies or authorization | https://developer.chrome.com/docs/devtools/network/reference/ |

Stopping before any correction, the table of layers, the diagnosis message, not opening the browser, the list of patches, and the limit
of two rounds are KinsuLabs's own rules.
