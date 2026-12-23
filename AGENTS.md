---
name: Agent Entry File
description: Entry point for AI agents working in client-reactjs, with links to its rules, state, history and skills.
tags: [agents/entry]
updated: 2026-12-23
---

# Agent Entry File

Written for AI agents. React single page application for LXTranslator, a translation management application. It
holds no server logic: it calls the API of a separate repository,
`LXTranslator/server-expressjs`, over HTTP.

Node.js 20 or newer, strict TypeScript, React 19, React Router 8, Vite 8, Vitest with
Testing Library. Served by nginx from a multi stage image.

## Before Any Change

1. Read [Repository Rules — client-reactjs](.agents/rules/repository.md) and [Project Status](.agents/state/project-status.md).
2. Read [Open Work](.agents/state/open-work.md) and [Known Issues](.agents/state/known-issues.md).
3. Read the rows below that match the task.

Organization conventions for planning, branches, commits and pull requests come from the
installed LXAgents plugins and are not stored here.

## Boundaries

- `src/lib/` stays free of React. A page composes components; a component never imports a page.
- Components never call `fetch`. Every server call is a helper in `src/lib/apiClient.ts`.
- The namespace comes from the URL, never from context.
- Route guards only decide what to render. The server authorises every request.

## Architecture and Domain

| Read | When |
|---|---|
| [Repository Map — client-reactjs](.agents/architecture/repository-map.md) | Where things live, commands, entry points and gotchas |
| [Sign In Flow](.agents/architecture/sign-in-flow.md) | Before changing `AuthContext` or the sign in pages |
| [Shared Building Blocks](.agents/architecture/shared-building-blocks.md) | Before writing a hook, form or API helper |
| [Product Domain and Interface Conventions](.agents/knowledge/domain.md) | Product vocabulary, routing model and interface conventions |

## Security

Read the policy before you change or add what its row names.

| Policy | Covers |
|---|---|
| [Cross Site Scripting Prevention](.agents/security/xss.md) | Rendering content the team did not write |
| [Content Security Policy](.agents/security/content-security-policy.md) | An image, outside service or popup |
| [Authentication Failures](.agents/security/authentication-failures.md) | Token storage or session handling |
| [Broken Access Control](.agents/security/broken-access-control.md) | A route guard or role check |
| [Secrets Management](.agents/security/secrets-management.md) | An environment variable |
| [Cross Site Request Forgery](.agents/security/csrf.md) | How a request carries its credential |
| [Secure File Upload](.agents/security/secure-file-upload.md) | An upload |
| [Sensitive Information Disclosure](.agents/security/sensitive-information-disclosure.md) | Rendering or logging a server payload |
| [Mishandling of Exceptional Conditions](.agents/security/exceptional-conditions.md) | An error path or retry |
| [Software Supply Chain](.agents/security/supply-chain.md) | A dependency |
| [Security Misconfiguration](.agents/security/security-misconfiguration.md) | Build output, headers or the container |

## Skills

| Skill | When |
|---|---|
| [Add a Page](.agents/skills/add-page/SKILL.md) | Adding a route |
| [Maintain Agent Docs](.agents/skills/maintain-agent-docs/SKILL.md) | Finishing any change here |

## State and History

- [History Index](.agents/history/history-index.md)
- [Decisions Index](.agents/decisions/decisions-index.md)

Human documentation is in `wiki/`, and release notes are in `wiki/logs/`.
