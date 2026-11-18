/**
 * Illustrative figures behind every mockup on the landing page, in MAD. They are chosen to add up
 * (gross = STR + LTR, net = gross - commission - operating costs), so the page tells one story.
 *
 * Commission follows the real rule: on short-term bookings that came through Airbnb or
 * Booking.com it is charged on the revenue AFTER the platform's own fee (gross - fee); on long-term
 * rent it is charged on the rent collected. The sample assumes every short stay is a channel
 * booking with a 15% platform fee.
 */

export const COMMISSION_PCT = 20;
export const OTA_FEE_PCT = 15;

/** The platform fee on a channel booking amount, whole dirhams. */
export const otaFeeOf = (strGross: number) => Math.round((strGross * OTA_FEE_PCT) / 100);

/** Fee, the amount commission is charged on, and the commission itself, for a short/long split. */
export function commissionOf(str: number, ltr: number, pct = COMMISSION_PCT) {
  const otaFee = otaFeeOf(str);
  const base = str - otaFee + ltr;
  return { otaFee, base, commission: Math.round((base * pct) / 100) };
}

/** One month of an owner's portfolio. */
export const MONTH = {
  gross: 184_000,
  str: 142_000,
  ltr: 42_000,
  commissionPct: COMMISSION_PCT,
  /** Platform fees on the short stays: 15% of 142,000 */
  otaFee: 21_300,
  /** 20% of (142,000 - 21,300 + 42,000) */
  commission: 32_540,
  costs: 17_200,
  /** 184,000 - 17,200 - 32,540 */
  net: 134_260,
} as const;

/** The same portfolio, year to date. */
export const YTD = {
  gross: 1_480_000,
  str: 1_140_000,
  ltr: 340_000,
  /** 15% of 1,140,000 */
  otaFee: 171_000,
  /** 20% of (1,140,000 - 171,000 + 340,000) */
  commission: 261_800,
  costs: 138_000,
  /** 1,480,000 - 138,000 - 261,800 */
  net: 1_080_200,
  /** Net profit as a share of gross revenue: 1,080,200 / 1,480,000 */
  margin: 73.0,
} as const;

/** The best month of the year so far, which is the month the mockups show. */
export const PEAK_MONTH_GROSS = MONTH.gross;

/** Share of a total, as a whole percent. */
export const share = (part: number, total: number) => Math.round((part / total) * 100);

/** Monthly revenue per property; the four add up to MONTH. */
export const PROPERTY_ROWS = [
  {
    id: "aurora",
    name: "The Aurora",
    image: "/images/property-aurora.jpg",
    str: 52_000,
    ltr: 8_000,
  },
  {
    id: "harbour",
    name: "Harbour House",
    image: "/images/property-harbour.jpg",
    str: 58_000,
    ltr: 0,
  },
  {
    id: "marina",
    name: "Marina House",
    image: "/images/property-marina.jpg",
    str: 32_000,
    ltr: 14_000,
  },
  {
    id: "skyline",
    name: "Skyline Tower",
    image: "/images/property-skyline.jpg",
    str: 0,
    ltr: 20_000,
  },
] as const;

/** Monthly revenue of every residence in the showcase; the first four match PROPERTY_ROWS. */
export const RESIDENCE_FIGURES: Record<string, { str: number; ltr: number }> = {
  ...Object.fromEntries(PROPERTY_ROWS.map((row) => [row.id, { str: row.str, ltr: row.ltr }])),
  palm: { str: 46_000, ltr: 12_000 },
  garden: { str: 0, ltr: 24_000 },
};

/** What a conciergerie sees across all of its owners in a month. */
export const CONCIERGE_MONTH = {
  strGross: 155_300,
  ltrGross: 51_000,
  commissionPct: COMMISSION_PCT,
  /** 15% of 155,300 */
  strOtaFee: 23_295,
  /** 20% of (155,300 - 23,295) */
  strCommission: 26_401,
  /** 20% of the 51,000 of rent collected (no platform fee on long-term rent) */
  ltrCommission: 10_200,
} as const;

/** Rent tracking for four leases. */
export const LEASE_ROWS = [
  { id: "youssef", rent: 7_500, dueDay: 5, state: "paid" },
  { id: "salma", rent: 5_200, dueDay: 1, state: "paid" },
  { id: "imane", rent: 6_800, dueDay: 10, state: "due" },
  { id: "mehdi", rent: 4_300, dueDay: 3, state: "late" },
] as const;

export const RENT_EXPECTED = LEASE_ROWS.reduce((sum, row) => sum + row.rent, 0);
export const RENT_COLLECTED = LEASE_ROWS.filter((row) => row.state === "paid").reduce(
  (sum, row) => sum + row.rent,
  0,
);
