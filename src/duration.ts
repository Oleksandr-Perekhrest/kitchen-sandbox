import { formatCount } from "./format.js";
import type { PluralForms } from "./plural.js";

export const DAYS_FORMS: PluralForms = {
    one: "день",
    few: "дні",
    many: "днів",
    other: "дня",
};

export const HOURS_FORMS: PluralForms = {
    one: "година",
    few: "години",
    many: "годин",
    other: "години",
};

export const MINUTES_FORMS: PluralForms = {
    one: "хвилина",
    few: "хвилини",
    many: "хвилин",
    other: "хвилини",
};

export const SECONDS_FORMS: PluralForms = {
    one: "секунда",
    few: "секунди",
    many: "секунд",
    other: "секунди",
};

const DEFAULT_LARGEST = 3;

export function formatDuration(
    seconds: number,
    options?: { largest?: number },
): string {
    if (!Number.isFinite(seconds) || seconds < 0) {
        throw new RangeError(
            `seconds must be a finite non-negative number, got ${String(seconds)}`,
        );
    }
    const largest = options?.largest ?? DEFAULT_LARGEST;
    if (!Number.isInteger(largest) || largest < 1 || largest > 4) {
        throw new RangeError(
            `largest must be an integer from 1 to 4, got ${String(largest)}`,
        );
    }

    const total = Math.round(seconds);
    if (total === 0) {
        return formatCount(0, SECONDS_FORMS);
    }

    const days = Math.floor(total / 86400);
    const hours = Math.floor((total % 86400) / 3600);
    const minutes = Math.floor((total % 3600) / 60);
    const secs = total % 60;

    const parts: [number, PluralForms][] = [
        [days, DAYS_FORMS],
        [hours, HOURS_FORMS],
        [minutes, MINUTES_FORMS],
        [secs, SECONDS_FORMS],
    ];

    return parts
        .filter(([value]) => value > 0)
        .slice(0, largest)
        .map(([value, forms]) => formatCount(value, forms))
        .join(" ");
}
