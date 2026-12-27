# Visitor signals: IP address and fingerprint

They help to notice something strange, such as an account that opens from a new device. **They are signals, not
identity:** anyone can copy a browser, and many people can share an IP address.

## Before turning it on in production
An IP address and a fingerprint can be personal data, and in Europe the rule for cookies can apply to them, even
if the browser sends them by itself. `compliance` has the notice, the permission by country, and the
time, in its `references/baseline.md`. Until the notice and the permission of this project are ready, build it and
test it with invented data, and leave it off in production. If you cannot find that skill, ask the user.

- **Collect it only when a person signs in or uses their account.** Never from every visitor.
- **Delete it** when the person removes the device or deletes the account, and at most 12 months after its last
  use. A shorter time of `compliance` wins.
- **If the person refuses or blocks it,** the product still works, with another protection, such as the second factor.
- The limits by IP address of `limits.md` can work meanwhile, with counters that expire.

## What to collect
Only what the browser sends by itself in each request:

| Signal | From | Save |
|---|---|---|
| Browser family | `User-Agent`, or `Sec-CH-UA` | `Chrome` |
| System family | `User-Agent`, or `Sec-CH-UA-Platform` | `Windows` |
| Kind of device | `User-Agent`, or `Sec-CH-UA-Mobile` | `desktop` |
| First language | `Accept-Language` | `es` |
| IP address | The connection, or the header of your own proxy | Apart, never inside the fingerprint, because it changes |

- **Do not use the version** of the browser: it changes every few weeks. The exact version of the
  system is not useful either, because the browsers now send a fixed one.
- If a signal is missing, write `unknown`. It is not an attack.
- Read the `User-Agent` with a maintained tool. Next.js includes `userAgent` in `next/server`. Before you add a
  library, check its license: `ua-parser-js` version 2 uses AGPL.

**Do not collect** the canvas, fonts, sound, battery, list of extensions, or position, and do not use the
fingerprint of another company. They need more permission, and the browsers block them. If a product
has real fraud, propose it as a new decision, with `compliance`.

## How to save it
1. Join the four values in a fixed order: `chrome|windows|desktop|es`.
2. Calculate an HMAC-SHA-256 with a key that is only for this, such as `VISITOR_SIGNAL_KEY`. Follow
   `secrets`. Without a key, anyone can calculate every combination.
3. Save it with the account, the session, the date, and the date when it is deleted. For the screen of
   sessions, save also the readable text, such as "Chrome on Windows".
4. When the person signs in, create a **known device**: a random value in a cookie with `HttpOnly`, `Secure`, and
   `SameSite=Lax`, with its hash in the database. It recognizes a device much better than the fingerprint, because
   many people have the same browser and system.

## What to do with it
| What happens | Answer |
|---|---|
| Known device, and the same fingerprint | Nothing |
| New device | Send a notice, and ask for the second factor if the account has it |
| Known device, but another system or kind of device | The cookie may have been copied. Ask them to sign in again |
| The fingerprint changes inside a session | The same |
| Only the IP address changes | Nothing. It is normal in a phone |
| Many accounts enter from the same IP address and fingerprint | Lower limits, and a check against robots |

- **Never let someone in** because the fingerprint matches.
- **Never block only** because of the fingerprint or the IP address. Ask for one more proof.
- Use it only for security. Not for ads, analytics, prices, or following a person in other sites.
- The text of the notice and the screen of sessions belong to `authentication`.

## Criteria for the plan
- [ ] The fingerprint uses only the signals of this page, and is saved with a key and a deletion date
- [ ] It never gives access and never blocks alone
- [ ] It is collected only when signing in or using the account, and the product works without it
- [ ] It is off in production until the notice and the permission that `compliance` asks for are ready

Official pages:
- https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html
- https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/User-agent_reduction
- https://nvlpubs.nist.gov/nistpubs/SpecialPublications/NIST.SP.800-63B-4.pdf
- https://www.edpb.europa.eu/system/files/2024-10/edpb_guidelines_202302_technical_scope_art_53_eprivacydirective_v2_en_0.pdf (Guidelines 2/2023)
