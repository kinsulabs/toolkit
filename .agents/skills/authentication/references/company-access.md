# Company access and SSO

Read it when the product is for internal use, or when a client company wants its people to enter with
the company account.

## 1. Internal use, one company
**Recommend SSO** (single sign-on): people enter with the account that the company already manages.
There are no new passwords, the company applies its own second factor, and a person who leaves loses
the access.

| The company uses | Recommend |
|---|---|
| Microsoft 365 | Microsoft Entra ID |
| Google Workspace | Google, only for its domain |
| Okta or another one | That one, with OpenID Connect (OIDC). SAML if it is the only option |
| None | Invitations by email, and 2FA required for everyone |

- **There is no public sign-up.** Turn it off in every method, not only on the screen.
- **Accept only that company, and check it on the server:** the tenant in Microsoft (`tid`), or the
  domain in Google (`hd`). The end of an email is not proof.
- Do not accept `common` in Microsoft for internal use: it lets in accounts of any company.
- Ask the company to require 2FA in its provider. Do not ask for a second one here, unless an action
  is very sensitive.
- The provider says who the person is. This application decides the role. A new person enters with the
  lowest role, or waits for an approval.
- **One emergency account,** with a passkey or a security key, for the day the provider fails. Its
  use sends a notice to the administrators.

## 2. When someone leaves the company
Turning off their account in the provider stops new entries, but an open session here can continue.
- Keep the sessions as short as `compliance` says.
- Give the administrators a button to close all the sessions of a person.
- If the provider can send the changes (SCIM), offer it for large companies.

## 3. Several client companies
- Each company connects its own provider. It first proves that the domain is theirs, with a DNS record.
- When SSO is required for a domain, close the other ways of entering for that domain, with the
  exception of the emergency account.
- A person belongs to a company because of the application's own data, as `database` says, never only
  because of their email.
- SSO needs work from both sides. Say in the plan which part belongs to the client company.

## Sources
- https://learn.microsoft.com/en-us/entra/identity-platform/optional-claims-reference
- https://developers.google.com/identity/openid-connect/openid-connect
- https://better-auth.com/docs/plugins/sso
