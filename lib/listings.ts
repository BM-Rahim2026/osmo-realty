import { site } from "../site.config.ts";

export type Listing = {
  slug: string; title: string; area: string; deal: "sale" | "rent";
  type: "Apartment" | "Villa" | "Townhouse" | "Penthouse";
  beds: number; baths: number; sqft: number; priceAed: number;
  summary: string; features: string[];
  sample: boolean;
  permitNumber: string; // advert permit. Real listings stay hidden without one.
};

export const allListings: Listing[] = [
  { slug: "sample-marina-one-bed", title: "One-bedroom apartment by the water", area: "Dubai Marina", deal: "sale", type: "Apartment", beds: 1, baths: 2, sqft: 820, priceAed: 1850000, summary: "An open living room leading to a balcony, with a separate kitchen and a guest bathroom.", features: ["Balcony", "Built-in wardrobes", "Shared pool", "Covered parking"], sample: true, permitNumber: "" },
  { slug: "sample-hills-family-villa", title: "Four-bedroom family villa", area: "Dubai Hills Estate", deal: "sale", type: "Villa", beds: 4, baths: 5, sqft: 3900, priceAed: 7200000, summary: "Two floors around a private garden, with a family room upstairs and a guest bedroom below.", features: ["Private garden", "Family room", "Maid's room", "Two parking spaces"], sample: true, permitNumber: "" },
  { slug: "sample-jvc-townhouse", title: "Three-bedroom corner townhouse", area: "Jumeirah Village Circle", deal: "sale", type: "Townhouse", beds: 3, baths: 4, sqft: 2150, priceAed: 2950000, summary: "A corner home with light on three sides, a terrace and a small garden.", features: ["Terrace", "Garden", "Storage room", "Covered parking"], sample: true, permitNumber: "" },
  { slug: "sample-jlt-one-bed-rent", title: "One-bedroom apartment above the lake", area: "Jumeirah Lakes Towers", deal: "rent", type: "Apartment", beds: 1, baths: 1, sqft: 760, priceAed: 105000, summary: "A bright one-bedroom with an open kitchen and a view across the lake.", features: ["Balcony", "Open kitchen", "Shared gym", "Covered parking"], sample: true, permitNumber: "" },
  { slug: "sample-bay-two-bed-rent", title: "Two-bedroom apartment with canal view", area: "Business Bay", deal: "rent", type: "Apartment", beds: 2, baths: 3, sqft: 1240, priceAed: 165000, summary: "Two bedrooms with their own bathrooms and a living room facing the canal.", features: ["Canal view", "Ensuite bedrooms", "Shared pool", "Covered parking"], sample: true, permitNumber: "" },
  { slug: "sample-palm-penthouse", title: "Three-bedroom penthouse with terrace", area: "Palm Jumeirah", deal: "sale", type: "Penthouse", beds: 3, baths: 4, sqft: 3300, priceAed: 14500000, summary: "A top-floor home with a wraparound terrace and full-height windows.", features: ["Wraparound terrace", "Sea view", "Beach access", "Two parking spaces"], sample: true, permitNumber: "" },
];

/** Samples show only before launch. Real listings always need an advert permit number. */
export function publishable(items: Listing[], launched: boolean) {
  return items.filter((l) => (l.sample ? !launched : l.permitNumber.trim() !== ""));
}
export const listings = publishable(allListings, site.launched);

export type Filters = { deal?: string; area?: string; beds?: string; max?: string };
export function filterListings(items: Listing[], f: Filters) {
  const beds = Number(f.beds), max = Number(f.max);
  return items.filter((l) =>
    (!f.deal || l.deal === f.deal) && (!f.area || l.area === f.area) &&
    (!(beds > 0) || l.beds >= beds) && (!(max > 0) || l.priceAed <= max));
}
export const price = (l: Listing) =>
  `AED ${l.priceAed.toLocaleString("en-US")}${l.deal === "rent" ? " a year" : ""}`;
