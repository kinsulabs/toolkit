# Better Auth

Checked on 2026-12-27 with version 1.7.32. If the project uses another one, check the options in its
documentation before you use them. Where the accounts are stored is in the `database` skill.

## 1. Options that this skill needs
| Rule | Option | By default |
|---|---|---|
| Password of 10 characters | `emailAndPassword.minPasswordLength: 10` | 8 |
| One number and one special character | It has no option. Use the code below | Not checked |
| Verify the email, and same answer for an existing one | `emailAndPassword.requireEmailVerification: true` | Off. An existing email gets an error that reveals it |
| Notice to the person who already had an account | `emailAndPassword.onExistingUserSignUp` | None |
| Close the sessions after a new password | `emailAndPassword.revokeSessionsOnPasswordReset: true` | Off |
| Leaked passwords | Plugin `haveIBeenPwned` | Not installed |
| Passkey that verifies the person | `@better-auth/passkey`, with `authenticatorSelection.userVerification: 'required'` | `preferred`, which does not guarantee two factors |
| Delete the account | `user.deleteUser.enabled: true` | Off |
| Change the email | `user.changeEmail.enabled: true`, with `sendChangeEmailConfirmation` | Off |
| Length of the session and inactivity | The code of section 2 | 7 days, and it renews |
| Internal use | `disableSignUp: true` in the password and in each provider | Anyone can sign up |
| One Microsoft company | `tenantId` with the ID of that company | Do not leave `common` |

- Do not use `trustedProviders` to join accounts: it joins them even if the email is not verified.
- Do not use its admin or organization plugins for roles or companies. They live in the database of
  the application, as `database` says.
- `deleteUser` removes only the account. First the application deletes its own data: follow
  `references/closing-account.md`.
- Its own limit of attempts is off in development, and it counts in the memory of each server. The
  `security` skill says how to configure it.
- `twoFactor` with `otpOptions.sendOTP` offers that channel to everyone with 2FA. Send it to the
  verified phone, never to the email.

### The number and the special character
Put the function in a file that the form can use too, and the check at the **start** of `hooks.before`. If you also use the
code of section 2, it is the same hook: write it before its first line.

```ts
export const hasNumberAndSymbol = (password: string) =>
  /\d/.test(password) && /[^\p{L}\p{N}\s]/u.test(password)

// In these, the new password comes in `password`. In all the others, it comes in `newPassword`.
const NEW_PASSWORD_PATHS = ['/sign-up/email', '/email-otp/reset-password', '/admin/create-user']

hooks: {
  before: createAuthMiddleware(async (ctx) => {
    const password = ctx.body?.newPassword
      ?? (NEW_PASSWORD_PATHS.includes(ctx.path) ? ctx.body?.password : undefined)
    if (password !== undefined && !hasNumberAndSymbol(String(password))) {
      throw new APIError('BAD_REQUEST', { code: 'PASSWORD_NEEDS_NUMBER_AND_SYMBOL' })
    }
  }),
},
```

Do not check `password` in every path: signing in and turning on 2FA send the current one, and an older password would
stop working. If you add a plugin that creates passwords, look at its paths, and add a test.

## 2. The second factor at every door
**The plugin only asks for 2FA when the person signs in with a password.** Tested: with a social
button or an email code, someone with 2FA turned on gets a complete session, and can even delete the
account.

Correct it with marks in the session. The same code controls the remembered devices and the length of
the sessions, because the plugin alone does neither as this skill asks. Section 4 says what was tested.

```ts
const DAY = 24 * 60 * 60 // seconds
// The numbers come from the `compliance` skill.
const REMEMBER_DEVICE = 30 * DAY
const WITHOUT_SECOND_FACTOR = { total: 30 * DAY, idle: Infinity }
const WITH_SECOND_FACTOR = { total: DAY, idle: 60 * 60 }

const VERIFY_PATHS = [
  '/two-factor/verify-totp', '/two-factor/verify-otp', '/two-factor/verify-backup-code',
]
const STRONG_PATHS = [...VERIFY_PATHS, '/passkey/verify-authentication'] // with userVerification: 'required'
// In these, the plugin asks for the code, except on a remembered device.
const PLUGIN_PATHS = ['/sign-in/email', '/sign-in/username', '/sign-in/phone-number']
const OPEN_PATHS = ['/get-session', '/sign-out', ...VERIFY_PATHS]
const ENTRY_PREFIXES = ['/sign-in/', '/callback/', '/oauth2/callback/']
const REMEMBER_COOKIE = 'second_factor_at'

type SessionData = {
  user: { twoFactorEnabled?: boolean | null; [key: string]: unknown }
  session: { secondFactor?: boolean | null; [key: string]: unknown }
}

// required: true for administrators and for products where everyone needs 2FA
export const needsSecondFactor = (data: SessionData, required = false) =>
  (required || Boolean(data.user.twoFactorEnabled)) && !data.session.secondFactor

const secondsSince = (date: unknown) => (Date.now() - new Date(date as string).getTime()) / 1000

const hasEnded = ({ user, session }: SessionData) => {
  const strict = Boolean(user.twoFactorEnabled || session.secondFactor)
  const limit = strict ? WITH_SECOND_FACTOR : WITHOUT_SECOND_FACTOR
  return secondsSince(session.createdAt) > limit.total
    || secondsSince(session.lastUsedAt ?? session.createdAt) > limit.idle
}
```

Inside `betterAuth({ ... })`. `canRememberDevice(userId)` is a function of the application: it answers `false`
for administrators and for sensitive data.

