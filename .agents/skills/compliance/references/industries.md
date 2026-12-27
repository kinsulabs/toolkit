# Industries and data that need more care

Open only the section that applies. In health, minors, finance, and biometrics, the product does not
use real data in production until the user confirms that a specialist reviewed it.

## How to research any industry
1. Search for the ministry or the regulator of that industry in each country. It often has rules
   apart from the privacy law.
2. Ask the user if they need a license, a registration, or a responsible professional. Do not assume
   it.
3. Look for four things: who can see the data, how long it is kept, where it can be stored, and what
   must be audited.
4. If the clients are companies, ask if they demand something in their contracts.

## Health
- Any data that shows the health of a person counts: a diagnosis, an appointment with a specialist,
  or a prescription.
- **Each access is recorded:** who saw which record, and when. Not only the changes.
- Medical records have their own periods, longer than the ones of an account, so a request to delete
  them can be refused. Colombia: 15 years, Resolución 839 de 2017. Mexico: 5 years,
  NOM-004-SSA3-2012.
- **United States: HIPAA** applies to clinics, insurers, and the companies that work for them, not
  to every health application. It needs a signed contract (BAA) with each provider that touches the
  data, also the hosting. HIPAA sets no period for medical records: the states do. A reform of its
  security rule is not final yet.
- A provider without a BAA cannot receive the data, and its free plan rarely includes one.
- Official: https://www.hhs.gov/hipaa/index.html

## Payments
- **Never touch the card.** Send the person to the page of the provider, such as Stripe, or use its
  component. The page of the provider leaves fewer PCI DSS requirements for the company than a form
  inside the product.
- Never write a card number or its security code in the database, the logs, or a message.
- Save only the ID that the provider gives, the last four digits, and the state.
- If the card must pass through the product, stop: it needs a specialist in PCI DSS.
- Official: https://www.pcisecuritystandards.org

## Finance
Loans, investments, wallets, insurance, and moving the money of others usually need a license.
Research the financial regulator, identity checks (KYC), and laws against money laundering, which
ask to keep data for years. This topic was not researched in depth: start with "How to research any
industry".

## Minors
- "Our users are adults" must be true. If the product attracts children, the box "I am 18" is not
  enough.
- Look for the age of each country, and for the permission of the parents and how it is checked.
- Collect less, no advertising based on their data, profiles private from the start, and an easy way
  for the parents to see and delete.
- United States: COPPA protects children under 13, and asks for a written policy of how long data is
  kept. Brazil: Lei 15.211 is in force since March 2026, and does not accept only the word of the
  user.
- Official: https://www.ftc.gov/business-guidance/privacy-security/childrens-privacy

## Biometrics
A face, a finger, or a voice, used to recognize a person. Most laws treat it as sensitive. Prefer
passkeys: the biometric data never leaves the device. If the product stores it, it needs separate
permission, another way to do the same, and a specialist. It is not the same as the "fingerprint" of
a browser, which is in section 5 of `baseline.md`.

## AI in the product
- Tell people when they talk to an AI, and mark generated content where the law asks for it.
- If it decides about jobs, credit, health, education, or services of the state, it can be of high
  risk. The person must be able to ask for a human review. Stop and research it.
- Write in the inventory what is sent to the model, to which provider, for how long it is kept, and
  if it trains with it.
- European Union: the AI Act has different dates by obligation. The ones about telling people apply
  since August 2026, and the ones for high risk begin on 2027-12-02. Check the current ones:
  https://digital-strategy.ec.europa.eu/en/policies/regulatory-framework-ai

## Education, employees, and accessibility
Not researched in depth. Search for the rules of students (in the United States, FERPA), the labor
law before monitoring employees, and the accessibility law of each country. For accessibility, WCAG
is the common technical reference: https://www.w3.org/WAI/standards-guidelines/wcag/

## Selling to consumers
Outside privacy, but it changes the product: total price with taxes, how to cancel, refunds, and the
right to withdraw from an online purchase. Research the consumer authority of each country. For
subscriptions, also look for the notice before each renewal. The `payments` skill has the starting
rules, and the law of the country wins.
