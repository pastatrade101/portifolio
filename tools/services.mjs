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

// the prices section on the home page (#prices): three price cards, the tourism one featured
export const prices = {
  h2: 'Website prices in Tanzanian shillings',
  line: 'Each quote follows the features, content and integrations your project needs. Hosting and support are quoted separately.',
  plans: [
    ['Business website', 'Up to six pages designed for phones first, an enquiry form, basic SEO setup, launch on your domain and a way to update agreed content.', PRICE.business, ['industries/', 'Websites by industry']],
    ['Tourism or hospitality website', 'Tour, destination or room pages, an enquiry or quote form, a database and an admin. A trip planner or more languages cost more.', PRICE.tourism, ['safari-website-design/', 'Safari and tour operator websites']],
    ['Custom web application', 'User accounts, dashboards over a database, backend logic and integrations. Larger platforms are quoted after a planning stage.', PRICE.app, ['web-app-development/', 'Custom web apps and dashboards']],
  ],
  phones: [['k2a-plan-m', 'Key2Africa trip planner on a phone'], ['pt-home-m', 'Pastatrade101 home page on a phone']],
  // the three price cards: who each is for and what it includes, in the words of the rows above (nothing added)
  cards: [
    { name: 'Business website', who: 'A clear site that brings enquiries', price: PRICE.business,
      includes: ['Up to six pages', 'Designed for phones first', 'An enquiry form', 'Basic SEO setup', 'Launch on your domain', 'A way to update agreed content'],
      link: ['industries/', 'Websites by industry'] },
    { name: 'Tourism or hospitality website', who: 'Tour operators, lodges, hotels and villas', price: PRICE.tourism, badge: 'Most of my work',
      includes: ['Tour, destination or room pages', 'An enquiry or quote form', 'A database and an admin', 'A trip planner, priced on top', 'More languages, priced on top'],
      link: ['safari-website-design/', 'Safari and tour operator websites'] },
    { name: 'Custom web application', who: 'Accounts, data and dashboards', price: PRICE.app,
      includes: ['User accounts', 'Dashboards over a database', 'Backend logic', 'Integrations', 'Larger platforms quoted after a planning stage'],
      link: ['web-app-development/', 'Custom web apps and dashboards'] },
  ],
};

