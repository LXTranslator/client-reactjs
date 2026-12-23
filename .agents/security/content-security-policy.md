---
name: Content Security Policy
description: What the served policy forbids and the interface choices each directive rules out.
tags: [agents/domain, area/security]
updated: 2026-12-23
source-paths: [nginx.conf.template]
---

# Content Security Policy

Each one rules out an approach that would otherwise be obvious. They are in
`nginx.conf.template` and are easy to rediscover the hard way:

* `img-src 'self' data:` — **no remote image.** A provider avatar is blocked by the
  browser, so the connections page renders initials.
* `connect-src 'self'` — **no third party service.** The QR code is generated in the
  bundle by `src/lib/qrcode.ts` and drawn as an inline SVG.
* `Cross-Origin-Opener-Policy: same-origin` — **no popup.** Provider sign in is a full
  page redirect.
