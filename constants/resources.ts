/**
 * Educational content for the Resources section (PRD "Resources Page":
 * "Educate users. ... This page should establish authority. Not generate ad
 * revenue."). Authored as structured content blocks rather than raw HTML/MDX
 * so every article renders consistently through the same typography system.
 */

export interface ResourceContentBlock {
  type: "heading" | "paragraph" | "list";
  text?: string;
  items?: string[];
}

export interface ResourceArticle {
  slug: string;
  title: string;
  category: string;
  excerpt: string;
  readTimeMinutes: number;
  /** ISO date string. Static — these are evergreen guides, not a news feed. */
  publishedAt: string;
  content: ResourceContentBlock[];
}

export const RESOURCE_ARTICLES: ResourceArticle[] = [
  {
    slug: "how-to-get-more-google-reviews",
    title: "How To Get More Google Reviews",
    category: "Reviews",
    excerpt:
      "Practical, ethical tactics beauty and wellness businesses use to turn happy clients into five-star Google reviews — without sounding pushy.",
    readTimeMinutes: 6,
    publishedAt: "2026-01-12",
    content: [
      {
        type: "paragraph",
        text: "Most businesses lose reviews not because clients are unhappy, but because asking is inconvenient, poorly timed, or forgotten entirely. Fixing that is almost always higher-leverage than trying to \"go viral\" or chase discount-driven promotions.",
      },
      { type: "heading", text: "Ask At The Moment Of Peak Satisfaction" },
      {
        type: "paragraph",
        text: "The best time to ask is immediately after a client experiences the result of your work — right at checkout, right as they admire their new look in the mirror, or right as they thank your team on the way out. Satisfaction fades with time, and so does the likelihood they'll follow through later.",
      },
      { type: "heading", text: "Remove Every Point Of Friction" },
      {
        type: "paragraph",
        text: "A client who has to open Google, search for your business by name, find the right listing, and then locate the \"Write a review\" button will often give up halfway through. A QR code that opens the review box directly removes every one of those steps.",
      },
      {
        type: "list",
        items: [
          "Place the QR code where the transaction naturally ends — checkout, not the entryway.",
          "Keep the accompanying text to a single, warm sentence. Avoid instructional paragraphs.",
          "Never require a login, email capture, or app download to leave a review.",
        ],
      },
      { type: "heading", text: "Ask Everyone, Consistently" },
      {
        type: "paragraph",
        text: "Asking only your most enthusiastic clients produces a small, easily-noticed cluster of five-star reviews. Asking every client — as a standard part of checkout — produces a steadier, more natural, and more credible review velocity over time.",
      },
      { type: "heading", text: "Respond To Every Review" },
      {
        type: "paragraph",
        text: "A short, genuine reply — thanking a happy client by name, or addressing a concern professionally — shows prospective clients that a real person is paying attention. Profiles with visible owner responses consistently earn more trust than those without.",
      },
      { type: "heading", text: "Never Trade Discounts For Reviews" },
      {
        type: "paragraph",
        text: "Google's policies explicitly prohibit incentivized reviews, and enforcement can result in review removal or profile suspension. Ask sincerely, make it effortless, and let the quality of your work speak for itself.",
      },
    ],
  },
  {
    slug: "where-to-place-review-cards",
    title: "Where To Place Review Cards",
    category: "In-Store Experience",
    excerpt:
      "The physical placement of your QR review card can double or triple scan rates. Here's where high-performing beauty businesses put theirs.",
    readTimeMinutes: 5,
    publishedAt: "2026-01-19",
    content: [
      {
        type: "paragraph",
        text: "A beautifully designed review card is wasted if it's placed somewhere clients never linger long enough to notice it. Placement matters as much as design.",
      },
      { type: "heading", text: "Checkout Counter — Highest Converting" },
      {
        type: "paragraph",
        text: "This is where clients are already stationary, already reaching for a card or phone to pay, and already forming their final impression of the visit. A small stand-mounted card at eye level next to the card reader consistently outperforms every other placement.",
      },
      { type: "heading", text: "Reception Desk" },
      {
        type: "paragraph",
        text: "For businesses where checkout happens elsewhere, the reception desk is the next best option — clients pass it both entering and leaving, giving two opportunities for the card to register.",
      },
      { type: "heading", text: "Treatment Room Mirror Or Counter" },
      {
        type: "paragraph",
        text: "For salons, spas, and clinics, placing a compact card near the mirror lets clients scan the moment they see and love their result — often the single highest point of satisfaction during the entire visit.",
      },
      { type: "heading", text: "Waiting Area" },
      {
        type: "paragraph",
        text: "A larger-format card or small poster in the waiting area works well as a passive reminder, especially for businesses with longer dwell times between arrival and service.",
      },
      { type: "heading", text: "What To Avoid" },
      {
        type: "list",
        items: [
          "Placing cards near exits, where clients are already moving and unlikely to stop.",
          "Cluttering one surface with multiple offers, cards, or promotions competing for attention.",
          "Using a low-contrast print that's hard for phone cameras to scan in dim lighting — reprint with higher contrast QR colors if scans seem slow.",
        ],
      },
    ],
  },
  {
    slug: "reception-best-practices",
    title: "Reception Best Practices",
    category: "Operations",
    excerpt:
      "Small reception habits that make review requests feel like a natural part of great service, not a transactional afterthought.",
    readTimeMinutes: 5,
    publishedAt: "2026-01-26",
    content: [
      {
        type: "paragraph",
        text: "Front-of-house staff have more influence over review volume than any marketing tactic. A brief, warm mention at checkout consistently outperforms a card sitting silently on the counter.",
      },
      { type: "heading", text: "Train A Single, Natural Line" },
      {
        type: "paragraph",
        text: "Rather than a scripted pitch, equip staff with one simple, genuine sentence to use at checkout — for example, \"If you loved your visit, we'd really appreciate a quick Google review — just scan the card here.\" Consistency matters more than cleverness.",
      },
      { type: "heading", text: "Never Make It Feel Like A Survey" },
      {
        type: "paragraph",
        text: "Clients respond to genuine appreciation, not to being treated like a data point. Frame the request as a favor that helps a small business, not a mandatory step in checkout.",
      },
      { type: "heading", text: "Read The Room" },
      {
        type: "paragraph",
        text: "If a client seems rushed, dissatisfied, or distracted, it's fine to skip the ask entirely for that visit. Forcing the moment tends to produce lukewarm or resentful reviews rather than none at all.",
      },
      { type: "heading", text: "Keep The Card Visible And Current" },
      {
        type: "paragraph",
        text: "A worn, faded, or hidden card signals neglect. Reprint cards that show wear, and periodically confirm the QR code still resolves to your current Google Business Profile.",
      },
    ],
  },
  {
    slug: "beauty-marketing-tips",
    title: "Beauty Marketing Tips",
    category: "Marketing",
    excerpt:
      "Marketing fundamentals for salons, spas, and clinics that compound over time — reviews, referrals, and repeat visits.",
    readTimeMinutes: 7,
    publishedAt: "2026-02-02",
    content: [
      {
        type: "paragraph",
        text: "Beauty and wellness businesses grow primarily through trust signals — reviews, referrals, and visible results — rather than broad advertising. A few consistent habits outperform most one-off campaigns.",
      },
      { type: "heading", text: "Reviews Are Your Highest-ROI Marketing Channel" },
      {
        type: "paragraph",
        text: "Prospective clients researching a salon, spa, or clinic overwhelmingly check Google reviews before booking. A steady stream of recent, detailed reviews often outperforms paid ads for the same budget.",
      },
      { type: "heading", text: "Share Before-And-After Results, With Consent" },
      {
        type: "paragraph",
        text: "Visual proof of your work — always with explicit client consent — is one of the most persuasive assets available to a beauty business. Keep a simple, respectful consent process as part of checkout for clients open to being featured.",
      },
      { type: "heading", text: "Build A Light-Touch Repeat Visit Cadence" },
      {
        type: "paragraph",
        text: "Many beauty services have a natural rebooking window (color touch-ups, facials, maintenance appointments). A simple reminder at the right interval — not aggressive re-marketing — keeps clients on a healthy return cycle.",
      },
      { type: "heading", text: "Personalize What You Can" },
      {
        type: "paragraph",
        text: "Remembering a client's preferences, referring to a previous visit, or tailoring a recommendation to their history builds the kind of loyalty that generic promotions rarely achieve.",
      },
      { type: "heading", text: "Let Reviews Do The Talking In Your Ads" },
      {
        type: "paragraph",
        text: "If you do run paid promotion, featuring a genuine client quote or your review rating tends to convert better than discount-led messaging, which can attract price-sensitive clients rather than loyal ones.",
      },
    ],
  },
  {
    slug: "google-business-tips",
    title: "Google Business Tips",
    category: "Google Business Profile",
    excerpt:
      "Beyond reviews: the Google Business Profile settings and habits that most affect local search visibility.",
    readTimeMinutes: 6,
    publishedAt: "2026-02-09",
    content: [
      {
        type: "paragraph",
        text: "Your Google Business Profile is often the first — and sometimes only — impression a prospective client forms before deciding whether to visit. A handful of habits meaningfully affect how often it's shown and how it converts.",
      },
      { type: "heading", text: "Complete Every Field" },
      {
        type: "paragraph",
        text: "Business hours, categories, services, attributes, and a detailed description all factor into local search ranking. Profiles left partially filled out are consistently outranked by more complete competitors.",
      },
      { type: "heading", text: "Keep Your Name, Address, And Phone Number Consistent" },
      {
        type: "paragraph",
        text: "Search engines cross-reference your business details across the web. Inconsistent formatting of your name, address, or phone number across your website, social profiles, and directories can quietly hurt local ranking.",
      },
      { type: "heading", text: "Add Fresh Photos Regularly" },
      {
        type: "paragraph",
        text: "Profiles with recent photos — of your space, team, and results — receive more engagement than those relying on old or stock imagery. A light monthly habit of adding two or three photos is enough to stay current.",
      },
      { type: "heading", text: "Use Posts For Timely Updates" },
      {
        type: "paragraph",
        text: "Google Business Posts (new services, seasonal hours, promotions) keep your profile active and give prospective clients a reason to check back before booking.",
      },
      { type: "heading", text: "Monitor The Questions & Answers Section" },
      {
        type: "paragraph",
        text: "Anyone can post a question — and anyone can answer it, including people with no connection to your business. Proactively seeding accurate answers to common questions prevents misinformation from taking root.",
      },
    ],
  },
];

export function getResourceArticleBySlug(slug: string): ResourceArticle | undefined {
  return RESOURCE_ARTICLES.find((article) => article.slug === slug);
}
