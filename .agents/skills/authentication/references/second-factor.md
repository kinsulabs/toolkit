# Second factor

Read it before building or changing a method of the second factor.

## 1. Turning it on
1. Ask who they are again.
2. Show the methods in the order of the skill, with one line about each.
3. **Confirm that it works before turning it on:** a first code from the app, or the first code that
   reached the phone.
4. Give the recovery codes. The person says that they saved them before continuing.
5. Recommend a second method, so that losing one device does not close the account.
6. Close the sessions that were open before, except this one, and send a notice.

**Turning it off or changing it** needs a factor they already have. If 2FA is required for them, they
can change the method, but not stay without one.

## 2. Recovery codes
- Use the ones of the tool. If it lets you choose, give 10, each one for a single use.
- Show them once, with "Copy" and "Download". Do not send them by email or chat.
- Store them protected, as the tool does. Never in plain text or in logs.
- When one is used, send a notice and say how many are left. New codes cancel the old ones.

## 3. Authenticator app
- Show the QR code, and also the key as text, because some people open the page on that same phone.
- Use the standard: 6 digits every 30 seconds. Any app works, so do not name only one.
- The same code cannot be used twice.

## 4. WhatsApp and SMS
Both depend on the phone number. If someone takes the number, or the person writes the code on a fake
page, the attacker enters. Say it in simple words, and recommend an app or a passkey next to it.

**The limits are not here.** How many codes can be sent, to which countries, how much can be spent,
and how many times a code can be tried is in `.agents/skills/security/references/limits.md`. Do not
publish a screen that sends messages before those limits work on the server. Fraud groups use these
screens to send thousands of paid messages, and the user pays for them.

What the person sees:

| Moment | Screen |
|---|---|
| Choosing where it arrives | Only the methods they verified, with a hidden number, such as `••• ••67`. Remember their choice |
| Writing the number the first time | Country and number apart, and the complete number to confirm it before sending |
| Waiting for the code | Which channel was used, and "Send again" turned off with the time that is left. The server decides that time |
| It does not arrive | After the first resend, offer another method they have: app, recovery code, or the other channel |
| Too many attempts | "Wait X minutes", and the other methods. Do not say if the account exists |
| Wrong or expired code | The same message for both, with a way to ask for a new one |

- The code field accepts pasting and uses `autocomplete="one-time-code"`.
- The message has the name of the product, the code, when it expires, and "Do not share it". No link.
- A new code cancels the earlier ones, or the same one is sent again while it is valid. Never leave
  several valid codes.
- **WhatsApp:** it needs a business account in Meta and an approved message of the "authentication"
  type. Confirm that the number uses WhatsApp, and say that the code goes there.
- If WhatsApp fails, do not send an SMS alone without telling the person. Each one is a new message,
  and it counts in the same limits.

## 5. Remembering a device
- "Do not ask again on this device" is off by default, and says not to use it on shared computers.
- The number of days is in `compliance`. Count them from the last time that the code was asked, not from
  the last sign-in, or a device in use would never ask again.
- Administrators and sensitive data: never. The server refuses it, not only the screen.
- It only skips the second factor, never the first one.
- Let the person forget all the devices. Do it also when the password or the second factor changes.
  Closing the sessions does not always do this: check it in the tool.

## Sources
- https://pages.nist.gov/800-63-4/sp800-63b.html
- https://pages.nist.gov/800-63-4/sp800-63b/events/
- https://cheatsheetseries.owasp.org/cheatsheets/Multifactor_Authentication_Cheat_Sheet.html
- https://www.twilio.com/docs/verify/developer-best-practices
- https://www.twilio.com/docs/verify/preventing-toll-fraud
- https://developers.facebook.com/documentation/business-messaging/whatsapp/templates/authentication-templates/authentication-templates/
