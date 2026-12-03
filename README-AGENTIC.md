# Kamog Artistry (U) Ltd — Phase III agentic integration

## Deployment
Merge the ZIP contents into the existing Vercel repository root, not a new project. Keep existing HTML, CSS, media and all XML sitemaps. Replace package.json, vercel.json and robots.txt after comparing with any changes made since the supplied configuration snapshot. No inject-head.js or netlify.toml is required: the standalone HTML is the source, and the new agentic build inserts only its own managed head block. Remove obsolete Netlify configuration if no other deployment uses it. Vercel is explicitly configured to run npm run build; use Node 22 or newer, Framework Preset Other, and serve the repository root as the output directory. Check the project dashboard for overrides. Test in a preview deployment before production. The full repository and live Vercel settings were not supplied.

## Behavior
The build reads existing canonical HTML and all root sitemap files. The seed catalogue derives from the attached services hub, homepage, Chester Zoo HTML, and XML sitemaps. The supplied service hub includes the three new services even though the older sitemap snapshot did not. All listed catalogue URLs are evidence from those sources, not independently verified HTTP responses. Canonical pages found locally can be appended to the appropriate existing page sitemap if missing; existing entries, media metadata and dates are not deleted or invented. Images and videos still require normal editorial sitemap maintenance. The script injects a managed head block into eligible HTML and annotates existing `.contact-form` forms on contact routes without `toolautosubmit`. No CSS changes, no visible guide content, no third-party runtime dependency, no new enquiry submission endpoint. Existing page title, canonical and body are checked before writing; the only permitted body change is the form annotation. These checks do not cover all potential SEO errors. Existing structured data is preserved and company/site definitions are added when not already defined. Unsupported browsers do not load the tool core or fetch the catalogue.

## Public endpoints
- `/llms.txt`, `/llms-full.txt`, `/.well-known/ard.json`
- `/assets/data/knowledge.json`, `/assets/data/openapi.json`
- `/api/knowledge?tool=search_services&query=printing` (public read-only GET)
- `/api/mcp` (experimental stateless JSON-RPC POST, legacy 2025-11-25 negotiation, nine read-only tools; not tested with external MCP clients or certified against the 2026 protocol). It deliberately omits RFQ preparation from remote HTTP endpoints to avoid passing enquiry details to the server. Remove this file if remote MCP is not wanted; review rate limiting in Vercel before exposing it publicly.

The ten browser tools return public catalogue records or a local RFQ draft. The draft includes the existing quotation URL and missing fields; it never sends an email, creates an order or submits a form. Native WebMCP forms require a human to submit. No private quotations, account information, or non-public client records are included.

## IndexNow
Opt-in only. After publishing your chosen IndexNow key as `<key>.txt` at the site root, set `INDEXNOW_KEY` and run `npm run indexnow -- https://kamogartistry.com/changed-page`. Only send URLs that actually changed after deployment. No external requests are made by the normal build. No key or submission was created in this package.

## Tests and limitations
- Supplied HTML fixture: homepage, services hub and 15 Chester Zoo pages; tested managed head injection, canonical/title/body preservation and repeat builds. A separate synthetic contact form fixture was annotated without autosubmit; real contact HTML was not attached.
- Ten tool function tests, invalid input tests, basic manifest and llms structure tests, mock serverless API/MCP handler tests. See `scripts/fixture-report.json` for the 17-page fixture result.
- No actual Chrome WebMCP session, official ARD conformance suite, remote MCP client, Vercel deployment, Lighthouse audit, full WCAG 2.2 AA audit or real-user CLS test was performed. The 6/6 or 7/7 displayed ratio is not guaranteed; browser and audit applicability vary.
- After deployment verify all endpoints return expected HTTP status/content type; run the native browser tools and actual RFQ form, validate ARD against the official schema, test MCP clients and compare mobile/desktop Lighthouse and Search Console before and after. Review actual page metadata and accessibility using the complete repo.

References: https://developer.chrome.com/docs/ai/webmcp/imperative-api ; https://developer.chrome.com/docs/ai/webmcp/declarative-api ; https://agenticresourcediscovery.org/spec/ ; https://www.indexnow.org/documentation ; https://modelcontextprotocol.io/

## Contact integration revision
Eight supplied contact workflows are annotated by `scripts/agentic-forms.js` during the build. Existing FormSubmit destinations, required fields, options, WhatsApp links and attachment handling are retained. No toolautosubmit is added; visitors review and submit manually, and select attachments themselves. The quotation redirect, confirmation page and existing assistant form are not exposed as enquiry tools. Native browser form registration, file uploads, live delivery and WCAG 2.2 AA still require preview/manual testing. The contact HTML is not included in this integration ZIP: retain the existing repository pages.
