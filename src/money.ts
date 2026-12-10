import { formatCount } from "./format.js";
import type { PluralForms } from "./plural.js";

const HRYVNIAS_FORMS: PluralForms = {
    one: "гривня",
    few: "гривні",
    many: "гривень",
    other: "гривні",
};

const KOPECKS_FORMS: PluralForms = {
    one: "копійка",
    few: "копійки",
    many: "копійок",
    other: "копійки",
};

export function formatMoney(kopecks: number): string {
    if (!Number.isSafeInteger(kopecks)) {
        throw new RangeError(
            `kopecks must be a safe integer, got ${String(kopecks)}`,
        );
    }
    const abs = Math.abs(kopecks);
    const hryvnias = Math.floor(abs / 100);
    const rest = abs % 100;
    const parts: string[] = [];
    if (hryvnias > 0) {
        parts.push(formatCount(hryvnias, HRYVNIAS_FORMS));
    }
    if (rest > 0) {
        parts.push(formatCount(rest, KOPECKS_FORMS));
    }
    if (parts.length === 0) {
        parts.push(formatCount(0, HRYVNIAS_FORMS));
    }
    const sign = kopecks < 0 ? "-" : "";
    return `${sign}${parts.join(" ")}`;
}
