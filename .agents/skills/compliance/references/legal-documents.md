# Legal documents

The templates are in `assets/legal/`, in English. They are a general reference, and no lawyer has
approved them for this product. Never tell the user that they are ready to publish or to sign.

## 1. Which one
**For the product**

| The product | Template |
|---|---|
| Collects any data, with users in Latin America, Europe, or several countries | `privacy-policy-gdpr.md` |
| Collects any data, with users only in the United States | `privacy-policy-us.md` |
| Uses cookies, analytics, advertising, or recognizes devices | `cookie-notice.md` |
| Has accounts, content, or purchases | `terms-of-use.md` |
| Stores data for client companies, in several countries | `dpa-global.md` |
| The same, only in the United States | `dpa-us.md` |
| Handles medical data for a clinic or an insurer in the United States | `business-associate-agreement.md` |

**For the company.** Only when the user asks for one. They are not part of building the product.

| Need | Template | Say this first |
|---|---|---|
| Both sides share secrets | `mutual-nda.md` | It does not allow giving the secrets to an AI tool, also this one. The user must agree or change it with a lawyer |
| Only one side shares them | `one-way-nda.md` | The same |
| Selling a platform to companies | `master-services-agreement.md` | It licenses a platform that the client installs. **It does not deliver the code to the client**, so it does not fit a custom project |
| Paying an advisor, for example with shares | `advisor-agreement.md` | Shares and stock options depend on the country and need a lawyer |
| Hiring in California | `employee-offer-letter.md` | Only for California. "At-will" employment does not exist in most countries. The exhibit about inventions is not included |

The company contracts were written for the United States. In another country, a local lawyer must
adapt them, not only change the name of the law. If the user signs in Latin America, say it before
filling anything.

## 2. How to fill it
1. **Copy** the template to `docs/legal/`, and never edit the original. Name it in the language of
   the product, such as `politica-de-privacidad.md`.
2. **Delete before you add.** Keep only the data, the purposes, and the providers of
   `docs/COMPLIANCE.md`. A policy that says more than the product does is false, and so is one that
   says less.
3. **Fill what is known.** For the rest, ask the user: legal name, tax number, address, email for
   requests, and who answers them. Do not invent it.
4. **Fill the section of each country** in the privacy policy with the ten questions of
   `local-law.md`. Repeat the section for each country.
5. **Choose between the options** marked in brackets, with the user. Arbitration, limits of money,
   and giving up rights are for a lawyer.
6. **Translate** it completely to the language of the people who read it, with the legal words of
   that country. Do not translate the names of the laws.
7. **Review it against the code:** each promise needs something that does it. If the text says "30
   days", a job deletes it in 30 days.
8. **Search for what is left:** `[`, and the "Draft" note.

If the user already has a document from their lawyer, use it. Compare it with the product and show
the differences, but do not rewrite it.

## 3. Publishing
- While one `[ ]` is left, it is not published. The "Draft" note is removed by the user's decision,
  after the review or after your warning.
- Link the privacy policy from the footer, the sign-up, and each form that asks for data.
- Save the version and the date that each person accepted. When it changes in something important,
  tell them, and ask again if it needs permission.
- Keep the old versions in Git. A contract that was signed does not change.
- Do not write who wrote or reviewed the text, unless a real lawyer did it and the user confirms it.
- Signed documents and the data of the people who sign **never** go in the repository.
