import {
    DAYS_FORMS,
    HOURS_FORMS,
    MINUTES_FORMS,
    SECONDS_FORMS,
} from "./duration.js";
import type { PluralForms } from "./plural.js";

const UNITS: readonly (readonly [PluralForms, bigint])[] = [
    [DAYS_FORMS, 86400n],
    [HOURS_FORMS, 3600n],
    [MINUTES_FORMS, 60n],
    [SECONDS_FORMS, 1n],
];

const MAX_SECONDS = BigInt(Number.MAX_SAFE_INTEGER);

interface Token {
    value: string;
    start: number;
    end: number;
}

function findUnit(word: string): number {
    const lower = word.toLowerCase();
    return UNITS.findIndex(([forms]) =>
        Object.values(forms).some((form) => form === lower),
    );
}

export function parseDuration(text: string): number {
    const tokens: Token[] = Array.from(text.matchAll(/\S+/g), (match) => ({
        value: match[0],
        start: match.index,
        end: match.index + match[0].length,
    }));

    if (tokens.length === 0) {
        throw new RangeError(
            `text must be a Ukrainian duration, got ${JSON.stringify(text)}`,
        );
    }

    const unreadable = (from: number, to: number): RangeError =>
        new RangeError(
            `text must be a Ukrainian duration, cannot read ${JSON.stringify(text.slice(from, to))} in ${JSON.stringify(text)}`,
        );

    let total = 0n;
    let lastUnit = -1;
    let i = 0;
    while (i < tokens.length) {
        const first = tokens[i];
        if (first === undefined || !/^[0-9]+$/.test(first.value)) {
            throw unreadable(first?.start ?? 0, first?.end ?? 0);
        }
        let digits = first.value;
        let numberEnd = first.end;
        i += 1;
        if (first.value.length <= 3) {
            for (
                let group = tokens[i];
                group !== undefined && /^[0-9]{3}$/.test(group.value);
                group = tokens[i]
            ) {
                digits += group.value;
                numberEnd = group.end;
                i += 1;
            }
        }

        const unitToken = tokens[i];
        if (unitToken === undefined) {
            throw unreadable(first.start, numberEnd);
        }
        const unit = findUnit(unitToken.value);
        const unitEntry = UNITS[unit];
        if (unitEntry === undefined) {
            throw unreadable(unitToken.start, unitToken.end);
        }
        if (unit <= lastUnit) {
            throw unreadable(first.start, unitToken.end);
        }
        lastUnit = unit;
        total += BigInt(digits) * unitEntry[1];
        i += 1;
    }

    if (total > MAX_SECONDS) {
        throw new RangeError(
            `text must be at most ${String(Number.MAX_SAFE_INTEGER)} seconds, got ${JSON.stringify(text)}`,
        );
    }
    return Number(total);
}
