# read-lighthouse

1. **Why does it exist?** A Lighthouse report has thousands of lines, and an agent that reads it complete spends many tokens. This
   script shows only the measurements and what can improve.
2. **Why is it better than reading it by hand?** It orders the corrections by what they gain, and leaves out the private values of the
   addresses.
3. **When else can it be used?** To compare reports from before and after a change, one at a time.
4. **Which arguments does it accept?** One or several files, and `--help`. With several, it uses the one with the median score. Example:
   `node .agents/skills/performance/scripts/read-lighthouse/read-lighthouse.mjs report.json`
5. **What does it need?** Node.js 22.12 or later, and a report saved with "Save as JSON". It installs nothing and only reads.
6. **When should we stop using it?** When the reports are read by another tool of the project.
7. **How do you use it?**
   1. The user runs Lighthouse and saves the JSON file.
   2. Run the script with the path of the file.
   3. If it says that the reports are of different pages, read them apart.
