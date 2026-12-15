// The service and industry pages, the prices and the home page's questions. Edit here, then run:
// node tools/build.mjs
// Every claim points at a live build in content.mjs (counts from the repos, checked 3 Dec 2026).
// Prices: the user's published starting prices (4 Dec 2026). Hosting and support are quoted separately.
// Row and answer text is HTML: {p} becomes the page's path to the site root.

// one wording for each starting price, wherever it shows
export const PRICE = {
  business: 'From TZS 1,500,000',
  tourism: 'From TZS 3,000,000',
  app: 'From TZS 8,000,000',
};

// the prices section on the home page (#prices): three price cards, the tourism one featured.
// Reworded 15 Dec 2026 at the user's ask for owners who are not technical: the same offer in plain words, what the
// starting price includes kept apart from the extras quoted on top, and nothing added. The site has always said
// hosting and support are quoted separately; it says nothing about domain or third-party costs, so the note only
// promises they are set out in the quote.
export const prices = {
  h2: 'Website prices in Tanzanian shillings',
  line: 'These are starting prices. Your final quote depends on the features and scope of your project.',
  costs: 'Hosting and ongoing support are quoted separately. Domain registration and any third-party costs are set out in your quote.',
  // each card in one sentence: a phone shows this in place of the lists, and llms.txt reads it
  plans: [
    ['Business website', 'Up to six pages designed for phones first, an enquiry form, basic search engine (SEO) setup, launch on your own domain and a way for you to update agreed content.', PRICE.business, ['industries/', 'Websites by industry']],
    ['Tourism or hospitality website', 'Pages for your tours, destinations or rooms, an enquiry or quote request form and an admin dashboard to manage them. Optional extras, quoted separately: a trip planner and additional languages.', PRICE.tourism, ['safari-website-design/', 'Safari and tour operator websites']],
    ['Custom web application', 'User accounts, dashboards to manage and view your business data, custom features built around how your business works and connections to other tools you already use. Larger platforms are quoted after a planning stage.', PRICE.app, ['web-app-development/', 'Custom web apps and dashboards']],
  ],
  phones: [['k2a-plan-m', 'Key2Africa trip planner on a phone'], ['sc-report-m', 'SEO Check report on a phone']],
  // the three price cards: who each is for, what the starting price includes (checkmarks), and any extras quoted on top.
  // Each list line stays on one line at 1440, so the three cards and the costs note fit the section's one screen
  cards: [
    { name: 'Business website', who: 'A clear site that brings enquiries', price: PRICE.business,
      includes: ['Up to six pages', 'Designed for phones first', 'An enquiry form', 'Basic search engine (SEO) setup', 'Launch on your own domain', 'A way for you to update agreed content'],
      link: ['industries/', 'Websites by industry'] },
    { name: 'Tourism or hospitality website', who: 'Tour operators, lodges, hotels and villas', price: PRICE.tourism, badge: 'My speciality',
      includes: ['Pages for your tours, destinations or rooms', 'An admin dashboard to manage them', 'An enquiry or quote request form'],
      extras: ['A trip planner', 'Additional languages'],
      link: ['safari-website-design/', 'Safari and tour operator websites'] },
    { name: 'Custom web application', who: 'Accounts, data and dashboards', price: PRICE.app,
      includes: ['User accounts', 'Dashboards for your business data', 'Features built around how you work', 'Connections to tools you already use'],
      note: 'Larger platforms are quoted after a planning stage.',
      link: ['web-app-development/', 'Custom web apps and dashboards'] },
  ],
};

