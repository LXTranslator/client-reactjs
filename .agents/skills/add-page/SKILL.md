---
name: add-page
description: Adds a routed page to this client, from the component to the lazy route and its test. Use it only when AGENTS.md, another agent doc or the user names it.
metadata:
  tags: agents/skill area/frontend
  updated: "2026-12-23"
---

# Add a Page

Adds one route to the single page application.

## When to Use

A new address in the application needs its own screen.

## Steps

1. Create `src/pages/<Name>Page.tsx` with a named export `<Name>Page`. The file name and the
   export must match, because each page is loaded as its own chunk.
2. In `src/App.tsx`, add a `page('<Name>Page')` line and the route, under `ProtectedRoute` if
   it needs a session.
3. If the route adds a fixed first segment, reserve it as [[domain]] describes.
4. Add a builder to `src/lib/paths.ts` and link through it.
5. Compose existing components, and reuse the hooks in [[shared-building-blocks]]. Add a
   stylesheet only when the layout is genuinely bespoke.
6. Add a test that renders through `tests/helpers/renderWithProviders.tsx`.

The rules the page and its forms must keep are in [[repository]].

## Verification

`npm test` and `npm run build` pass.