```ts
session: {
  expiresIn: WITHOUT_SECOND_FACTOR.total, // the longest one. hasEnded closes the others before
  additionalFields: {
    // input: false, so the browser cannot write them
    secondFactor: { type: 'boolean', required: false, defaultValue: false, input: false },
    lastUsedAt: { type: 'date', required: false, input: false },
  },
},
databaseHooks: {
  session: {
    create: {
      before: async (session, ctx) => {
        const path = ctx?.path ?? ''
        let secondFactor = STRONG_PATHS.includes(path)
        if (ctx && PLUGIN_PATHS.includes(path)) {
          // Here only a remembered device skipped the code. Accept it while it is recent.
          const cookie = ctx.context.createAuthCookie(REMEMBER_COOKIE)
          const value = await ctx.getSignedCookie(cookie.name, ctx.context.secret)
          const [userId, askedAt] = value ? value.split('!') : []
          secondFactor = userId === session.userId
            && secondsSince(Number(askedAt)) < REMEMBER_DEVICE
            && await canRememberDevice(session.userId)
        }
        return { data: { ...session, secondFactor, lastUsedAt: new Date() } }
      },
    },
  },
},
hooks: {
  before: createAuthMiddleware(async (ctx) => {
    if (!ctx.headers) return
    const { authCookies, secret, internalAdapter } = ctx.context
    const token = await ctx.getSignedCookie(authCookies.sessionToken.name, secret)
    const data = token ? await internalAdapter.findSession(token) : null
    if (!token || !data) return
    if (hasEnded(data)) {
      await internalAdapter.deleteSession(token)
      return
    }
    if (secondsSince(data.session.lastUsedAt) > 60) {
      await internalAdapter.updateSession(token, { lastUsedAt: new Date() })
    }
    // Better Auth's own routes: with only the first step, nobody changes or deletes the account.
    if (OPEN_PATHS.includes(ctx.path)) return
    if (ENTRY_PREFIXES.some((prefix) => ctx.path.startsWith(prefix))) return
    if (needsSecondFactor(data)) {
      throw new APIError('FORBIDDEN', { message: 'SECOND_FACTOR_REQUIRED' })
    }
  }),
  after: createAuthMiddleware(async (ctx) => {
    if (!VERIFY_PATHS.includes(ctx.path) || ctx.context.returned instanceof Error) return
    const current = ctx.context.session?.session
    if (current) {
      await ctx.context.internalAdapter.updateSession(current.token, { secondFactor: true })
    }
    const userId = ctx.context.newSession?.user.id ?? ctx.context.session?.user.id
    if (userId && ctx.body?.trustDevice) {
      const cookie = ctx.context.createAuthCookie(REMEMBER_COOKIE, { maxAge: REMEMBER_DEVICE })
      const value = `${userId}!${Date.now()}`
      await ctx.setSignedCookie(cookie.name, value, ctx.context.secret, cookie.attributes)
    }
  }),
},
```

`createAuthMiddleware` and `APIError` come from `better-auth/api`. The new fields need a migration.
Leave `session.cookieCache` off: with it, a session that ended can continue.

**In the application:** the one function that reads the session on the server also calls
`needsSecondFactor`, with `required` when the role or the product demands it. If it is true, it answers
"no access" and sends the person to the screen of the second factor, or to turn it on if they do not
have one. Never check it only in a page or in the browser.

If someone creates a passkey to comply, their open session does not change: ask them to enter with it.

If you add another way to enter, such as SSO or a magic link, decide if it goes in `STRONG_PATHS`,
and add a test. A path that is not in the list asks for the second factor, so a mistake closes the
door instead of leaving it open.

People who entered only with a social button have no password. For them to turn on 2FA, use
`allowPasswordless: true`, and ask who they are again first.

## 3. Remembered devices and length of the session
- **The plugin alone never forgets a device that is used.** Each sign-in starts its 30 days again
  (`trustDeviceMaxAge`). The code of section 2 counts from the last time that the code was asked, and then
  asks again.
- **The browser decides to send `trustDevice: true`.** For an administrator, `canRememberDevice` makes the
  server ignore it: their session stays without `secondFactor`, and the application asks for the code.
  Do not show them that option.
- Closing the sessions does not forget the device. To forget it, delete
  its records in the `verification` table, the ones whose `identifier` starts with `trust-device-` and
  whose `value` is the ID of the person.
- **Length:** by default, a session lasts 7 days and renews without a final limit. `expiresIn` with
  `disableSessionRefresh: true` gives a fixed limit, but one for everyone and without inactivity. That is
  why `hasEnded` exists.
- Any request counts as activity. If a page asks for the session by itself every few minutes, the inactivity
  never arrives: stop it when nobody uses the page.
- Read the session on the server with `auth.api.getSession`, never directly from the table, or these
  rules do not run.

## 4. What was tested
On 2026-12-27, with version 1.7.32, SQLite, and the exact code of section 2, without an AI agent:
password, authenticator app, recovery codes, an email code, a simulated social provider, a remembered device,
an administrator, and the ends of the session with changed dates. A passkey, in Chrome with a virtual device.

On 2026-12-28, with the same version, the code of the number and the special character: signing up, changing, recovering by
link and by code, an administrator that creates an account, and an older password that still signs in.

Not tested: real providers, SMS, WhatsApp, SSO, and several servers at the same time.

## Sources
- https://better-auth.com/docs/plugins/2fa
- https://better-auth.com/docs/plugins/passkey
- https://better-auth.com/docs/authentication/email-password
- https://better-auth.com/docs/concepts/users-accounts
- https://better-auth.com/docs/concepts/session-management
- https://better-auth.com/docs/authentication/microsoft