// the home page's questions (#questions); the answers are HTML, FAQPage data takes their text
export const faq = [
  ['What is included in a business website?',
    'Up to six pages designed for phones first, an enquiry form, basic search engine (SEO) setup, launch on your own domain and a way for you to update agreed content.'],
  ['Can a safari website include a trip planner or quote form?',
    'Yes. Key2Africa Safaris has a seven-step trip planner and Emnel Adventures a four-step quote planner; both send the traveller’s answers as one request. <a class="link" href="{p}safari-website-design/#planners">Trip planners and quote forms</a>'],
  ['Can I update my website myself?',
    'Yes. Your staff edit tours, rooms, prices and pages in the site’s own admin. The owner of Kilimanjaro Pazuri changes rooms and rates there. <a class="link" href="{p}work/pazuri/">See the Kilimanjaro Pazuri villa website</a>'],
  ['Can you redesign or move my existing website?',
    'Yes. Zamunda Tours &amp; Safaris moved from Wix in December 2026: its pages and blog posts were carried over, and the new site was checked on a preview address before the switch. <a class="link" href="{p}website-redesign/">Website redesign and migration</a>'],
  ['Can you build a custom dashboard or web app?',
    'Yes. SEO Check, my own website audit tool, checks a whole site and ranks the fixes, and the Makutano Sites app puts a tour company’s enquiries and email on the phone. <a class="link" href="{p}web-app-development/">Custom web apps and dashboards</a>'],
  ['How do I request a quote?',
    'Send the quote form with the kind of business, your name, email and what the site must do. I reply by email with a plan and a price. <a class="link" href="{p}contact/#quote">Request a quote</a>'],
];

