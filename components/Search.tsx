import { site } from "@/site.config";
import type { Filters } from "@/lib/listings";

export function Search({ value = {} }: { value?: Filters }) {
  return (
    <form className="search" action="/properties">
      <label>Looking to<select name="deal" defaultValue={value.deal ?? ""}><option value="">Buy or rent</option><option value="sale">Buy</option><option value="rent">Rent</option></select></label>
      <label>Area<select name="area" defaultValue={value.area ?? ""}><option value="">All areas</option>{site.areas.map((a) => <option key={a.name}>{a.name}</option>)}</select></label>
      <label>Bedrooms<select name="beds" defaultValue={value.beds ?? ""}><option value="">Any</option>{[1, 2, 3, 4].map((n) => <option key={n} value={n}>{n} or more</option>)}</select></label>
      <label>Up to (AED)<input name="max" type="number" min="1" inputMode="numeric" placeholder="Any price" defaultValue={value.max ?? ""} /></label>
      <button className="btn">Search</button>
    </form>
  );
}
