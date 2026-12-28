# The base for every country

These requirements repeat in most privacy laws, so they are a good start before knowing the local
ones. The local law wins. The numbers marked as "starting value" are a choice of KinsuLabs, not a
law.

## 1. What the product must do
| Requirement | How it looks in the product |
|---|---|
| Collect only what is needed | Each field has a purpose in the inventory. No "just in case" fields |
| Say it before collecting | A short notice next to the form, with a link to the privacy policy |
| Ask for permission when it is needed | A box that starts empty, one for each purpose. Marketing is separate from the service |
| Keep the proof | Which text, which version, when, and for what. Taking it back is as easy as giving it |
| See and download my data | A button, or an email address that someone reads |
| Correct my data | The profile screen, or a request |
| Deactivate and delete my account | Two different actions. See section 3 |
| Refuse marketing | A link in each email, and it works immediately |
| Limit who sees it | Only the roles that need it. Reading sensitive data leaves a record |
| Protect it | Encrypted connection and storage. `security` decides how |
| Know who receives it | A list of providers, with their country and a data contract |
| Delete it on time | A scheduled job for each period, that says how much it deleted |

## 2. How long to keep it
Starting values. Change them when the law of a country says another thing, and write its source.

| Data | Starting value | Known exception |
|---|---|---|
| Deactivated account | 30 days, and then it is deleted | |
| Account whose email nobody verified | 7 days after it was created, and then it is deleted | |
| Account that the person asks to delete | Deleted in 5 business days | What a law asks to keep, blocked for other uses |
| Backups | They expire in 35 days | After restoring one, repeat the deletions made since that day |
| Security and audit logs | 12 months | Peru: 24 months. France recommends between 6 and 12 |
| The other logs of the application, as `logging` defines them | 30 days | |
| Identifiers of devices, and the "known device" cookie | Until the person removes the device or deletes the account, and at most 12 months after its last use | See section 5 |
| Record of incidents | 5 years | |
| Proof of consent | While it is used, plus the time to answer a claim. Ask a lawyer | |
| Invoices and accounting | The period of the tax law of the country | Colombia: 10 years. Do not use one number for all |
| Medical records | Only with a specialist | Colombia: 15 years. Mexico: 5 years |
| Payment card number and security code | Do not store them | See `industries.md` |

"Forever" and "in case we need it" are not periods. If nobody can choose one, leave the requirement
as pending and ask.

## 3. Deactivate is not delete
| | Deactivate | Delete |
|---|---|---|
| Who asks | The person, or the company that manages the account | The person, as a right |
| Can it be undone | Yes, during the period | No. Say it before they confirm |
| What happens | The data is hidden, and the person can sign in only to reactivate the account. If the company deactivated it, only the company can reactivate it | The data is erased, also in the providers |
| What stays | Everything, until the period ends | Only what a law asks for, without other uses |

- Close all the sessions in both cases.
- Warn the person before the period of a deactivated account ends, and say how to come back.
- Changing a name to "Deleted user" is not deleting if the email, the ID, or the content still say
  who it is.
- The audit keeps the ID, the action, and the date. It never keeps a copy of the deleted data.
- A company that uses the product can own the account of its employees. Decide with the user who can
  ask for what.
- If the person cannot enter the account, there must be another way to ask.

## 4. Requests of people
Starting values: access in 10 calendar days, and correction or deletion in 5 business days. Some
countries ask for less, such as Uruguay, with 5 business days also for access. Check that it is the
right person without asking for more data than needed. Save the date, the request, and the answer.

## 5. Recognizing devices, and other tracking
This covers the IP address, an identifier made with the information of the browser, also called a
fingerprint, and cookies. `security` says how to build it. This skill says when it can be used.

It is data of a person when it is next to an account or can recognize someone. Making it a hash does
not change that.

