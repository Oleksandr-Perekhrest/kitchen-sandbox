import { describe, expect, it } from "vitest";
import { formatRelative } from "./relative.js";

describe("formatRelative", () => {
    it.each([
        [0, "зараз"],
        [-0, "зараз"],
        [9.99, "зараз"],
        [-9.99, "щойно"],
        [-0.01, "щойно"],
        [10, "через 10 секунд"],
        [-10, "10 секунд тому"],
        [21, "через 21 секунду"],
        [-59.4, "59 секунд тому"],
        [-59.5, "1 хвилину тому"],
        [90, "через 2 хвилини"],
        [-3576, "1 годину тому"],
        [3599.4, "через 1 годину"],
        [-5399, "1 годину тому"],
        [5400, "через 2 години"],
        [-75600, "21 годину тому"],
        [-84600, "1 день тому"],
        [-86399, "1 день тому"],
        [129600, "через 2 дні"],
    ])("formats %s seconds as %s", (seconds, expected) => {
        expect(formatRelative(seconds)).toBe(expected);
    });

    it("groups large day counts using the uk-UA number format", () => {
        const grouped = new Intl.NumberFormat("uk-UA").format(10000);
        expect(formatRelative(-864000000)).toBe(`${grouped} днів тому`);
    });

    describe("matches Intl.RelativeTimeFormat", () => {
        const rtf = new Intl.RelativeTimeFormat("uk", { numeric: "always" });
        const cases: [Intl.RelativeTimeFormatUnit, number, number, number][] = [
            ["second", 1, 10, 59],
            ["minute", 60, 1, 59],
            ["hour", 3600, 1, 23],
            ["day", 86400, 1, 400],
        ];

        it.each(cases)("%s", (unit, size, from, to) => {
            for (let n = from; n <= to; n++) {
                expect(formatRelative(n * size), `+${n} ${unit}`).toBe(
                    rtf.format(n, unit),
                );
                expect(formatRelative(-n * size), `-${n} ${unit}`).toBe(
                    rtf.format(-n, unit),
                );
            }
        });
    });

    it.each([NaN, Infinity, -Infinity])("throws RangeError for %s", (value) => {
        expect(() => formatRelative(value)).toThrow(RangeError);
    });
});
