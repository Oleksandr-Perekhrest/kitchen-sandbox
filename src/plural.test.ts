import { describe, expect, it } from "vitest";
import { pluralUk, type PluralForms } from "./plural.js";

const forms: PluralForms = {
    one: "крок",
    few: "кроки",
    many: "кроків",
    other: "кроку",
};

function lookup(category: Intl.LDMLPluralRule): string {
    switch (category) {
        case "one":
            return forms.one;
        case "few":
            return forms.few;
        case "many":
            return forms.many;
        default:
            return forms.other;
    }
}

describe("pluralUk explicit forms", () => {
    const cases: [number, string][] = [
        [0, "кроків"],
        [1, "крок"],
        [2, "кроки"],
        [4, "кроки"],
        [5, "кроків"],
        [11, "кроків"],
        [12, "кроків"],
        [13, "кроків"],
        [14, "кроків"],
        [21, "крок"],
        [22, "кроки"],
        [25, "кроків"],
        [101, "крок"],
        [111, "кроків"],
        [112, "кроків"],
        [113, "кроків"],
        [114, "кроків"],
        [1.5, "кроку"],
        [-1, "крок"],
        [-21, "крок"],
    ];

    it.each(cases)("pluralUk(%s) is %s", (n, expected) => {
        expect(pluralUk(n, forms)).toBe(expected);
    });
});

describe("pluralUk agrees with Intl.PluralRules", () => {
    const rules = new Intl.PluralRules("uk");
    const values = [
        ...Array.from({ length: 251 }, (_, i) => i),
        0.5,
        1.5,
        2.25,
    ];

    it.each(values)("n = %s", (n) => {
        expect(pluralUk(n, forms)).toBe(lookup(rules.select(n)));
    });
});

describe("pluralUk invalid input", () => {
    it.each([NaN, Infinity, -Infinity])("throws RangeError for %s", (n) => {
        expect(() => pluralUk(n, forms)).toThrow(RangeError);
    });
});
