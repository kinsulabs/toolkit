---
name: authentication
description: Rules for how people create an account, sign in, recover access, and close their account, including social buttons, passwords, passkeys, the second factor (2FA) with an app, WhatsApp, or SMS, company single sign-on (SSO), sessions, and changes of email or phone. Use only when the user asks to build, change, review, or fix any part of the access to the product. Do not use it to propose authentication to a user who did not ask for it.
license: MIT
compatibility: Works with any AI agent and stack. It has guides for Better Auth and Supabase Auth.
metadata:
  author: KinsuLabs
  version: "1.4"
---

# Authentication rules

Goal: the right person enters easily, nobody else does, and no one loses their account forever.

**Authentication is not authorization.** This skill answers "who are you?". "What can you do?" is
the work of roles and permissions, in the `database` skill.

## Related skills
| Topic | Skill | If you cannot find it |
|---|---|---|
| The questions, the plan, and the yes before writing code | `tracking` | Show a plan and wait for a yes |
| Which tool, how people get access, and the roles | `stack`, and `PROJECT.md` | Ask the user |
| Attempts, sending codes, IP, device, and bots: every number | `security`, in `references/limits.md` and `references/visitor-signals.md` | Do not turn on SMS or WhatsApp until the user approves limits for each number, account, IP, country, and total cost |
| How long a session lasts, how long a device is remembered, and what is kept after closing an account | `compliance` | With a second factor, sign in again every 24 hours, or after 1 hour without use. Without it, every 30 days |
| Profiles, companies, roles, permissions, and where accounts are stored | `database` | Accounts and profiles go in different tables |
| The addresses of the pages: `/login`, `/signup`, `/logout`, `/forgot-password`, `/reset-password` | `language` | Use these names, always in English. The ones of the tool, such as `/sign-in/email`, do not change |
| Client secrets of Google and others, and `BETTER_AUTH_SECRET` | `secrets` | Never ask for them in the chat |

## 1. Before the plan
1. Read "Type", "How people get access", "Roles", and "Authentication" in `PROJECT.md`. If the tool is
   not chosen, use the `stack` skill for that part. If it is not installed, use `stack-install`.
2. Look at what already exists: screens, sign-in methods, and accounts. A change must not leave
   people out.
3. Ask only what is missing, with the recommended option of this skill:
   - Who enters: consumers, programmers, or people from companies.
   - Which social buttons, and if there are administrators or sensitive data (section 4).
   - If the application can already send emails. It needs that before verifying or recovering an
     account. For SMS or WhatsApp, warn that each message costs money.
4. Read the guide of the tool: `references/better-auth.md` or `references/supabase-auth.md`. For
   another one, use its official documentation, and check every rule of this file against it.

**Never build it by hand.** Do not write your own encryption, tokens, or sessions when the tool
already has them.

## 2. Ways to sign in
**By default:** social buttons, plus email with a password. After the first sign-in, offer to
create a passkey.

**At most three social buttons,** the ones these people already use:

| Who enters | Recommend |
|---|---|
| Consumers | Google, Apple, Facebook |
| Programmers | GitHub, Google, Microsoft |
| People from companies | Microsoft and Google. Add GitHub only if they program |
| One company, internal use | None. Use SSO: read `references/company-access.md` |

- More buttons make people forget which one they used. Show "Last used" on that device.
- If the user will also publish an iPhone application, warn them: with Google, Facebook, or
  similar, Apple asks for another option that hides the email, such as Sign in with Apple. It has
  exceptions, such as applications for companies. Check guideline 4.8.
- Ask each provider only for the name and the email, unless the task needs more.

**Passwords**
- At least 10 characters, with at least one number and one special character. Do not require capital letters.
- That is our rule, not a law. Use another one only when it really applies to the product, as `compliance` says, and
  record it as a decision:

  | It applies to | Rule |
  |---|---|
  | A product for the federal government of the United States (NIST SP 800-63B-4) | 15 characters, or 8 if every account must use a second factor. It forbids requiring numbers or symbols, so do not require them there |
  | The staff that can reach card data (PCI DSS 8.3.6) | 12 characters, with letters and numbers. Keep our special character too |
  | A client or a certification with its own rule in writing | The strictest one of the two |

- Allow up to 64 or more, spaces, any symbol, pasting, and password managers.
- Show the rule before the person writes. Check it in the form, and always on the server too.
- It applies when a password is created or changed. Never block the people who already have an older one.
- Reject common and leaked ones. Do not force periodic changes. Ask for a change only if it was exposed.
- No secret questions and no hints.

**Passkeys**
- They are the first recommendation. Require that the device verifies the person with a
  fingerprint, face, or PIN. Then it counts as the two factors, and no other code is asked.
- Offer them after signing in, after recovering the account, and in the settings. "Not now" always
  works.
- Allow several, each with a name, the date, and a button to delete it.
- Never leave a passkey as the only way in. Keep a verified email or another method.

## 3. Creating the account
1. Verify the email before the account can be used. Delete accounts that nobody
   verified, after the days that `compliance` says.
2. **Same answer for everyone.** Sign-up, sign-in, and recovery never reveal if an email has an
   account: same text, same code, similar time. Send the difference by email, such as "You already
   have an account".
