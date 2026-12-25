# Data model

## Phase 1 (browser storage, key marketingStudio.v1)

```
{
  schema: 7,
  activity: [{ at, type: "Change" | "System", text }],   // newest first, max 300
  settings: { campaignsPerMonth: 8, density, packages: [{ id, name, oneTime, monthly }] },
  businesses: [{
    id,                       // stable business identifier, e.g. "biz_refinery"
    name, placeholderName, relationship, active, inactiveAt,   // active:false = hidden, data kept
      // "Client" | "Own business" | "Family business"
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
    campaigns: [],            // filled by Campaign Studio in Phase 2
    results: [{ date: "YYYY-MM-DD", verify, notes, enteredAt, visitors, clicks, reach, impressions, engagement,
                followers, calls, estimates, bookings, sales, newCustomers, revenue }],   // "" = not entered
    notes, notesAt
  }]
}
```

Import rule: an imported value is written only where the current field is empty. Existing values are kept and counted in the import report. Unknown business ids are added as new businesses.

## Automatic results (0.8.0, artifact database)

Collection `pulled`, one document per business per day: `pulled/<businessId>_<YYYY-MM-DD>` =
`{ bizId, date, source, pulledAt (ISO), values: { visitors, clicks, reach, impressions, engagement, followers, calls, estimates, bookings, sales, newCustomers, revenue } }`.
Only numbers actually returned by a source are written; missing values are left out. Rules: read view, write owner.
The page merges each document into `b.results`: fills empty fields, replaces earlier pulled values (tracked in `r.pulled`), never replaces typed values.

## Production entities (Phase 4, Supabase)

Every business-specific table carries business_id, with row-level security limiting rows to members of that business.

businesses, users, business_memberships (role: owner, admin, producer, client), brand_kits, services, campaigns, campaign_variants, creative_templates, assets, approvals, comments, publishing_jobs, performance_metrics (with verification: verified, estimated, unattributed), website_projects, seo_audits, contracts, invoices, tasks, audit_logs.

API keys for AI and publishing providers live only in server-side functions and Supabase secrets, never in client HTML or JavaScript.
