---
name: Shared Building Blocks
description: Hooks, helpers and types to reuse instead of writing the same thing again in a page.
tags: [agents/domain, area/frontend]
updated: 2026-12-23
---

# Shared Building Blocks

Reach for these before writing the same thing again in a page:

* `useLoader(load, deps)` in `src/hooks/` for anything a page fetches on mount. It drops
  a response that a newer load has overtaken, keeps the last good data on a failed
  reload, and takes `reload({ quiet: true })` for polling. `ChatPage` and `AuthContext`
  are the two deliberate exceptions.
* `useForm(initialValues, { onEdit })` in `src/hooks/` for a form: `handleChange(field)`
  clears that field's error, and `submit(validators, action)` maps a server rejection's
  `fieldErrors` back onto the fields.
* `endpoint` and `withQuery` in `src/lib/apiClient.ts` for a new API helper. The tag
  encodes every interpolated value as one path segment.
* The private `Field` shell in `src/components/ui/FormField.tsx` for a new form control.
* A new page is one route in `src/App.tsx` plus one `page('NamePage')` line, and the file
  name must match the exported component, because every page is a lazily loaded chunk.

## Types

* The API's shapes are in `src/lib/types.ts`, in the server's snake_case. Add a field
  there only when a component reads it, and let `tsc` tell you which pages disagree.
* `npm run typecheck` is the check; `npm run dev` and `npm test` strip types without
  checking them. `npm run build` runs `tsc` first, so the Docker image will not build
  with a type error.
* A test that mocks a module reads it through `asMocked(await import(...))` from
  `tests/helpers/mocks.ts`.
