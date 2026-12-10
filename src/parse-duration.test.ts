import { describe, expect, it } from "vitest";
import { formatDuration } from "./duration.js";
import { parseDuration } from "./parse-duration.js";

describe("parseDuration", () => {
    it.each([
        ["0 секунд", 0],
        ["0 днів", 0],
        ["1 секунда", 1],
        ["59 секунд", 59],
        ["1 хвилина", 60],
        ["1 година", 3600],
        ["1 день", 86400],
        ["1 день 2 години 5 секунд", 93605],
        ["2 дні 3 хвилини", 172980],
        ["1 година 0 хвилин", 3600],
        ["90 хвилин", 5400],
        ["5 день", 432000],
        ["05 хвилин", 300],
        ["  1  ГОДИНА   30 хвилин ", 5400],
        ["10000 днів", 864000000],
        ["1 000 секунд", 1000],
        ["1\u{A0}000 секунд", 1000],
        ["1\u{202F}000 секунд", 1000],
        ["1 000 000 секунд", 1000000],
    ])("parses %j as %s seconds", (text, expected) => {
        expect(parseDuration(text)).toBe(expected);
    });

    it("round-trips formatDuration with largest 4", () => {
        const failures: number[] = [];
        const check = (seconds: number): void => {
            const text = formatDuration(seconds, { largest: 4 });
            if (parseDuration(text) !== seconds) {
                failures.push(seconds);
            }
        };
        for (let s = 0; s <= 7200; s += 1) {
            check(s);
        }
        for (let s = 7201; s <= 200000; s += 61) {
            check(s);
        }
        for (const s of [
            59,
            60,
            3599,
            3600,
            86399,
            86400,
            864000000,
            Number.MAX_SAFE_INTEGER,
        ]) {
            check(s);
        }
        expect(failures).toEqual([]);
    });

    it("parses the rounded output of formatDuration", () => {
        expect(parseDuration(formatDuration(86399.6, { largest: 4 }))).toBe(
            86400,
        );
    });

    it.each([
        ["", 'text must be a Ukrainian duration, got ""'],
        ["   ", 'text must be a Ukrainian duration, got "   "'],
        [
            "5 хв",
            'text must be a Ukrainian duration, cannot read "хв" in "5 хв"',
        ],
        [
            "1 год",
            'text must be a Ukrainian duration, cannot read "год" in "1 год"',
        ],
        ["5", 'text must be a Ukrainian duration, cannot read "5" in "5"'],
        [
            "10 000",
            'text must be a Ukrainian duration, cannot read "10 000" in "10 000"',
        ],
        [
            "хвилин",
            'text must be a Ukrainian duration, cannot read "хвилин" in "хвилин"',
        ],
        [
            "-5 хвилин",
            'text must be a Ukrainian duration, cannot read "-5" in "-5 хвилин"',
        ],
        [
            "+5 хвилин",
            'text must be a Ukrainian duration, cannot read "+5" in "+5 хвилин"',
        ],
        [
            "1,5 години",
            'text must be a Ukrainian duration, cannot read "1,5" in "1,5 години"',
        ],
        [
            "1 хвилину",
            'text must be a Ukrainian duration, cannot read "хвилину" in "1 хвилину"',
        ],
        [
            "1 годину",
            'text must be a Ukrainian duration, cannot read "годину" in "1 годину"',
        ],
        [
            "1 секунду",
            'text must be a Ukrainian duration, cannot read "секунду" in "1 секунду"',
        ],
        [
            "1 ХВИЛИНУ",
            'text must be a Ukrainian duration, cannot read "ХВИЛИНУ" in "1 ХВИЛИНУ"',
        ],
        [
            "5 хвилин 1 година",
            'text must be a Ukrainian duration, cannot read "1 година" in "5 хвилин 1 година"',
        ],
        [
            "1 хвилина 2 хвилини",
            'text must be a Ukrainian duration, cannot read "2 хвилини" in "1 хвилина 2 хвилини"',
        ],
        [
            "0 хвилин 1 година",
            'text must be a Ukrainian duration, cannot read "1 година" in "0 хвилин 1 година"',
        ],
        [
            "1 0 секунд",
            'text must be a Ukrainian duration, cannot read "0" in "1 0 секунд"',
        ],
        [
            "1000 000 днів",
            'text must be a Ukrainian duration, cannot read "000" in "1000 000 днів"',
        ],
        [
            "1 година і 5 хвилин",
            'text must be a Ukrainian duration, cannot read "і" in "1 година і 5 хвилин"',
        ],
        [
            "1 година, 5 хвилин",
            'text must be a Ukrainian duration, cannot read "година," in "1 година, 5 хвилин"',
        ],
        [
            "999999999999 днів",
            'text must be at most 9007199254740991 seconds, got "999999999999 днів"',
        ],
    ])("throws a RangeError for %j", (text, message) => {
        expect(() => parseDuration(text)).toThrow(RangeError);
        expect(() => parseDuration(text)).toThrow(
            expect.objectContaining({ message }),
        );
    });
});
