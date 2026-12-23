---
name: Sign In Flow
description: How the client moves from credentials to a session, including the second factor step and provider sign in.
tags: [agents/domain, area/auth]
updated: 2026-12-23
source-paths: [src/context/AuthContext.tsx, src/pages/LoginPage.tsx]
---

# Sign In Flow

Three sign in paths, and one thing about the first of them worth knowing before touching
`AuthContext`:

* **A correct password no longer implies a session.** `login` returns a discriminated
  result — either an account or a second factor challenge — because an account with a
  factor is answered with a challenge and no token. Reading `access_token` off the
  response, which is what the code used to do, calls `setAuthToken(undefined)` and carries
  on as though somebody were signed in. Silently. There is a test pinning that.
* The challenge step is a **render state inside `LoginPage`**, not a route. A route would
  sit inside `PublicOnlyRoute` and be redirected away the moment the session existed, and
  it would lose `location.state.from` with it.
* Provider sign in is link only, so the buttons appear on the sign in page and not the
  registration page, and `OAuthProviderButtons` renders nothing at all when the server
  reports no configured provider.
