# ISO 27001, SOC 2, and other standards

## Explain it like this
| | What it is | Who gives it | Does this product need it? |
|---|---|---|---|
| Privacy law, such as the GDPR | An obligation | Nobody certifies "being legal" | If there are people of that place, yes |
| ISO/IEC 27001 | An international standard to manage security in a company. It ends in a certificate | An accredited certification body | Only if clients or a contract ask for it. Common outside the United States |
| SOC 2 | A report of an auditor about the controls of a company. It is not a certificate | An independent accounting firm (CPA) | Only if clients ask for it. Common when selling to companies in the United States |
| NIST CSF 2.0 | A free guide to organize security | Nobody. It is used as a reference | A good start for everyone |

A product is never "ISO 27001" or "SOC 2". A company is, for a scope that includes people,
providers, and processes. Code alone cannot reach it.

SOC 2 has two types: type 1 looks at one day, and type 2 at several months. If a client asks for it
"now", tell the user that type 2 needs months of evidence, so it is better to begin saving it early.

## What to do
1. Ask who asks for it, which one, and by when. If nobody asks, do not start a certification. Use
   the base.
2. Use **NIST CSF 2.0** as the list of work. It is free, and its tool shows which parts of ISO/IEC
   27001 correspond to each point.
3. Do a gap list in `docs/COMPLIANCE.md`: what exists, its evidence, and what is missing.
4. Tell the user that they need an auditor, and that only the auditor decides.

**The texts of ISO and SOC 2 are paid or protected, and the license of ISO does not allow giving
them to an AI.** Do not ask the user to paste or upload them, do not look for copies, and do not
quote their controls from memory. If the user has a copy, they or their consultant read it, and tell
you in their own words what the product must do.

## Which ISO, by case
Only names, to talk with the consultant. Check the current edition on https://www.iso.org.

| Case | Standard |
|---|---|
| Managing security in the company | ISO/IEC 27001, with 27002 as its guide |
| Privacy | ISO/IEC 27701 |
| Personal data in the cloud | ISO/IEC 27018 |
| Impact assessment of privacy | ISO/IEC 29134 |
| Deleting personal data | ISO/IEC 27555 |
| Health | ISO 27799 |
| AI | ISO/IEC 42001 |

## Evidence that this template already creates
| Topic | Where |
|---|---|
| Each change has a task, a review, and an approval | Issues and pull requests, with `workflow` |
| Decisions and their reason | `docs/DECISIONS.md` |
| What was done and how it was tested | `docs/plans/` and `docs/PROGRESS.md` |
| Secrets out of the code | `secrets` |
| Data, providers, periods, and incidents | `docs/COMPLIANCE.md` |

**Usually missing, and it depends on people:** a review of who has access every few months, a tested
restore of a backup, a check of the providers, training, the process when someone leaves the
company, a plan for incidents, and policies approved by the management.

## Sources
Checked on 2026-12-27.
- https://www.nist.gov/cyberframework and
  https://www.nist.gov/cyberframework/csf-20-informative-references
- NIST SP 1347, how to use those references: https://csrc.nist.gov/pubs/sp/1347/final
- https://www.iso.org/standard/27001 (catalog page)
- SOC 2 criteria: a new version was proposed, for periods from 2027-12-31. Ask the auditor which one
  applies.