// the home page's questions (#questions); the answers are HTML, FAQPage data takes their text
export const faq = [
  ['What is included in a business website?',
    'Up to six pages designed for phones first, an enquiry form, basic SEO setup, launch on your domain and a way to update agreed content.'],
  ['Can a safari website include a trip planner or quote form?',
    'Yes. Key2Africa Safaris has a seven-step trip planner and Emnel Adventures a four-step quote planner; both send the traveller’s answers as one request. <a class="link" href="{p}safari-website-design/#planners">Trip planners and quote forms</a>'],
  ['Can I update my website myself?',
    'Yes. Your staff edit tours, rooms, prices and pages in the site’s own admin. The owner of Kilimanjaro Pazuri changes rooms and rates there. <a class="link" href="{p}work/pazuri/">See the Kilimanjaro Pazuri villa website</a>'],
  ['Can you redesign or move my existing website?',
    'Yes. Zamunda Tours &amp; Safaris moved from Wix in December 2026: its pages and blog posts were carried over, and the new site was checked on a preview address before the switch. <a class="link" href="{p}website-redesign/">Website redesign and migration</a>'],
  ['Can you build a custom dashboard or web app?',
    'Yes. Pastatrade101, my own crypto analytics platform, has market dashboards, member reports, Google sign-in and paid plans with Snippe checkout. <a class="link" href="{p}web-app-development/">Custom web apps and dashboards</a>'],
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
    lead: 'Websites for safari companies: tour pages, a trip planner or quote form, park guides and an admin your team runs. Five are live.',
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
    title: 'Hotel, lodge and villa website design · Pastory Joseph',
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
    title: 'Custom web app and dashboard development · Pastory Joseph',
    description: 'Custom web apps and dashboards: data dashboards, member sign-in, paid plans and admins, as built for Pastatrade101, my own crypto analytics platform.',
    serviceType: 'Custom web application and dashboard development',
    price: 8000000,
    h1: 'Custom web application development',
    lead: 'Web apps built to order: dashboards over your data, member sign-in, paid plans and an admin your staff run. Pastatrade101, my own crypto analytics platform, is live.',
    second: ['work/pastatrade101/', 'See the Pastatrade101 case study'],
    facts: [['Live app', 'Pastatrade101'], ['Price', PRICE.app], ['Built with', 'SvelteKit, Express, Supabase']],
    hero: { src: 'pt-home', host: 'app.pastatrade101.com', alt: 'Pastatrade101 home page: crypto market intelligence in English and Kiswahili' },
    parts: {
      id: 'includes',
      h2: 'What a custom web app can include',
      line: 'Each part runs in Pastatrade101 or in the admins behind the client sites; SEO Check and Makutano Sites are two more apps I built.',
      rows: [
        ['Data dashboards', 'Scores and charts computed from data kept in Postgres and synced on a schedule, as on the Pastatrade101 market dashboard.'],
        ['Analytics and backtests', 'A strategy tested against past data: the Rotation Lab replays coin rotation over past bull and bear markets.'],
        ['Reports for members', 'Daily, weekly and monthly reports, with public pages in English and Kiswahili.'],
        ['Sign-in and paid plans', 'Google sign-in and membership plans in Tanzanian shillings, paid through Snippe checkout.'],
        ['Admin dashboards and content', 'Staff edit content, prices and enquiries: 46 modules on the Goldfinch admin, 53 pages on Emnel’s. <a class="link" href="{p}work/emnel/">See the Emnel safari website</a>'],
        ['Your server and domain', 'Docker on a VPS behind Caddy, on your own domain, with photos on Supabase or Cloudflare R2.'],
      ],
      develop: { src: 'pt-insights', host: 'app.pastatrade101.com', alt: 'Pastatrade101 market insights page with daily and weekly reports' },
      phones: [['pt-home-m', 'Pastatrade101 home page on a phone'], ['pt-pricing-m', 'Pastatrade101 membership plans on a phone']],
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
      frame: { src: 'pt-methodology', host: 'app.pastatrade101.com', alt: 'Pastatrade101 methodology page listing the principles behind every model' },
    },
    close: ['Request a quote for your web app', 'Send what the app must do, who uses it and the data behind it. I reply by email with a plan and a price.'],
  },
  {
    slug: 'website-redesign',
    label: 'Website redesign and migration',
    title: 'Website redesign, migration and maintenance · Pastory Joseph',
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
        ['5. Keep old links working', 'Old addresses redirect to their new pages, as when Pastatrade101 moved to its own subdomain. <a class="link" href="{p}work/pastatrade101/">See the Pastatrade101 web app</a>'],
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
  title: 'Websites and web apps by industry · Pastory Joseph',
  description: 'What a website or web app does for safari companies, hotels, schools, clinics, firms, shops and finance businesses, from a developer in Tanzania.',
  h1: 'Websites and web apps by industry',
  lead: 'What a site can do for a safari company, a hotel, a school, a clinic, a firm or a shop. My live work is in tourism, hospitality and finance.',
  second: ['#work', 'See the work'],
  facts: [['Live work', 'Tourism, hospitality, finance'], ['Works in', 'English and Kiswahili'], ['Based in', 'Tanzania']],
  hero: { src: 'k2a-home', host: 'key2africasafaris.com', alt: 'Key2Africa Safaris home page with a balloon over the savannah and a safari finder' },
  live: {
    type: 'peek', id: 'live', ratio: 'tall',
    h2: 'Industries with live work',
    line: 'Three trades where my sites already run, each with a page of detail.',
    rows: [
      ['tourism', 'Tourism and safaris', 'Tour pages, trip planners and quote forms for tour operators, as on Goldfinch, Key2Africa and Emnel. <a class="link" href="{p}safari-website-design/">Safari and tour operator websites</a>', { src: 'k2a-plan', host: 'key2africasafaris.com', alt: 'Key2Africa trip planner choosing destination countries' }],
      ['hospitality', 'Hotels, lodges and villas', 'Room pages with rates and booking enquiries, as on Kilimanjaro Pazuri in Moshi. <a class="link" href="{p}hotel-website-design/">Hotel, lodge and villa websites</a>', { src: 'pz-rooms', host: 'kilimanjaropazurivilla.com', alt: 'Kilimanjaro Pazuri rooms and rates page' }],
      ['finance', 'Finance and data', 'Dashboards, member reports and paid plans in shillings, as on Pastatrade101. <a class="link" href="{p}web-app-development/">Custom web apps and dashboards</a>', { src: 'pt-home', host: 'app.pastatrade101.com', alt: 'Pastatrade101 home page: crypto market intelligence in English and Kiswahili' }],
    ],
  },
  other: {
    phoneScreens: 2,
    type: 'split', id: 'other', develop: true, headLeft: true,
    h2: 'Websites for other industries',
    line: 'I have not built for these trades yet. Each needs parts already live on my sites: forms in steps, an inbox, an admin and sign-in.',
    rows: [
      ['Schools and training', 'Course pages, term dates and an application form in steps; staff post news from the admin.'],
      ['Clinics and health services', 'Services, hours and an appointment request form, answered by your staff from one inbox.'],
      ['Law, accounting and consulting firms', 'A page for each service and an enquiry form that gathers the facts before the first call.'],
      ['Shops and retail', 'A catalogue with prices and orders by form or WhatsApp, or paid online through Snippe.'],
      ['Property, NGOs and other trades', 'Listings, projects or reports in English and Kiswahili, kept current from an admin.'],
    ],
    frame: { src: 'gf-finder', host: 'goldfinch-adventures.com', alt: 'Goldfinch trip finder asking who is travelling' },
  },
  close: ['Request a quote for your business website', 'Send what you sell, who your customers are and when you want to launch. I reply by email with a plan and a price.'],
};

// each case study's links to the service pages that describe its kind of work
export const related = {
  pastatrade101: [['web-app-development/', 'Read about custom web app development']],
  'seo-check': [['web-app-development/', 'Read about custom web app development']],
  goldfinch: [['safari-website-design/', 'Read about safari website design'], ['safari-website-design/#planners', 'See how trip planners work']],
  zuvoyra: [['safari-website-design/', 'Read about tour operator websites']],
  key2africa: [['safari-website-design/#planners', 'See trip planners and quote forms'], ['safari-website-design/', 'Read about safari website design']],
  emnel: [['safari-website-design/#planners', 'See trip planners and quote forms'], ['safari-website-design/', 'Read about tour operator websites']],
  zamunda: [['website-redesign/', 'Read about website redesign and migration'], ['safari-website-design/', 'Read about safari website design']],
  pazuri: [['hotel-website-design/', 'Read about hotel and villa websites']],
  'makutano-sites': [['web-app-development/', 'Read about custom web app development'], ['safari-website-design/', 'Read about safari website design']],
};
