# From an interaction to a reliable application

## Pick the smallest adequate system

| Job | Starting point | Prove the decision |
| --- | --- | --- |
| Single portfolio, brochure or local business | Semantic static pages with progressive enhancement and an optional content collection | Open a deep link, navigate with scripts disabled and reach an actual contact path. |
| Frequently edited catalogue, content hub or multilingual site | Existing framework with static or server rendering and a typed content model. Add a CMS when editors need it. | Preview, publish a draft in a test environment, update one translated entry and invalidate the right cache. |
| Store or booking | Established commerce or reservation provider for inventory, payment and fulfilment where possible | Complete the sandbox flow, simulate a changed price and reconcile a delayed confirmation. |
| Full-stack product or marketplace | Typed contracts, server-side permissions, database constraints, transactions and background jobs when needed | Verify allowed and denied roles, concurrent changes, recovery, data ownership and audit history. |

Respect existing project conventions. Inspect the package manager, lockfile, runtime, routes, API schemas, tests and deployment constraints first. Verify versions and current official docs before introducing a dependency. Isolate server-only modules and use a client boundary only for needed interaction. Keep private environment values out of browser code, logs, samples and public folders.

## Define the contract before polishing

For every primary action, list actor, route, identifiers, required fields, validation, source of truth, mutation, permission, success record, retry rule and visible feedback. Map idle, loading, empty, partial, offline, invalid, unauthorized, forbidden, stale, success and server failure where applicable. Provide useful fallback and a recovery action. Never present a timer or local state change as a successful network write.

**Example for a vendor quote**

| Step | Data and operation | Interface |
| --- | --- | --- |
| Find | GET /catalogue with allowed facets, sort, page cursor and version | Preserve the query in history. Show active filters and a reset when empty. |
| Compare | GET /models with valid IDs, market, units, attachment rules and dated document links | Keep model names and measurement units visible. Mark missing data as unavailable. |
| Draft | SKU, quantity, unit, delivery area and project date | Keep a local non-sensitive draft. Recalculate server-side before acceptance. |
| Submit | POST /quotes with a stable idempotency key for this exact submission | Disable duplicate submit while pending. Keep contact information in the request body. |
| Resolve | Return a stored request ID or explicit validation, conflict, rate limit or temporary failure | Announce receipt only for a persisted request. A quote request is neither an order nor a guaranteed price. |
| Review | Staff load only permitted enquiries within their own organisation | Show received, reviewing, replied and closed states, with actor and update times. |

## Server and storage decisions

1. Model entities, relationships, owners, unique keys, dates, units, currency and status transitions. Store currency in agreed minor units or an appropriate decimal type. Avoid floating-point totals. Store an instant alongside a location timezone where calendar meaning matters.
2. Validate allowed fields, lengths and domain rules on the server. Check identity, action, tenant and object ownership on every operation. Do not trust price, roles, permissions or hidden fields from the client. Use parameterized queries and established authentication and session libraries. Protect cookie-based mutations appropriately.
3. Scope idempotency keys to actor and operation. Store the original result and request fingerprint together. Replaying identical input returns the existing result. The same key with different input creates a conflict. Use a transaction and unique constraints to prevent multiple bookings, oversold items or duplicate records. Use a new key when the user changes the intended action.
4. Handle price, stock and slot conflicts with fresh choices. Use a provider-hosted payment experience and a sandbox during development. Verify event authenticity with the provider library, deduplicate events, handle out-of-order delivery and reconcile the stored order. A return URL alone never proves payment.
5. Limit and authorise uploads. Validate actual content type, size and use. Keep originals private with explicit expiry and access rules. Apply request limits, visible retry guidance and redacted logs. Keep personal details out of URL parameters, analytics and preview data.
6. Build migrations and reversible rollout steps, small fictional fixtures, a documented environment example containing names only, backup and restore checks as relevant. Test both success and failure using isolated temporary data. Keep production actions separate from implementation.

## Discovery, content and delivery

- Use meaningful route names, one clear page heading, accurate title and description, social preview art, explicit image dimensions and crawlable links. Choose canonical URLs for intended duplicates. Include public pages in sitemaps. Set robots and preview indexing intentionally. Private resources require real access control.
- Use structured data only for supported, visible and verified information. Avoid fabricated price, rating, address, job, review or offer data. For local businesses check consistent name, phone, hours, address and service area. Confirm content for each locale and preserve old URLs or intentional redirects.
- For performance, measure browser transfer, server response time, query count, cache rules and invalidation after writes. Avoid caching personal data in shared responses. Use pagination and streaming only when the interaction benefits.
- Log meaningful outcomes without raw personal data. Define what counts as an enquiry, a saved draft or a confirmed order. Respect the chosen consent rules. Verify the build and environment variables, broken links, direct refresh, error page, rollout and rollback. Deploy only to the destination authorised by the user.

Useful checks include [OWASP authorization](https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html), [Stripe webhook delivery](https://docs.stripe.com/webhooks) and [Google Search essentials for developers](https://developers.google.com/search/docs/fundamentals/seo-starter-guide). Recheck the actual provider and framework documentation for each new project.
