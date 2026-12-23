# 0.18.1

Released 2026-12-23. The API client and the AI settings page are split by responsibility.
No route, request, visible behaviour or dependency changed, so an existing deployment has
nothing to do.

## Changed

- `src/lib/apiClient.ts` keeps one helper per endpoint. Sending a request, the session
  token and `ApiError` moved to `src/lib/http.ts`. Pages still import from `apiClient.ts`.
- `src/lib/sessionStore.ts` holds the guarded `sessionStorage` read and write that the
  token and `AuthContext` each had a copy of.
- The rows of the credential chain moved from the AI settings page to
  `src/components/account/CredentialList.tsx`.
- The agent docs moved to `.agents/state/`, `history/`, `decisions/`, `architecture/` and
  `knowledge/`. Anyone who linked to `.agents/index/`, `.agents/memory/` or `.agents/wiki/`
  should start from `AGENTS.md` instead.
