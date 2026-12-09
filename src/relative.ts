import { formatCount } from "./format.js";
import type { PluralForms } from "./plural.js";

const SECONDS_FORMS: PluralForms = {
    one: "секунду",
    few: "секунди",
    many: "секунд",
    other: "секунди",
};

const MINUTES_FORMS: PluralForms = {
    one: "хвилину",
    few: "хвилини",
    many: "хвилин",
    other: "хвилини",
};

const HOURS_FORMS: PluralForms = {
    one: "годину",
    few: "години",
    many: "годин",
    other: "години",
};

const DAYS_FORMS: PluralForms = {
    one: "день",
    few: "дні",
    many: "днів",
    other: "дня",
};

const NEAR_ZERO_LIMIT = 10;

function pickUnit(absolute: number): [number, PluralForms] {
    const seconds = Math.round(absolute);
    if (seconds < 60) {
        return [seconds, SECONDS_FORMS];
    }
    const minutes = Math.round(absolute / 60);
    if (minutes < 60) {
        return [minutes, MINUTES_FORMS];
    }
    const hours = Math.round(absolute / 3600);
    if (hours < 24) {
        return [hours, HOURS_FORMS];
    }
    return [Math.round(absolute / 86400), DAYS_FORMS];
}

export function formatRelative(seconds: number): string {
    if (!Number.isFinite(seconds)) {
        throw new RangeError(
            `seconds must be a finite number, got ${String(seconds)}`,
        );
    }
    if (seconds > -NEAR_ZERO_LIMIT && seconds < 0) {
        return "щойно";
    }
    if (seconds >= 0 && seconds < NEAR_ZERO_LIMIT) {
        return "зараз";
    }

    const [count, forms] = pickUnit(Math.abs(seconds));
    const text = formatCount(count, forms);
    return seconds < 0 ? `${text} тому` : `через ${text}`;
}
