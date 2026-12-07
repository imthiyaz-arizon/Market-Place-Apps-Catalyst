# Sales Pilot integration

This Catalyst starter already renders BigCommerce Script Manager scripts through its consent manager. Its existing script handling remains enabled.

## Configuration before the first deployment

1. Configure Catalyst's own Storefront API credentials, AUTH_SECRET and the existing BIGCOMMERCE_CHANNEL_ID in local/Vercel environment settings. Do not commit them. Do not create another BC channel.
2. In Sales Pilot, open the intended Storefront's Setup screen and copy the generated public script URL. Set SALES_PILOT_SCRIPT_URL to that exact URL. Never substitute the BC app client secret or a management token.
3. This optional loader uses the existing functionality-consent category. When BC cookie consent is enabled, grant functionality consent to load it. Sales Pilot's own screen-sharing consent remains required. A blank/invalid URL disables this integration.
4. Prefer this environment loader OR a Script Manager installation, not duplicate inline snippets. An existing transformed external Script Manager entry with the exact same src is reused with its own consent category. Keep SALES_PILOT_SCRIPT_URL set to enable cart/customer context in either case.
5. Set ALLOWED_FRAME_ANCESTORS to the cockpit HTTPS origin shown in Setup. This adds only explicit origins to the existing CSP and preserves Makeswift access.
6. When deployment is authorized, deploy this storefront, then add the final HTTPS storefront origin to Sales Pilot's allowed hosts. Change BC site/domain routing only after validation. No Sales Pilot OAuth callback URLs change merely because Catalyst has a new hostname.

## What was added

- Optional public loader configured by environment, using Catalyst's existing consent/script pipeline.
- A request-scoped server component exposes only the current Storefront's cart reference and, for a signed-in shopper, a customer reference read using the existing authenticated GraphQL client. Impersonated sessions omit both. No credentials, names or email are placed in the browser context.
- Context uses existing encrypted sessions and cart-to-channel selection. Native add-to-cart, checkout, authentication, cookies and cache settings are unchanged. No fetch interception, cart writes or polling was added.

## Validation required before acceptance

Run focused helper and channel-cart tests, then lint/typecheck/build with the generated Storefront GraphQL types. In a browser, verify functionality consent; guest and signed-in chat; initial cart creation on a PDP; first and second add; flyout View cart and cart icon navigation; quantity changes; login/logout and cart merge; real cockpit cart takeover/update and consent-gated mirroring. In particular, confirm context follows native action invalidation/navigation; do not claim runtime acceptance from helper tests alone.

No Vercel project, BC settings or remote Sales Pilot data has been changed by this code preparation. Node24 or newer is required by this starter. Build/schema generation needs the Storefront credentials, configured privately.
## Preparation checkpoint

Git was initialized on setup/sales-pilot and linked to the requested GitHub repository. Per the requester, build, tests and a local server were not run for this preparation. Runtime behavior and the full cart flow remain unverified. Configure the exact public script URL and cockpit frame origin in the new Vercel project's environment settings before its first deployment. No credentials or deployment-specific URLs are committed here.
