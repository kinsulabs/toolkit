# Supabase Auth

Taken from its official documentation on 2026-12-27. It was not run, so check each step in the
project. Some options need a paid plan: check it, and tell the user before you depend on one.

**Tell the user once:** the accounts live in the same database as the product, in the `auth` schema,
which its API does not show. Whoever steals the complete database gets both. If they need them apart,
use Better Auth with its own database, or an external service.

## 1. What to configure
| Rule | In Supabase |
|---|---|
| Passwords | Minimum length of 10, and the required characters with digits and symbols. That option also asks for lowercase and uppercase letters, so say it in the form. An older password still signs in, with a `WeakPasswordError` notice. The check of leaked passwords needs a paid plan |
| Codes | They expire after 1 hour by default. Lower it to 10 minutes |
| Passkeys | Experimental, and the API can change. They need an existing and confirmed user. Say it, and let the user decide |
| Authenticator app | Included as second factor |
| Phone as second factor (SMS or WhatsApp) | It is paid apart, for each project, and also each message. Tell the user the current price before turning it on |
| Recovery codes | Experimental. Without them, ask people to register two methods |
| Limits, time and inactivity of the sessions | They need a paid plan. The change applies at the next refresh |
| One Microsoft company | Write its address in "Azure Tenant URL", and add the `xms_edov` claim, so Supabase knows if the email is verified |
| Internal use | Turn off new sign-ups, and invite people from the server |

## 2. The second factor at every door
Every first step gives a session of level `aal1`, also with a password or a social button. Turning on
2FA does not block anything by itself.
- **Server:** in the one function that reads the session, compare the current level with the factors the
  person has verified. If they have one and the level is not `aal2`, send them to the screen of the
  code.
- **Database:** add a policy `as restrictive` that asks for `aal2`. Without the word `restrictive`, another
  policy can open the door.
- With Drizzle or another direct connection, the policies may not apply, as `stack` explains. Then the
  check on the server is the only one.

## 3. Details that cause mistakes
- Verify the user on the server. Do not trust the session that the browser sends.
- Never keep a role or a company in the `user_metadata`: the person can edit it.
- After deleting a user, their token works until it expires, 1 hour by default. In sensitive actions,
  check that the session still exists.
- It joins accounts with the same email by itself. Keep the confirmation of the email on.
- The profile goes in a table of the `public` schema, with its rules, as `database` says.

## Sources
- https://supabase.com/docs/guides/auth/architecture
- https://supabase.com/docs/guides/auth/auth-mfa
- https://supabase.com/docs/guides/auth/auth-mfa/phone
- https://supabase.com/docs/guides/auth/passkeys
- https://supabase.com/docs/guides/auth/sessions
- https://supabase.com/docs/guides/auth/password-security
- https://supabase.com/docs/guides/auth/managing-user-data
- https://supabase.com/docs/guides/auth/identities
- https://supabase.com/docs/guides/auth/social-sign-in/auth-azure
