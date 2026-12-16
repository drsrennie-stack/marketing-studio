# Data model

## Phase 1 (browser storage, key marketingStudio.v1)

```
{
  schema: 7,
  activity: [{ at, type: "Change" | "System", text }],   // newest first, max 300
  settings: { campaignsPerMonth: 8, density, packages: [{ id, name, oneTime, monthly }] },
  businesses: [{
    id,                       // stable business identifier, e.g. "biz_refinery"
    name, placeholderName, relationship,   // "Client" | "Own business" | "Family business"
    industry, contactName, email, phone, address,
    website, registrar, hosting, bookingLink, social[],
    serviceAreas[], audience, demographics, competitors[],
    services[], pricing, usp[], objectives[], seasonal[],
    brandDirection,
    brand: { logos:{primary,secondary}, palette:[{name,hex,role}], primaryFont, secondaryFont, photoStyle,
             voice, approvedTerms[], prohibitedTerms[], claims[], ctas[], personas:[{name,who,motivations,objections,channels}],
             successful[], preferred[], rejected[], files:[{name,size,type,kind,source,added,data}], sources:{} },
    web: { status, repo, pages, domain, dns, ssl, forms, booking, analytics, searchConsole, lastUpdate, revisions },
    contract: { status, package, monthly, oneTime, start, renewal, deposit, balance, terms },
    campaigns: [],            // from the data feed, later Campaign Studio
    metrics, gaps, moves,     // from the data feed (Launch Studio)
    social: { source, periods: [{ start, end, fb_views, fb_viewers, fb_visits, interactions, net_follows, fb_link_clicks, conversations, ig_reach, bookings,
              extra:{fb_followers, ig_followers, ig_views, ...}, pct:{...}, daily:{...}, daily_ig:{...}, daily_start, top_posts:[{title,platform,date,views}], audience }] },  // from data/refinery.json, totals only
    feedUpdatedAt, feedThrough,
    results: [{ date: "YYYY-MM-DD", verify, notes, enteredAt, visitors, clicks, reach, impressions, engagement,
                followers, calls, estimates, bookings, sales, newCustomers, revenue }],   // "" = not entered
    notes, notesAt
  }]
}
```

Import rule: an imported value is written only where the current field is empty. Existing values are kept and counted in the import report. Unknown business ids are added as new businesses.

## Production entities (Phase 4, Supabase)

Every business-specific table carries business_id, with row-level security limiting rows to members of that business.

businesses, users, business_memberships (role: owner, admin, producer, client), brand_kits, services, campaigns, campaign_variants, creative_templates, assets, approvals, comments, publishing_jobs, performance_metrics (with verification: verified, estimated, unattributed), website_projects, seo_audits, contracts, invoices, tasks, audit_logs.

API keys for AI and publishing providers live only in server-side functions and Supabase secrets, never in client HTML or JavaScript.

## Data feeds (0.8.0)

Files in data/ load on open and when you press Refresh. Each holds { feedVersion, updatedAt, dataThrough, businesses: [ { id, ...fields } ] }.
Feed-owned keys (campaigns, metrics, gaps, moves, social) replace what is stored; any other field only fills a blank. The feed id biz_launchstudio maps to biz_myagency.
Feeds carry totals only: no client names, contact details, health information or message text.