// the service pages. Each: a split hero, a two-screen #includes (rows, a picture that develops, two
// phones) or #steps, then one more section: a peek list (#planners, #live), tiles (#work) or a split.
export const services = [
  {
    slug: 'safari-website-design',
    label: 'Safari and tour operator websites',
    title: 'Safari and tour operator websites in Tanzania · Pastory Joseph',
    description: 'Safari and tour operator websites with tour pages, trip planners, quote forms and an admin your team runs, as built for Goldfinch, Key2Africa and Emnel.',
    serviceType: 'Safari and tour operator website design and development',
    price: 3000000,
    h1: 'Safari and tour operator website design',
    lead: 'Websites for safari companies in Arusha and across Tanzania: tour pages, a trip planner or quote form, park guides and an admin your team runs. Five are live.',
    second: ['work/goldfinch/', 'See the Goldfinch case study'],
    facts: [['Safari sites', '5 live'], ['Price', PRICE.tourism], ['Languages', 'Up to 16 on one site']],
    hero: { src: 'gf-home', host: 'goldfinch-adventures.com', alt: 'Goldfinch Adventures home page with a safari vehicle and the trip search bar' },
    parts: {
      id: 'includes',
      h2: 'What a safari website includes',
      line: 'Each part is live on a site I built; yours gets the ones your trips need.',
      rows: [
        ['Tour and itinerary pages', 'Each trip on its own page with its days and price: 61 tours on Goldfinch, 102 on Zuvoyra. <a class="link" href="{p}work/zuvoyra/">See the Zuvoyra itineraries</a>'],
        ['Lodges and camps by comfort', 'Stays grouped as budget, midrange and luxury, so travellers pick a level before a lodge.'],
        ['Park and destination guides', 'Parks, islands and a guide for each month, so travellers plan before they write.'],
        ['Pages in several languages', 'Five or six languages on Goldfinch and Zuvoyra; 16 on Key2Africa through GTranslate.'],
        ['An admin your team runs', 'Tours, prices, enquiries and page SEO, run by your staff: 46 modules at Goldfinch, 49 at Key2Africa.'],
        ['An AI travel advisor', 'A Claude chat that helps travellers choose a trip; on Zuvoyra it qualifies leads and never sets a price.'],
      ],
      develop: { src: 'em-tours', host: 'emneladventures.com', alt: 'Emnel private Tanzania safari itineraries with filters' },
      phones: [['zv-home-m', 'Zuvoyra home page on a phone'], ['k2a-home-m', 'Key2Africa Safaris home page on a phone']],
    },
    more: {
      type: 'peek', id: 'planners', ratio: 'wide',
      h2: 'Trip planners and quote forms',
      line: 'A planner asks the questions your team would ask, then sends the answers as one request.',
      rows: [
        ['k2a', 'Seven-step trip planner', 'Countries, dates, style and interests, sent to the team as one full brief. <a class="link" href="{p}work/key2africa/">See the Key2Africa trip planner</a>', { src: 'k2a-plan', host: 'key2africasafaris.com', alt: 'Key2Africa trip planner: destination countries, travel date and safari type' }],
        ['em', 'Four-step quote planner', 'Trip type, travellers, budget and contact, with a summary that fills in as they go. <a class="link" href="{p}work/emnel/">See the Emnel quote planner</a>', { src: 'em-plan', host: 'emneladventures.com', alt: 'Emnel quote planner, step one of four, with a running trip summary' }],
        ['gf', 'Trip finder and private quotes', 'A short quiz turns answers into a trip request; each quote goes to the traveller by a private link. <a class="link" href="{p}work/goldfinch/">See the Goldfinch trip finder</a>', { src: 'gf-plan', host: 'goldfinch-adventures.com', alt: 'Goldfinch trip planner asking what kind of trip the traveller wants' }],
        ['zv', 'Planner and approved quotes', 'A trip planner by month, length, group and budget; every quote gets a second approval before it goes out.', { src: 'zv-planner', host: 'zuvoyra.com', alt: 'Zuvoyra safari trip planner with month, length, group and budget filters' }],
      ],
    },
    tiles: {
      id: 'work',
      h2: 'Safari websites for Arusha tour operators',
      line: 'Key2Africa, Emnel and Zamunda are live; Zamunda was moved over from Wix.',
      slugs: ['key2africa', 'emnel', 'zamunda'],
    },
    close: ['Request a quote for your safari website', 'Send your tours, who books them and when you want to launch. I reply by email with a plan and a price.'],
  },
  {
    slug: 'hotel-website-design',
    label: 'Hotel, lodge and villa websites',
    title: 'Hotel, lodge and villa website design in Tanzania · Pastory Joseph',
    description: 'Hotel, lodge and villa websites with room pages and rates, a gallery and booking enquiries sent to your inbox, as built for Kilimanjaro Pazuri in Moshi.',
    serviceType: 'Hotel, lodge and villa website design and development',
    price: 3000000,
    h1: 'Hotel, lodge and villa website design',
    lead: 'Room pages with nightly rates, a gallery and booking enquiries that land in your inbox, plus an admin for rooms and prices. Live for Kilimanjaro Pazuri in Moshi.',
    second: ['work/pazuri/', 'See the Kilimanjaro Pazuri case study'],
    facts: [['Live site', 'Kilimanjaro Pazuri, Moshi'], ['Price', PRICE.tourism], ['Room pages', '6, with nightly rates']],
    hero: { src: 'pz-home', host: 'kilimanjaropazurivilla.com', alt: 'Kilimanjaro Pazuri home page with the Zanzibar room' },
    parts: {
      id: 'includes', phoneScreens: 2,
      h2: 'What a hotel or villa website includes',
      line: 'Each part is live on the Kilimanjaro Pazuri site, a boutique villa with six room pages.',
      rows: [
        ['A page for each room', 'Its own photographs, what it holds and its nightly rate, breakfast included where you serve it.'],
        ['Booking enquiries to your inbox', 'A form and a WhatsApp button on every page; each enquiry lands in the admin inbox.'],
        ['Rooms and rates you edit', 'Change rooms and nightly prices in the admin, without touching code.'],
        ['A gallery in stories', '86 photographs of the rooms, garden and shared spaces, grouped in 13 stories.'],
        ['Your words from your brand deck', 'Every sentence comes from your own copy; the Pazuri site follows its brand and copy deck.'],
        ['One app for site and backend', 'The site and its backend run as one SvelteKit app on a small Postgres database.'],
      ],
      develop: { src: 'pz-rooms', host: 'kilimanjaropazurivilla.com', alt: 'Kilimanjaro Pazuri rooms and rates page' },
      phones: [['pz-home-m', 'Kilimanjaro Pazuri home page on a phone'], ['pz-room-m', 'Kilimanjaro Pazuri room page on a phone']],
    },
    more: {
      type: 'split', id: 'stays',
      h2: 'Lodges and camps on safari websites',
      line: 'Safari companies list where travellers sleep, so a lodge’s rooms often sell through a tour operator’s site too.',
      rows: [
        ['Stays by comfort level', 'Lodges and tented camps grouped as budget, midrange and luxury on Key2Africa Safaris. <a class="link" href="{p}work/key2africa/">See the Key2Africa stays</a>'],
        ['A page for each place to stay', '55 accommodations on Goldfinch Adventures, each with its own page and a booking request. <a class="link" href="{p}work/goldfinch/">See the Goldfinch safari website</a>'],
      ],
      frame: { src: 'k2a-stays', host: 'key2africasafaris.com', alt: 'Key2Africa stays page: budget, midrange and luxury lodges' },
    },
    close: ['Request a quote for your hotel or villa website', 'Send your rooms, your rates and how guests book today. I reply by email with a plan and a price.'],
  },
  {
    slug: 'web-app-development',
    label: 'Custom web apps and dashboards',
    title: 'Web app and dashboard development in Tanzania · Pastory Joseph',
    description: 'Custom web apps and dashboards in Tanzania: admins, data dashboards, sign-in and reports, as built for SEO Check, my own website audit tool, and my clients’ sites.',
    serviceType: 'Custom web application and dashboard development',
    price: 8000000,
    h1: 'Custom web application development',
    lead: 'Web apps built to order for Tanzanian businesses: dashboards over your data, staff sign-in, reports and an admin your team runs. SEO Check, my own website audit tool, is live.',
    second: ['work/seo-check/', 'See the SEO Check case study'],
    facts: [['Live app', 'SEO Check'], ['Price', PRICE.app], ['Built with', 'Rust, Laravel, React']],
    hero: { src: 'sc-report', host: 'seo.pastatrade101.com', alt: 'SEO Check report for pastatrade101.com: Technical SEO Health 99 out of 100, Strong foundation' },
    parts: {
      id: 'includes',
      h2: 'What a custom web app can include',
      line: 'Each part runs in SEO Check, in the Makutano Sites app or in the admins behind the client sites.',
      rows: [
        ['Data dashboards', 'Visitors, leads and where they come from, for today, the last 7 or 30 days, as in the Makutano Sites app.'],
        ['Long-running jobs', 'Work that runs apart from the page: SEO Check checks up to 5,000 pages a few at a time and shows each step as it goes.'],
        ['Reports to share', 'A branded PDF and a Markdown copy of every SEO Check report, ready to send.'],
        ['Sign-in and roles', 'Staff sign in with their account and see what their role allows, as in the Makutano Sites app.'],
        ['Admin dashboards and content', 'Staff edit content, prices and enquiries: 46 modules on the Goldfinch admin, 53 pages on Emnel’s. <a class="link" href="{p}work/emnel/">See the Emnel safari website</a>'],
        ['Your server and domain', 'Docker on a VPS behind Caddy, on your own domain, with photos on Supabase or Cloudflare R2.'],
      ],
      develop: { src: 'sc-fixes', host: 'seo.pastatrade101.com', alt: 'SEO Check recommended fixes: each issue with its severity, what fixing it gives and the effort' },
      phones: [['sc-home-m', 'SEO Check start page on a phone'], ['sc-report-m', 'SEO Check report on a phone']],
    },
    more: {
      type: 'split', id: 'stack',
      h2: 'How a web app is built',
      line: 'One codebase in TypeScript, from the page to the database, on a server you own.',
      rows: [
        ['Pages', 'SvelteKit and Tailwind CSS, designed for phones first.'],
        ['API', 'Express or Fastify, with the business rules and the scheduled jobs.'],
        ['Database', 'PostgreSQL on its own server or on Supabase.'],
        ['Hosting', 'Docker containers behind Caddy, with HTTPS on your domain.'],
      ],
      chips: ['svelte-kit', 'typescript', 'express', 'postgres', 'supabase', 'docker'],
      frame: { src: 'zv-planner', host: 'zuvoyra.com', alt: 'Zuvoyra safari trip planner with month, length, group and budget filters' },
    },
    close: ['Request a quote for your web app', 'Send what the app must do, who uses it and the data behind it. I reply by email with a plan and a price.'],
  },
  {
    // added 15 Dec 2026 at the user's ask. Every "already runs" example is live work (Makutano Sites, SEO Check,
    // Key2Africa, Zamunda); the rest are written as possibilities ("can"). No price: automations are quoted per job.
    slug: 'business-automation',
    label: 'Business automation',
    title: 'Business automation in Tanzania · Pastory Joseph',
    description: 'Business automation in Tanzania: enquiries answered faster, leads followed up, reminders sent, reports made and your website, forms and email connected.',
    serviceType: 'Business process automation',
    h1: 'Business automation for growing businesses',
    lead: 'Let your business do more on autopilot. I build practical automations that handle repeated tasks, connect your tools and help you answer customers faster, so your team can focus on growth.',
    cta: 'Discuss your workflow',
    second: ['work/makutano-sites/', 'See Makutano Sites at work'],
    facts: [['Running in', 'Makutano Sites'], ['Connects', 'Website, forms, email'], ['Languages', 'English and Kiswahili']],
    hero: { shots: [['mk-leads', 'Makutano Sites leads: each enquiry from the website with its tour, date and status'], ['mk-quotes', 'Makutano Sites quotes, each from draft to accepted']] },
    before: {
      type: 'split', id: 'meaning',
      h2: 'What business automation means',
      line: 'When something happens in your business, the next step happens by itself.',
      rows: [
        ['Something happens', 'A customer sends an enquiry, books a time or fills in a form.'],
        ['The routine follows', 'The steps your team would do by hand run on their own: a reply goes out, the details are saved and the right person is told.'],
        ['You decide the rest', 'Prices, final answers and anything unusual still wait for a person. The automation does the repeated part.'],
        ['One that already runs', 'The Key2Africa trip planner asks the questions the team would ask, then sends the answers as one request. <a class="link" href="{p}work/key2africa/">See the Key2Africa trip planner</a>'],
      ],
      frame: { src: 'k2a-plan', host: 'key2africasafaris.com', alt: 'Key2Africa trip planner: destination countries, travel date and safari type, sent to the team as one request' },
    },
    parts: {
      id: 'includes', appShots: true,
      h2: 'Repeated work I can automate',
      line: 'Examples of what an automation can take on. Some already run in work I have built; others we would shape around your business.',
      rows: [
        ['Replies to every enquiry', 'Each enquiry can get a quick first answer, and your team sees it at once. In the Makutano Sites app, a first reply is written in the customer’s language, ready to edit and send.'],
        ['Leads in one list, with follow-ups', 'Enquiries from your website, forms and email land in one list with their details, and a reminder tells you when to follow up.'],
        ['Confirmations and reminders', 'A new booking or appointment can send the customer a confirmation, then a reminder before the day, so they know what comes next.'],
        ['Your tools, connected', 'Your website, forms, spreadsheets and email can pass details to each other, so nobody copies them from one to the next.'],
        ['Reports that make themselves', 'Figures you gather every week can come together in one report on a schedule. SEO Check writes a PDF report after every site check.'],
        ['Details typed once', 'What is entered once goes where it is needed. When Zamunda moved from Wix, import scripts carried its pages and posts across, so nothing was typed twice.'],
      ],
      develop: { src: 'mk-reply', plain: true, alt: 'Makutano Sites reply sheet: a first answer written in German, ready to send by WhatsApp or email' },
      phones: [['mk-overview', 'Makutano Sites overview: new leads, visitors and who is waiting for a reply'], ['mk-lead', 'Makutano Sites enquiry: the trip details from the website and a reminder to follow up']],
    },
    more: {
      type: 'split', id: 'process',
      h2: 'How an automation project works',
      line: 'Four steps. You see each one working before we move to the next.',
      rows: [
        ['1. Understand your business', 'We talk through how work moves today: where enquiries come from, who answers them and what gets typed twice.'],
        ['2. Find the repeated tasks', 'We pick the tasks that take the most time or slip most often, and agree what should happen by itself.'],
        ['3. Build and test', 'I build the automation and test it on real examples with your team before any customer sees it.'],
        ['4. Guidance after setup', 'Your team gets a short guide, and I stay on hand to adjust the rules as your business changes.'],
      ],
      frame: { src: 'sc-progress', host: 'seo.pastatrade101.com', alt: 'SEO Check working through a site on its own: each step ticked off while the check runs' },
    },
    close: ['Let’s automate your business', 'Tell me which tasks take your team the most time. I reply by email with questions, a plan and a price.'],
  },
  {
    slug: 'website-redesign',
    label: 'Website redesign and migration',
    title: 'Website redesign and migration in Tanzania · Pastory Joseph',
    description: 'Website redesign and migration: pages and blog posts carried over, a preview address before the switch, old links redirected and upkeep after launch.',
    serviceType: 'Website redesign, migration and maintenance',
    price: 1500000,
    h1: 'Website redesign, migration and maintenance',
    lead: 'A new site for a business that has outgrown its old one: pages and posts carried over, checked on a preview address, then switched with old links kept working.',
    second: ['work/zamunda/', 'See the Zamunda case study'],
    facts: [['Moved from', 'Wix, with the blog'], ['Price', PRICE.business], ['Built with', 'SvelteKit, Fastify, PostgreSQL']],
    hero: { src: 'zm-home', host: 'tanzaniasafari.tours', alt: 'Zamunda home page: private Tanzania safari tours with an elephant on the plains' },
    parts: {
      id: 'steps', phoneScreens: 2,
      h2: 'How a website moves to a new build',
      line: 'The steps of Zamunda’s move from Wix, priced as a new site of its kind.',
      rows: [
        ['1. Carry over what you have', 'Pages and blog posts brought over from the old site by import scripts, so nothing is typed twice.'],
        ['2. Build the new site and admin', 'A SvelteKit site and an API on its own database; tours, posts and settings edited in the admin.'],
        ['3. Check it on a preview address', 'The new site runs beside the old one until every page is read. Zamunda’s did, until its switch in December 2026.'],
        ['4. Switch the domain', 'The address moves to the new site in one change, with HTTPS from the first minute.'],
        ['5. Keep old links working', 'Old addresses redirect to their new pages, so saved links and search results still land.'],
        ['After launch: upkeep', 'I keep the sites I build running: updates, new pages and the server they run on.'],
      ],
      develop: { src: 'zm-blog', host: 'tanzaniasafari.tours', alt: 'Zamunda Tanzania safari travel guide, the blog' },
      phones: [['zm-home-m', 'Zamunda home page on a phone'], ['zm-safaris-m', 'Zamunda safari tours page on a phone']],
    },
    close: ['Request a quote for your new website', 'Send the address of your current site and what it must do better. I reply by email with a plan and a price.'],
  },
];

