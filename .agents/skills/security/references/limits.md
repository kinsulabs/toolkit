# Limits of attempts, messages, and cost

A limit stops someone who guesses passwords, copies all the data, or makes you pay. When it is reached, the
server answers `429 Too Many Requests`.

**The numbers of this page are the starting values of KinsuLabs, not a standard.** Show them to the user in
the plan, change them if the product needs it, and write the decision as `tracking` says. Keep them in one file
of the project, never repeated in each endpoint.

## Categories
| Operation | Limit | Counted by |
|---|---|---|
| Sign in with a password, or write a code | See "Guessing a password or a code" | Account, and also IP address |
| Send a code or a message | See "Sending codes" | Number, account, IP address, country, and total |
| Create an account, or recover one | 5 per hour | IP address |
| Change permissions, pay, or change the way to sign in | 10 per hour | Person |
| AI, reports, exports, and uploads | 20 per hour, and a maximum cost | Person, and company |
| Create, change, or delete | 60 per minute | Person |
| Read | 300 per minute | Person, or IP address without a session |

Messages from another service, such as a payment provider, are not counted by IP address: they arrive together, and their
signature protects them. Count only the ones with a false signature. How much a paid plan allows is in `payments`.

If an operation fits in two rows, use the stricter one. Offices, universities, and phones share an IP address:
for the rows counted by IP address, use a higher number if real people are blocked, and never count only by it.

## Guessing a password or a code
- **Password:** 5 wrong attempts in 15 minutes for each account. Then a wait that grows: 1, 5, 15, and 60
  minutes. By IP address, 20 in 15 minutes, for someone who tries one password in many accounts.
- **Code:** 5 wrong attempts, and the code stops working. It lasts 10 minutes at most, works once, and a new
  one cancels the old one.
- **A new code does not give new attempts.** Count the wrong ones of the account, not of each code: 10 in one
  hour, and then the same wait that grows.
- **Never block an account forever** because of wrong attempts: another person could do it on purpose. Offer
  another way to enter, and send a notice. NIST asks that a way to sign in is disabled before 100 failures in a
  row: count them too, and ask the person to recover the account.
- The answer is the same for a wrong password, an account that does not exist, and a blocked one, except for
  the time to wait. Count the attempts of emails without an account too, or the wait will reveal which ones exist.

## Sending codes by SMS, WhatsApp, and email
Criminals ask for thousands of messages to numbers that pay them, and you receive the bill (SMS pumping).
**SMS and WhatsApp use the same counters:** changing the channel does not start again.

| Counted by | Starting limit |
|---|---|
| The same number or email | 1 at a time. Wait 30, 60, and 120 seconds between them. 3 per hour, and 6 per day |
| Account | 3 per hour, and 2 different numbers per day |
| IP address | 10 per hour |
| Numbers that start the same: the country code and the next 4 digits | 20 per hour. They usually come in a series |
| Country | Only the countries on the list. Each one has a maximum per day |
| The whole product | A maximum cost per day and per month |

1. **List of countries.** Ask the user where their customers are, and allow only those, in the code and in the
   panel of the provider. The provider can come with other countries open.
2. **Maximum cost.** Ask the user for the amount before publishing. Warn at 50% and 80%. At 100%, stop SMS and WhatsApp,
   keep the passkey, the codes application, and the email for what `authentication` allows, and warn the team.
   Use the limits of the provider too, because yours can fail.
3. **Before sending,** check in this order: valid number, allowed country, mobile line if the provider can tell,
   limits, and a check against robots. The last step is to send.
4. **Send only when there is a reason:** a person who already passed the first step, with a password or a
   social button; a person with an open session who verifies a new number; or a new account that passed the check
   against robots. Never leave a public endpoint that sends to any number.
5. **Watch how many codes are used.** If less than half of 20 or more codes in one hour are used, in one country
   or in total, warn the team and stop that country until someone reviews it.
6. **Turn off what you do not use,** such as calls, and turn on the protection against fraud of the provider.
7. The message has the name of the product, the code, and how long it lasts. Never a link.
8. The answer is the same if the number or the email has no account.

What the person sees, such as when "send again" appears or which other way is offered, belongs to
`authentication`.

## Services that charge by use
AI, maps, email, storage, and similar ones: a maximum cost in the panel of the provider, an alert, a limit for
each person, and the key only on the server. If the provider has no maximum, use alerts and your own counter.

## How to build it
- **Shared counters.** With several servers, or with functions such as the ones of Vercel, the memory of each one is
  different and the limit does not work. Use the "Backend cache" of `PROJECT.md`, or the database if there is
  none. Check what your library does: Better Auth keeps them in memory by default, and turns the limit off in
  development.
- **Add one and check in the same step,** so two requests at the same time cannot both pass.
- **Check before the expensive work,** and after knowing who the person is, when there is a session.
- **The real IP address:** take it from the header of your own proxy or hosting, never from an
  `X-Forwarded-For` that anyone can write. In IPv6, count the first 64 bits.
- **If the counter does not answer:** close signing in, codes, messages, payments, and AI, and leave reading open.
- **The answer:** `429`, with `Retry-After` in seconds and a simple message. The same limit on every way to do it:
  the page, the API, and the server action.
- **The protection of the domain,** such as Cloudflare or the firewall of Vercel, stops large attacks before the
  application. It does not know the accounts, so you need both.
- Write the limits that were reached in the logs, without the code and with only the last 2 digits of the number.

## Tests
- The attempt after the limit receives `429` with `Retry-After`, and after the wait it works again.
- Asking for a new code does not give more attempts, and changing from SMS to WhatsApp does not either.
- A country outside the list does not send anything.
- With the maximum cost reached, nothing is sent, and there is another way to enter.
- Use the test mode of the provider. Never send real messages in an automatic test.

## Criteria for the plan
- [ ] Each new entrance has its category, and its limit is shared between servers
- [ ] [If it sends messages] Number, account, IP address, series, country, and total cost have a limit
- [ ] The list of "Tests" of this page gives the expected result

Official pages:
- https://api-security.owasp.org/editions/2023/en/0xa4-unrestricted-resource-consumption/
- https://www.twilio.com/docs/verify/preventing-toll-fraud
- https://www.twilio.com/en-us/blog/best-practices-retry-logic-sms-2fa
- https://www.twilio.com/docs/usage/anti-fraud-developer-guide
- https://nvlpubs.nist.gov/nistpubs/SpecialPublications/NIST.SP.800-63B-4.pdf
- https://better-auth.com/docs/concepts/rate-limit
- https://www.rfc-editor.org/rfc/rfc6585