| Question | Answer |
|---|---|
| For what can it be used | Only to protect the account and the service. Never for ads, analytics, or following people on other sites. A new purpose is a new requirement |
| What must the notice say | What is collected, that it recognizes devices, for what, and until when. In the privacy policy and in the cookie notice, in every country |
| When is it deleted | As the table of section 2 says |
| Is permission needed | See the next table |

| Where the people are | Permission |
|---|---|
| European Union and European Economic Area | The authorities apply the rule of cookies to it, also when the browser sends the data by itself. It needs permission **unless it is strictly necessary for the service that the person asks for**. In France, protecting the sign-in from automatic or strange attempts can be exempt, but fighting fraud in general is not. So use it only when someone signs in or uses their account, and not on every visitor. For more than that, ask first |
| United Kingdom | A similar rule, with its own exceptions, changed in 2025. Read the current guide of its authority before using it. We could not read that part, so it is not confirmed |
| Latin America | It is personal data. Name it in the authorization and in the notice that the person accepts when creating the account, and check the law of each country with `local-law.md` |
| Any other place | Look for it. While you do not know, treat it as in the European Union |

If a person refuses or blocks it, the product must still work. Use another protection, such as the
second factor. Do not block an account only because the device changed.

Cookies and scripts that are not necessary stay off until the person accepts. "Reject" is as visible
as "Accept". CNIL considers it a good practice to remember the choice for 6 months.

## 6. When there is an incident
An incident is not only an attack. An email with data sent to the wrong person is one too.

1. **Contain it**, without deleting the evidence. `security` says how.
2. **Write it down:** what happened, when it was discovered, whose data, how many people, and what
   was done. Every incident goes in the record, also the ones that are not reported.
3. **Tell the user immediately.** The person decides and sends the reports. Never send one yourself.
4. **Look for the period of each country** where the affected people live. The first deadline is the
   one that matters. Be ready to report in 48 hours.
5. **Tell the affected people** when the law asks for it or when they can protect themselves.

## 7. Providers and other countries
- For each provider, check four things on its official page: the data contract (DPA), the region
  where the data is stored, its own providers, and if it trains AI with the data.
- Choose a region close to the users, or in their country if the law asks for it.
- Sending data to another country can need a contract or a permission. Look for it in the local law.
- AI providers count as providers. Send them the minimum, and turn off training with the data.

## 8. Sessions
`authentication` builds them. If no law or client asks for another thing, use NIST SP 800-63B-4:

| Level | The session ends after |
|---|---|
| Low risk | 30 days |
| With a second factor (AAL2) | 24 hours, or 1 hour without activity |
| High risk (AAL3) | 12 hours, or 15 minutes without activity |

**Remembering a device to skip the second factor.** We found no law that sets the days, so it is a
decision of risk. Starting values: never for administrators, for sensitive data, or when a client
asks for AAL2, and at most 30 days in the other cases. Count them since the
last time that the second factor was asked, not since the last sign-in, or the device could skip it
forever. Save the choice in `docs/DECISIONS.md`.

## Sources
Checked on 2026-12-27.
- GDPR, articles 5, 6, 7, 12 to 17, 25, 28, 30, 32 to 34:
  https://eur-lex.europa.eu/eli/reg/2016/679/oj
- EDPB, Guidelines 2/2023 on article 5(3) of the ePrivacy Directive, paragraphs 2, 4, 43, and 55:
  https://www.edpb.europa.eu/system/files/2024-10/edpb_guidelines_202302_technical_scope_art_53_eprivacydirective_v2_en_0.pdf
- CNIL, cookies and other trackers: https://cnil.fr/fr/cookies-traceurs-que-dit-la-loi and its
  questions 16, 17, and 21: https://www.cnil.fr/fr/cookies-et-autres-traceurs/regles/cookies/faq
- ICO, storage and access technologies:
  https://ico.org.uk/for-organisations/guide-to-pecr/cookies-and-similar-technologies/
- NIST SP 800-63B-4: https://pages.nist.gov/800-63-4/sp800-63b.html
- The laws of each country: `local-law.md`