// the industries page
export const industryPage = {
  slug: 'industries',
  label: 'Websites by industry',
  title: 'Websites for Tanzanian businesses, by industry · Pastory Joseph',
  description: 'What a website or web app does for safari companies, hotels, schools, clinics, firms, shops and finance businesses, from a developer in Tanzania.',
  h1: 'Websites and web apps by industry',
  lead: 'What a site can do for a safari company, a hotel, a school, a clinic, a firm or a shop. My live work is in tourism, hospitality, education and youth programmes.',
  second: ['#work', 'See the work'],
  facts: [['Live work', 'Tourism, hospitality, education'], ['Works in', 'English and Kiswahili'], ['Based in', 'Dodoma and Arusha']],
  hero: { src: 'k2a-home', host: 'key2africasafaris.com', alt: 'Key2Africa Safaris home page with a balloon over the savannah and a safari finder' },
  live: {
    type: 'peek', id: 'live', ratio: 'tall',
    h2: 'Industries with live work',
    line: 'Two trades where my sites already run, each with a page of detail.',
    rows: [
      ['tourism', 'Tourism and safaris', 'Tour pages, trip planners and quote forms for tour operators, as on Goldfinch, Key2Africa and Emnel. <a class="link" href="{p}safari-website-design/">Safari and tour operator websites</a>', { src: 'k2a-plan', host: 'key2africasafaris.com', alt: 'Key2Africa trip planner choosing destination countries' }],
      ['hospitality', 'Hotels, lodges and villas', 'Room pages with rates and booking enquiries, as on Kilimanjaro Pazuri in Moshi. <a class="link" href="{p}hotel-website-design/">Hotel, lodge and villa websites</a>', { src: 'pz-rooms', host: 'kilimanjaropazurivilla.com', alt: 'Kilimanjaro Pazuri rooms and rates page' }],
    ],
  },
  other: {
    phoneScreens: 2,
    type: 'split', id: 'other', develop: true, headLeft: true,
    h2: 'Websites for other industries',
    line: 'Each needs parts already live on my sites: forms in steps, an inbox, an admin and sign-in.',
    rows: [
      ['Schools and training', 'Course pages, term dates and an application form in steps; staff post news from the admin. <a class="link" href="{p}work/smartclass/">See SmartClass, an online learning platform</a>'],
      ['Clinics and health services', 'Services, hours and an appointment request form, answered by your staff from one inbox.'],
      ['Law, accounting and consulting firms', 'A page for each service and an enquiry form that gathers the facts before the first call.'],
      ['Shops and retail', 'A catalogue with prices and orders by form or WhatsApp, or paid online through Snippe.'],
      ['Property, NGOs and other trades', 'Listings, projects or reports in English and Kiswahili, kept current from an admin. <a class="link" href="{p}work/kstar/">See the Kstar International website</a>'],
    ],
    frame: { src: 'gf-finder', host: 'goldfinch-adventures.com', alt: 'Goldfinch trip finder asking who is travelling' },
  },
  close: ['Request a quote for your business website', 'Send what you sell, who your customers are and when you want to launch. I reply by email with a plan and a price.'],
};

// each case study's links to the service pages that describe its kind of work
export const related = {
  'seo-check': [['web-app-development/', 'Read about custom web app development'], ['business-automation/', 'Read about business automation']],
  goldfinch: [['safari-website-design/', 'Read about safari website design'], ['safari-website-design/#planners', 'See how trip planners work']],
  zuvoyra: [['safari-website-design/', 'Read about tour operator websites']],
  key2africa: [['safari-website-design/#planners', 'See trip planners and quote forms'], ['safari-website-design/', 'Read about safari website design']],
  emnel: [['safari-website-design/#planners', 'See trip planners and quote forms'], ['safari-website-design/', 'Read about tour operator websites']],
  zamunda: [['website-redesign/', 'Read about website redesign and migration'], ['safari-website-design/', 'Read about safari website design']],
  pazuri: [['hotel-website-design/', 'Read about hotel and villa websites']],
  'makutano-sites': [['web-app-development/', 'Read about custom web app development'], ['business-automation/', 'Read about business automation']],
  kstar: [['industries/', 'Read about websites by industry']],
  smartclass: [['web-app-development/', 'Read about custom web app development'], ['industries/', 'Read about websites by industry']],
};