3. **Identify a social account by the provider plus the person's ID in it,** never by the email. In
   Google it is `sub`. In Microsoft it is `oid` with `tid`. An email can change or belong to
   another person later.
4. **Join two accounts only with proof of both.** The provider must confirm that the email is
   verified. If not, the person signs in with their usual method first, and then connects the new
   one from the settings.
5. The account only holds what is needed to sign in. The public profile lives apart, as `database` says.

## 4. Second factor (2FA)
| Who | What to do |
|---|---|
| Administrators and other people with special permissions | Required |
| Products with health, money, or regulated data | Required for everyone |
| The rest | Optional and off by default. Offer it after the first sign-in, and keep it visible in the settings |

The person chooses the method. Show them in this order:

| Order | Method | Notes |
|---|---|---|
| 1 | Passkey | The only one here that a fake page cannot steal |
| 2 | Authenticator app | Free and works without signal |
| 3 | WhatsApp | Easy, but it depends on the phone number |
| 4 | SMS | The last one, and never the only one |

- **Email is never a second factor.** It already recovers the password, so whoever enters the email
  would have both keys. Use it to verify, recover, and send notices.
- **The same protection at every door.** If someone turned on 2FA, ask for it also with a social
  button, an email code, or an API. The only exceptions are a passkey that verified the person, and an
  SSO where the company already asks for it. Many tools ask only with a password: check it.
- Before building any method, read `references/second-factor.md`. It has the recovery codes, the
  screens for SMS and WhatsApp, and the remembered devices.

## 5. Recovering access
- The link or code works once and is only for that request. Codes last 10 minutes at most, and links
  1 hour.
- **Recovering the password never skips the second factor.**
- After a new password: close the other sessions, cancel pending changes of email, send a notice,
  and ask the person to sign in normally.
- **They lost the second factor:** they use a recovery code or another method they already had. Email
  alone is not enough. If they have nothing, a person of the team reviews the case: check the
  identity at the level of the sign-up, wait before giving access, and notify every known contact.
- An administrator can start a recovery, but never sees or chooses the password.

## 6. Sessions and changes to the account
- The server checks the session in every request. The browser is not enough.
- "Sign out" ends the session on the server too. Put it where everyone sees it.
- **Sessions screen:** device, approximate place, last use, "Close" for each one, and "Close all the
  others". The approximate place can be wrong: say so.
- When someone loses their access or closes their account, all their sessions end.
- Notify by email a new device, a new password, a changed method, a used recovery code, and a changed
  email. Each notice says what to do if it was not them, and never includes a code or a password.

**Ask who they are again** before a sensitive action, with a passkey, the second factor, or the
password. An open session is not enough for: changing the email, the phone, the password, or the
second factor; seeing the recovery codes; joining accounts; closing the account; or giving
administrator permissions.

- **New email:** the person confirms it from the new address. The change waits until then. The old
  address receives a notice with a way to stop it. If there is no second factor, the old address
  confirms it too.
- **New phone:** verify it before you save it, and before it receives codes.

## 7. Closing the account
"Deactivate" and "delete" are two different options. Offer both, in the settings, without asking
the person to write to support. Read `references/closing-account.md` before building it.

## 8. Before you finish
Add to the criteria of the plan the ones that apply. Try them by hand with invented accounts before the final
message, and write their tests, which run when `tracking` says:

- [ ] An existing email and an unknown one get the same answer in the three screens.
- [ ] Someone with 2FA cannot reach any private page or API with only the first step, through any
      method. Try each one.
- [ ] With only the first step, they cannot change or delete their account either.
- [ ] A recovery link and a recovery code fail the second time.
- [ ] The server rejects a password without a number, without a symbol, or too short, when signing up, changing it, and
      recovering it. An older password still signs in.
- [ ] A new password closes the other sessions and does not skip the second factor.
- [ ] A social account with an email that is not verified does not enter an existing account.
- [ ] After signing out or losing access, the old session no longer works.
- [ ] Someone without their phone knows what to do, and every screen has another way out.
- [ ] It works with the keyboard, a password manager, and pasting.

Say what you could not test, such as real messages or a real provider. In the final message, list what
the user must configure in each environment, such as the return addresses of each provider.

## Sources
- https://pages.nist.gov/800-63-4/sp800-63b.html: for systems of the United States government. It recommends length, and not
  requiring numbers or symbols. Our rule is different by a decision of the team.
- https://withpci.pages.dev/requirements/8/8.3/8.3.6: the text of that requirement of PCI DSS 4.0.1
- https://github.com/OWASP/ASVS/blob/v5.0.0/5.0/en/0x15-V6-Authentication.md
- https://github.com/OWASP/ASVS/blob/v5.0.0/5.0/en/0x16-V7-Session-Management.md
- https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html
- https://cheatsheetseries.owasp.org/cheatsheets/Forgot_Password_Cheat_Sheet.html
- https://developers.google.com/identity/passkeys/ux/user-journeys
- https://developers.google.com/identity/siwg/best-practices
- https://learn.microsoft.com/en-us/entra/identity-platform/optional-claims-reference
- https://www.microsoft.com/en-us/msrc/blog/2022/05/pre-hijacking-attacks
