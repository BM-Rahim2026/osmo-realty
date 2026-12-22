import type { Listing } from "@/lib/listings";

const windows = (x: number, y: number, cols: number, rows: number, w: number, h: number, gx: number, gy: number, fill: string) =>
  Array.from({ length: cols * rows }, (_, i) => (
    <rect key={i} x={x + (i % cols) * gx} y={y + Math.floor(i / cols) * gy} width={w} height={h} fill={fill} opacity={(i * 7) % 5 ? 0.55 : 1} />
  ));

/** Drawn waterfront for the home page. Not a real place. */
export function Skyline() {
  return (
    <svg className="skyline" viewBox="250 40 900 580" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <defs>
        <linearGradient id="sky" x2="0" y2="1"><stop stopColor="#dcc78f" /><stop offset="1" stopColor="#faf5ec" /></linearGradient>
        <linearGradient id="sea" x2="0" y2="1"><stop stopColor="#2f6b57" /><stop offset="1" stopColor="#063b2f" /></linearGradient>
        <linearGradient id="glass" x2="1" y2="0"><stop stopColor="#4f8a74" /><stop offset="1" stopColor="#1f5a48" /></linearGradient>
      </defs>
      <rect width="1200" height="620" fill="url(#sky)" />
      <circle cx="800" cy="250" r="92" fill="#c29a45" />
      <g fill="#dccfae"><path d="M0 440V340h70v-50h60v80h50V260q30-26 60 0v180zM300 440V300h56v60h60V230l30-40 30 40v210zM960 440V320h64v-60h54v90h50V290h72v150z" /></g>
      <g fill="#9fae97"><path d="M200 450V330h80v-40h64v160zM660 450V310q36-44 72 0v140zM1040 450V360h90v-40h70v130z" /></g>
      <g><path d="M470 460V150q70-96 140 0v310z" fill="url(#glass)" /><path d="M560 460V92q34 16 50 58v310z" fill="#0f4636" />{windows(486, 176, 3, 13, 14, 9, 23, 20, "#fbf0d2")}</g>
      <g><path d="M360 460V250l96-34v244z" fill="#fffaf0" /><path d="M424 460V227l32-11v244z" fill="#d3c6a6" />{windows(374, 266, 2, 9, 16, 10, 25, 20, "#2f6b57")}</g>
      <g><path d="M900 460V210q58 6 110 60v190z" fill="#fffaf0" /><path d="M974 460V240q22 12 36 30v190z" fill="#d3c6a6" />{windows(914, 246, 3, 10, 13, 10, 20, 20, "#2f6b57")}</g>
      <g><path d="M740 460V350h130v110z" fill="#eee0c0" /><path d="M740 350h130v14H740z" fill="#fffaf0" />{windows(754, 378, 5, 3, 13, 15, 23, 26, "#063b2f")}</g>
      <rect y="452" width="1200" height="168" fill="url(#sea)" />
      <path d="M0 452h1200v12H0z" fill="#eadfc4" />
      <g fill="#d9b868" opacity=".75"><path d="M735 484h130v5H735zM752 506h96v5h-96zM722 530h120v5H722zM770 556h70v5h-70z" /></g>
      <g fill="#8fb5a3" opacity=".5"><path d="M480 480h120v4H480zM500 508h84v4h-84zM80 500h160v4H80zM980 520h130v4H980zM260 560h140v4H260z" /></g>
      <g transform="translate(200 0)"><path d="M130 540h150l-22 26H156z" fill="#fffaf0" /><path d="M200 536V430l58 106z" fill="#fff" /><path d="M194 536v-84l-42 84z" fill="#c29a45" /></g>
    </svg>
  );
}

const SKIES = [["#eadfc4", "#d9b868"], ["#cfdccf", "#fbf0d2"], ["#e3d3a4", "#c29a45"]];
/** Placeholder picture for a listing. Replace with real photos. */
export function HomeArt({ listing, index = 0 }: { listing: Listing; index?: number }) {
  const photo = ['sample-marina-one-bed', 'sample-hills-family-villa', 'sample-jvc-townhouse', 'sample-jlt-one-bed-rent', 'sample-bay-two-bed-rent', 'sample-palm-penthouse'].indexOf(listing.slug);
  if (listing.sample && photo >= 0) return <img className="art" src={`/home-${photo}.webp`} loading="lazy" alt={`Illustrative ${listing.type.toLowerCase()} in ${listing.area}`} />;
  const [sky, sun] = SKIES[index % 3];
  const tall = listing.type === "Apartment" || listing.type === "Penthouse";
  return (
    <svg className="art" viewBox="0 0 400 260" preserveAspectRatio="xMidYMax slice" role="img" aria-label={`${listing.type} illustration, not a photo`}>
      <rect width="400" height="260" fill={sky} /><circle cx={index % 2 ? 90 : 318} cy="80" r="38" fill={sun} />
      <path d="M0 215q100-50 210-22t190-14v81H0z" fill="#2f6b57" opacity=".45" />
      {tall ? <g>
        <path d={index % 2 ? "M120 235V78l130-30v187z" : "M130 235V70q65-62 130 0v165z"} fill="#fffaf0" />
        <path d={index % 2 ? "M212 235V57l38-9v187z" : "M222 235V42q24 10 38 28v165z"} fill="#d3c6a6" />
        {windows(144, 92, 3, 5, 18, 14, 24, 27, "#063b2f")}
        <path d="M120 226h150v9H120z" fill="#063b2f" />
      </g> : <g>
        <path d="M70 235V130h150v105z" fill="#fffaf0" /><path d="M220 235v-70h110v70z" fill="#eee0c0" />
        <path d="M58 122h174v12H58zM212 157h130v11H212z" fill="#063b2f" />
        <path d="M88 150h50v32H88zM154 150h50v32h-50zM88 198h50v37H88z" fill="#2f6b57" /><path d="M162 196h34v39h-34z" fill="#c29a45" /><path d="M238 184h74v36h-74z" fill="#2f6b57" />
      </g>}
      <path d="M0 235h400v25H0z" fill="#063b2f" />
      <g fill="none" stroke="#063b2f" strokeWidth="6" strokeLinecap="round"><path d="M352 238q-6-40 2-74" /><path d="M354 164q-22-16-36 4M354 164q20-18 36 2M354 164q-12-24-30-18M354 164q12-24 28-16" /></g>
    </svg>
  );
}
