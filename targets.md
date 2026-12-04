# Ten targets for Muse connector work

Selection rules: a documented public API (the build has to be possible), a vertical that does not appear in the connector lists Meta has published (Gmail, Google Calendar and Drive, Plaid, Stripe, Shopify, OpenTable, Ticketmaster, Duffel, Walmart, Best Buy, Sephora, Notion, Granola, GitHub, Box, Asana, Canva, Dropbox, Figma, HighLevel, QuickBooks, Klaviyo, Lovable, Slack, Zoom, Mercari, Ticket Pia, Verizon), and a reachable decision maker in a market where Muse is live (US, Canada, UK, Australia, Singapore, Japan, Mexico, Brazil).

Two things to check before sending: Meta's directory inside the app (it lists more than the public announcements), and the contact's current role. No emails are listed here because none were verified; use the company contact route or LinkedIn.

| # | Company | Vertical | Market | API | Contact |
| --- | --- | --- | --- | --- | --- |
| 1 | Cliniko | Clinic practice management | AU | docs.api.cliniko.com | Joel Friedlaender, co-founder |
| 2 | Planning Center | Church management | US | api.planningcenteronline.com/docs | Jeff Berg, co-founder |
| 3 | Shopmonkey | Auto repair shops | US, CA | shopmonkey.dev | Ashot Iskandarian, founder |
| 4 | CleanCloud | Laundry and dry cleaning | UK, US, MX | API access on the Grow plan | John Buni, co-founder |
| 5 | Vagaro | Salon, fitness, wellness | US | docs.vagaro.com | Fred Helou, founder and CEO |
| 6 | Workiz | Field service and trades | US, CA | developer.workiz.com | Adi Azaria, CEO; Saar Kohanovitch, co-founder |
| 7 | Pike13 | Class and appointment businesses | US | developer.pike13.com | Jon Zimmerman, founder |
| 8 | Gingr | Pet care and boarding | US | docs.gingr.io | Casey Shaeffer, CEO |
| 9 | ServiceM8 | Trades, job management | AU | ServiceM8 developer portal and add-on store | Kim Ford, founder and CEO |
| 10 | DoorLoop | Property management | US | api.doorloop.com | Ori Tamuz, CEO and co-founder |

## Notes per target

**1. Cliniko.** Official REST API, HTTP basic auth with per-user keys, JSON. Sources: https://docs.api.cliniko.com/ and https://www.cliniko.com/faq/ (co-founders Joel Friedlaender and Liora Dafner-Beach). Australian, bootstrapped, remote team, no outside investors to route around. A connector would let Muse check availability, find a patient's next appointment and move it, which is the exact request people make out loud. Best first target: the company is small enough that the founder reads his own mail.

**2. Planning Center.** Eleven products behind one JSON:API, well documented at https://api.planningcenteronline.com/docs. Founders Jeff Berg and Aaron Stewart, per https://www.planningcenteronline.com/about, and the company deliberately made itself not-for-sale in 2024, so there is no acquirer layer. A connector would let Muse check service plans, volunteer schedules and room bookings.

**3. Shopmonkey.** REST API v3 at shopmonkey.dev, OAuth 2.0, 40+ resource types, webhooks. Founder Ashot Iskandarian, per https://www.shopmonkey.io/about-us. Watch the friction: keys need a paying shop account and there is no sandbox, so a build has to happen through a customer. That is also the pitch: they need the integration more than the code.

**4. CleanCloud.** API access sits on the Grow plan, per their published plan table. Co-founders John Buni and David Griffith-Jones, per a third-party profile at https://akta.pro/company-profiles/003w45k/cleancloud (verify on their own site). Laundry and dry cleaning is a category no assistant covers, and the request ("pick up my dry cleaning Thursday") is a natural agent task. 70+ countries, so the connector is not a single-market bet.

**5. Vagaro.** Public API docs at https://docs.vagaro.com. Founded 2009 by Fred Helou, still CEO, per https://www.vagaro.com/pro/about-us. Realistically the hardest to reach on this list: a $1B valuation and a founder who does not answer cold mail. Worth one attempt because beauty and wellness booking is a huge agent use case, and go to their partnerships team instead of the founder if there is one.

**6. Workiz.** Developer API 2.0 at https://developer.workiz.com/v2/. CEO Adi Azaria; founders Saar Kohanovitch, Idan Kadosh and Erez Marom, per TechCrunch (2019) and Wikipedia. Field service is where an agent earns its keep: book the job, text the customer, reschedule the afternoon. Mid-size, so expect a product manager rather than the CEO.

**7. Pike13.** Core API v2 at https://developer.pike13.com, and API access needs their Premium plan, which is a real constraint to disclose in the pitch. Founder Jon Zimmerman, per https://www.pike13.com/learn-about-pike13. Class-based businesses (studios, kids' activities) ask for exactly the things an agent can do: enroll, reschedule, check a balance.

**8. Gingr.** Public API documented at https://docs.gingr.io and in their support centre. CEO Casey Shaeffer since 2023, per https://www.gingrapp.com/blog/gingr-names-new-business-leader-promotes-former-ceo. Owned by Togetherwork, so expect a slower org and a procurement step. Pet boarding is a category where the phone call is the product, which is why an agent connector has obvious value.

**9. ServiceM8.** Has an API, an SDK, and an add-on store where developers can charge for add-ons, so they already understand third-party builders. Founder and CEO Kim Ford, per his own profile at https://linkedin.com/in/servicem8ceo. Because they have a paid add-on store, the pitch is different: build a Muse connector as a paid ServiceM8 add-on rather than a one-off for them.

**10. DoorLoop.** REST API documented at https://api.doorloop.com, with a help-centre article on getting approved developer access: https://support.doorloop.com/en/articles/7902913-api-documentation-and-where-to-find-help. CEO and co-founder Ori Tamuz, per https://www.doorloop.com/about, and they market themselves as "agentic property management", which means the pitch lands on someone already thinking this way. Property management asks: collect rent, log a maintenance request, chase a late payment.

## Reserves

- **TeachWorks** (tutoring, CA): API at api.teachworks.com/v1, documented on Postman, public contact support@teachworks.com. No founder name found.
- **Jane App** (clinics, CA): strong company, but the API is gated behind a vetted partner programme (https://developers.jane.app/docs/getting-started), so a connector needs their approval first. Approach as a partner application, not a build.
- **Fresha** (salon, UK): no public API found, so it would be a facade build. Highest price band, highest risk.

## How to open each conversation

One paragraph, no deck: what the connector would let Muse finish, the two tools you would ship first, and the fact that the custom-connector path works today without Meta's review. Link the demo. Ask one question: "who owns integrations on your side?"
