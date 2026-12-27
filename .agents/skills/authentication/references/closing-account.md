# Closing the account

Read it before building the screens to deactivate or delete an account.

## 1. Two options
| | Deactivate | Delete |
|---|---|---|
| What it means | A pause. The person can come back | The account ends |
| Sign-in | Signing in offers to reactivate it, unless the company deactivated it: then only the company can | Not possible |
| The data | It stays, hidden from the others | It is erased, except what the law requires |
| Days and what is kept | `compliance` | `compliance` |

Never offer only "Deactivate". Apple and Google ask for a real deletion in the applications of their
stores, and Google also asks for a web page to request it.

## 2. The steps
1. Settings, "Close my account". It is easy to find, and it does not require writing to support.
2. Say in simple words what will be erased, what will be kept, why, and for how long. Take it from
   `compliance`. If it is not decided, ask the user before publishing.
3. Offer to download their data first, if the product has it.
4. **Look for what stops it:**
   - They are the only owner of a company: they transfer it or close it first.
   - They have a paid plan: say what happens with it, and that the next charge is cancelled, also if they only
     deactivate the account.
5. Ask who they are again.
6. Do it, and confirm it by email. If it takes days, say how many.

## 3. The order on the server
1. If they have a paid plan, cancel it in the payment provider, as `payments` says. If the provider does not confirm, do
   not continue.
2. End all the sessions, and stop new ones.
3. Remove the permission given to Google, Apple, or others, if you keep their tokens.
4. Delete or keep the application data and files, as `database` and `compliance` say.
5. Delete the account at the end. If something fails before, it can be tried again.

- Accounts and data can be in two databases. One transaction does not cover both, so each step must be
  safe to repeat.
- Some tools leave a signed token valid for some minutes after the account is deleted. Check on the
  server that the account still exists before a sensitive action.
- A later sign-up with the same email is a new account. It never receives the old data.

## Sources
- https://developer.apple.com/support/offering-account-deletion-in-your-app
- https://support.google.com/googleplay/android-developer/answer/13327111
- https://developers.google.com/identity/siwg/best-practices
