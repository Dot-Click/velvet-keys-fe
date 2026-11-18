import { describe, expect, it } from "vitest";
import {
  CONCIERGE_MONTH,
  MONTH,
  PROPERTY_ROWS,
  YTD,
  commissionOf,
  otaFeeOf,
} from "@/components/landing/landing-figures";

/**
 * The landing page's sample figures must follow the real commission rule: charged on channel
 * revenue AFTER the platform fee (gross - fee), on long-term rent as collected, and must add up.
 */
describe("landing sample figures", () => {
  it("MONTH: commission is on revenue after the platform fee", () => {
    const { otaFee, commission } = commissionOf(MONTH.str, MONTH.ltr);
    expect(otaFee).toBe(MONTH.otaFee);
    expect(commission).toBe(MONTH.commission);
    // Not the old calculation on gross
    expect(MONTH.commission).not.toBe((MONTH.gross * MONTH.commissionPct) / 100);
    expect(MONTH.gross).toBe(MONTH.str + MONTH.ltr);
    expect(MONTH.net).toBe(MONTH.gross - MONTH.costs - MONTH.commission);
  });

  it("YTD adds up and its margin matches net / gross", () => {
    const { otaFee, commission } = commissionOf(YTD.str, YTD.ltr);
    expect(otaFee).toBe(YTD.otaFee);
    expect(commission).toBe(YTD.commission);
    expect(YTD.gross).toBe(YTD.str + YTD.ltr);
    expect(YTD.net).toBe(YTD.gross - YTD.costs - YTD.commission);
    expect(Math.round((YTD.net / YTD.gross) * 1000) / 10).toBe(YTD.margin);
  });

  it("per-property commissions add up to the month's commission", () => {
    const total = PROPERTY_ROWS.reduce(
      (sum, row) => sum + commissionOf(row.str, row.ltr).commission,
      0,
    );
    const fees = PROPERTY_ROWS.reduce((sum, row) => sum + otaFeeOf(row.str), 0);
    expect(total).toBe(MONTH.commission);
    expect(fees).toBe(MONTH.otaFee);
  });

  it("the conciergerie view uses the same rule; long-term rent has no platform fee", () => {
    expect(commissionOf(CONCIERGE_MONTH.strGross, 0).commission).toBe(
      CONCIERGE_MONTH.strCommission,
    );
    expect(otaFeeOf(CONCIERGE_MONTH.strGross)).toBe(CONCIERGE_MONTH.strOtaFee);
    expect(commissionOf(0, CONCIERGE_MONTH.ltrGross).commission).toBe(
      CONCIERGE_MONTH.ltrCommission,
    );
  });
});
