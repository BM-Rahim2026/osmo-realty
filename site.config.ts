// Everything that changes from one client to the next. Copy the repo, edit this file.
export const site = {
  name: "OSMO Realty",
  shortName: "OSMO",
  url: "", // e.g. "https://osmorealty.ae"
  emirate: "Dubai",
  headline: "Find your place in Dubai",
  intro: "Homes to buy, rent or invest in, with one person looking after you from first question to handover of the keys.",
  description: "Property to buy, rent and invest in across Dubai.",

  // Keep false until real content is ready. While false: a preview banner shows,
  // sample listings show, and search engines are told to stay away.
  launched: false,

  colors: { main: "#063b2f", deep: "#02271f", accent: "#cfb06a", page: "#faf5ec", tint: "#f1e8d6", line: "#cdb987" },

  // Leave blank until confirmed. Blank details are hidden on the site.
  contact: { whatsapp: "", phone: "", email: "", address: "" }, // whatsapp and phone as +9715XXXXXXXX
  legal: { companyName: "", licenceNumber: "", registrationNumber: "" },

  areas: [
    { name: "Dubai Marina", note: "Waterfront apartment towers around a marina and promenade." },
    { name: "Jumeirah Village Circle", note: "Apartments and townhouses set around neighbourhood parks." },
    { name: "Business Bay", note: "High-rise homes and offices along the Dubai Water Canal." },
    { name: "Dubai Hills Estate", note: "Villas and apartments around a golf course and park." },
    { name: "Jumeirah Lakes Towers", note: "Clusters of towers beside landscaped lakes." },
    { name: "Palm Jumeirah", note: "Beachside apartments and villas on the palm-shaped island." },
  ],
};
