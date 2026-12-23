---
name: Code Structure
description: Task record for splitting the largest modules by responsibility and moving the agent docs to their current layout.
tags: [agents/history]
date: 2026-12-23
---

# Code Structure

## Goal

Give the API client and the AI settings page one responsibility each, and write session
storage access once. No behaviour, route or dependency changes.

## Tasks

| # | Title | Branch | PR |
|---|---|---|---|
| 1 | Agent docs layout and repository skills | `docs/agent-memory` | |
| 2 | Split transport and session storage out of `apiClient.ts` | `refactor/api-transport` | |
| 3 | Move the credential list out of the AI settings page | `refactor/credential-list` | |
| 4 | Release | `release/0.18.1` | |

Task 1 branches from `master` and each later task from the one before it.

Baseline: 309 tests in 19 files, all passing, and a clean type check.

## Progress

### Task 1, docs/agent-memory

- Moved the repository map to `architecture/`, past task records to `history/`, and split the
  old state file into `state/` and the domain docs it was carrying.
- Removed the index files and the connector instructions from `AGENTS.md`.
- Added the repository skills, moving their steps out of `rules/repository.md`.
- Corrected source paths that still ended in `.js` or `.jsx`.

### Task 2, refactor/api-transport

`src/lib/apiClient.ts` kept one helper per endpoint. Building a request, the session token,
and `ApiError` moved to `src/lib/http.ts`. `src/lib/sessionStore.ts` holds the guarded
`sessionStorage` read and write that the token and `AuthContext` each had a copy of.
Pages and tests import from `apiClient.ts` as before.

### Task 3, refactor/credential-list

The rows of the credential chain moved from `src/pages/NamespaceAiSettingsPage.tsx` to
`src/components/account/CredentialList.tsx`, with the same markup. The page keeps loading,
the requests and the form.
