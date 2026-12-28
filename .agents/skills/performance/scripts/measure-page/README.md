# measure-page

1. **Why does it exist?** The agent cannot open a browser to check a page, but it can measure what the server sends. This script
   says how long the answer takes and how much it weighs.
2. **Why is it better than doing it by hand?** It repeats the request, uses the median, adds the weight of the code and the styles, and
   works the same on Windows, macOS, and Linux.
3. **When else can it be used?** To compare two branches, or to see if an answer is compressed and which `Cache-Control` it has.
4. **Which arguments does it accept?** One address, `--runs <number>` from 1 to 20, and `--help`. Example:
   `node .agents/skills/performance/scripts/measure-page/measure-page.mjs http://localhost:3000/ --runs 5`
5. **What does it need?** Node.js 22.12 or later, and the page running. It installs nothing, saves nothing, and only uses `GET`.
6. **When should we stop using it?** When the project has a tool that measures each change.
7. **How do you use it?**
   1. Build the project for production and start it.
   2. Run the script with the address.
   3. Change one thing, build again, and compare. A page with a session answers with a redirect, and the script says so.
