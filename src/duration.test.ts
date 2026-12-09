import { describe, expect, it } from "vitest";
import { formatDuration } from "./duration.js";

describe("formatDuration", () => {
    it.each([
        [0, "0 секунд"],
        [1, "1 секунда"],
        [59.6, "1 хвилина"],
        [60, "1 хвилина"],
        [61, "1 хвилина 1 секунда"],
        [3600, "1 година"],
        [3661, "1 година 1 хвилина 1 секунда"],
        [7322, "2 години 2 хвилини 2 секунди"],
        [660, "11 хвилин"],
        [75600, "21 година"],
        [3601, "1 година 1 секунда"],
        [0.4, "0 секунд"],
    ])("formats %s seconds as %s", (seconds, expected) => {
        expect(formatDuration(seconds)).toBe(expected);
    });

    it("limits the number of parts with largest", () => {
        expect(formatDuration(3599, { largest: 1 })).toBe("59 хвилин");
        expect(formatDuration(3661, { largest: 2 })).toBe("1 година 1 хвилина");
        expect(formatDuration(3601, { largest: 2 })).toBe("1 година 1 секунда");
    });

    it("groups large day counts using the uk-UA number format", () => {
        const grouped = new Intl.NumberFormat("uk-UA").format(10000);
        expect(formatDuration(864000000)).toBe(`${grouped} днів`);
    });

    it.each([
        [86400, "1 день"],
        [90000, "1 день 1 година"],
        [90061, "1 день 1 година 1 хвилина"],
        [172800, "2 дні"],
        [432000, "5 днів"],
        [950400, "11 днів"],
        [1814400, "21 день"],
        [86399, "23 години 59 хвилин 59 секунд"],
        [36000000, "416 днів 16 годин"],
        [86401, "1 день 1 секунда"],
        [86399.6, "1 день"],
    ])("formats %s seconds with days as %s", (seconds, expected) => {
        expect(formatDuration(seconds)).toBe(expected);
    });

    it("limits the number of parts with largest in days", () => {
        expect(formatDuration(90061, { largest: 4 })).toBe(
            "1 день 1 година 1 хвилина 1 секунда",
        );
        expect(formatDuration(129600, { largest: 1 })).toBe("1 день");
    });

    it.each([-1, Number.NaN, Number.POSITIVE_INFINITY])(
        "throws RangeError for seconds %s",
        (seconds) => {
            expect(() => formatDuration(seconds)).toThrow(RangeError);
        },
    );

    it.each([0, 5, 1.5])("throws RangeError for largest %s", (largest) => {
        expect(() => formatDuration(10, { largest })).toThrow(RangeError);
    });
});
