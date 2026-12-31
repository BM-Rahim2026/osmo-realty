// Everything that changes from one client to the next. Copy the repo, edit this file.
export const site = {
  name: "OSMO Realty",
  shortName: "OSMO",
  url: "", // e.g. "https://osmorealty.ae"
  emirate: "Dubai",
  coverage: "Dubai and across the UAE",
  headline: "Two advisors.\nOne conversation.", // \n starts a new line
  intro: "We help you compare homes, weigh the costs and choose where to buy in Dubai and across the UAE.",
  description: "Compare property in Dubai and across the UAE with two dedicated consultants.",

  // While false, a preview banner and sample listings show. Search engines are told to
  // stay away until this is true and legal.licenceNumber below is filled in.
  launched: true,

  colors: { main: "#063b2f", deep: "#02271f", accent: "#cfb06a", page: "#faf5ec", tint: "#f1e8d6", line: "#cdb987" },

  // Leave blank until confirmed. Blank details are hidden on the site.
  contact: { whatsapp: "", phone: "", email: "", address: "" }, // whatsapp and phone as +9715XXXXXXXX
  legal: { companyName: "", licenceNumber: "", registrationNumber: "" },

  // A lead is offered to the agent only when it meets all of these. Rental budgets are per year.
  forward: { minScore: 70, maxMonths: 6, minBudget: { sale: 500_000, rental: 40_000 } },

  areas: [
    { name: "Dubai Marina", note: "Waterfront apartment towers around a marina and promenade." },
    { name: "Jumeirah Village Circle", note: "Apartments and townhouses set around neighbourhood parks." },
    { name: "Business Bay", note: "High-rise homes and offices along the Dubai Water Canal." },
    { name: "Dubai Hills Estate", note: "Villas and apartments around a golf course and park." },
    { name: "Jumeirah Lakes Towers", note: "Clusters of towers beside landscaped lakes." },
    { name: "Palm Jumeirah", note: "Beachside apartments and villas on the palm-shaped island." },
    { name: "Dubai Creek Harbour", note: "Waterfront homes around Creek Beach and Creek Island." },
  ],

  about: "We’re two Dubai-based real estate consultants. We work together with you from the first conversation through the final comparison. Bring us a brochure, a shortlist or just an idea of where you’d like to live. We’ll look at what each option means for your daily life and your finances.",

  steps: [
    { title: "Your priorities", text: "Tell us what matters, from a shorter school run to a rental income target. We start with your plans and budget." },
    { title: "The comparison", text: "We put floor plans, payment dates and running costs side by side so you can see where each project fits." },
    { title: "Your next move", text: "We walk through your shortlist together and flag questions to take to the developer before you commit." },
  ],

  // Shown on the home page and in the "Ask" button. Empty the list to hide both.
  questions: [
    { q: "Should I buy off-plan or ready?", a: "Start with your move-in deadline. A ready home lets you inspect the actual unit and check occupancy. With off-plan, compare the handover terms with your timeline and budget for extra rent if delivery slips." },
    { q: "How do I compare two payment plans?", a: "Convert each percentage into dirhams and plot every instalment on a calendar. Add fees and mark how much cash you need before handover. A smaller deposit can hide a much larger final payment." },
    { q: "Can you help outside Dubai?", a: "Yes. Dubai is our main focus, and we work across all seven emirates. Tell us which areas you’re weighing up and why." },
  ],

  // Area guides at /guides/<slug>. The first one is featured on the home page.
  guides: [
    {
      slug: "dubai-creek-harbour", area: "Dubai Creek Harbour",
      title: "A closer look at Dubai Creek Harbour", summary: "What we’d check before choosing a waterfront home.",
      image: "/creek.webp", imageNote: "Illustration, not a photo of a real development",
      sections: [
        { heading: "Near the beach", text: "Start with the route from the lobby to the water. Check which facilities residents can access and whether they’re included in service charges." },
        { heading: "On Creek Island", text: "Compare the exact unit orientation and floor against the master plan. Ask which plots sit between your balcony and the creek and what may be built there." },
        { heading: "For both", text: "Request the annual service charge estimate for your unit. Walk the route to parking and shops at the time you’d normally use them." },
      ],
    },
  ],
};
