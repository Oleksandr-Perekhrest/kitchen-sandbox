import { describe, expect, it } from "vitest";
import { formatCount } from "./format.js";
import type { PluralForms } from "./plural.js";

const forms: PluralForms = {
    one: "крок",
    few: "кроки",
    many: "кроків",
    other: "кроку",
};

describe("formatCount", () => {
    it("renders an integer with the many form", () => {
        expect(formatCount(5, forms)).toBe("5 кроків");
    });

    it("renders a fraction with a decimal comma and the other form", () => {
        expect(formatCount(1.5, forms)).toBe("1,5 кроку");
    });

    it("chooses the form from the original number, not the rounded one", () => {
        expect(formatCount(1.004, forms)).toBe("1 кроку");
    });

    it("separates number and word with a regular space U+0020", () => {
        const result = formatCount(5, forms);
        const index = result.indexOf("кроків");
        expect(result.charCodeAt(index - 1)).toBe(32);
    });

    it.each([12345, 1234567])("groups %s the way Intl does", (count) => {
        const grouped = new Intl.NumberFormat("uk-UA", {
            maximumFractionDigits: 2,
        }).format(count);
        expect(formatCount(count, forms)).toBe(grouped + " " + "кроків");
    });

    describe("plain forms", () => {
        const cases: [number, string][] = [
            [1, "1 крок"],
            [2, "2 кроки"],
            [21, "21 крок"],
            [11, "11 кроків"],
        ];
        it.each(cases)("formats %s as %s", (count, expected) => {
            expect(formatCount(count, forms)).toBe(expected);
        });
    });

    describe("invalid input", () => {
        it.each([NaN, Infinity, -Infinity])(
            "throws RangeError for %s",
            (value) => {
                expect(() => formatCount(value, forms)).toThrow(RangeError);
            },
        );
    });
});
