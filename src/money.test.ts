import { describe, expect, it } from "vitest";
import { formatMoney } from "./money.js";
import { pluralUk } from "./plural.js";
import type { PluralForms } from "./plural.js";

const HRYVNIAS: PluralForms = {
    one: "гривня",
    few: "гривні",
    many: "гривень",
    other: "гривні",
};

const KOPECKS: PluralForms = {
    one: "копійка",
    few: "копійки",
    many: "копійок",
    other: "копійки",
};

const OUTPUT_PATTERN =
    /^(-)?(?:([\d\u{A0}]+) (гривня|гривні|гривень))?(?: )?(?:([\d\u{A0}]+) (копійка|копійки|копійок))?$/u;

function toNumber(text: string): number {
    return Number(text.replace(/\u{A0}/gu, ""));
}

describe("formatMoney", () => {
    it.each([
        [0, "0 гривень"],
        [-0, "0 гривень"],
        [1, "1 копійка"],
        [2, "2 копійки"],
        [5, "5 копійок"],
        [11, "11 копійок"],
        [21, "21 копійка"],
        [50, "50 копійок"],
        [100, "1 гривня"],
        [101, "1 гривня 1 копійка"],
        [122, "1 гривня 22 копійки"],
        [500, "5 гривень"],
        [550, "5 гривень 50 копійок"],
        [2500, "25 гривень"],
        [123450, "1\u{A0}234 гривні 50 копійок"],
        [-1, "-1 копійка"],
        [-50, "-50 копійок"],
        [-101, "-1 гривня 1 копійка"],
        [-550, "-5 гривень 50 копійок"],
        [
            Number.MAX_SAFE_INTEGER,
            "90\u{A0}071\u{A0}992\u{A0}547\u{A0}409 гривень 91 копійка",
        ],
        [
            -Number.MAX_SAFE_INTEGER,
            "-90\u{A0}071\u{A0}992\u{A0}547\u{A0}409 гривень 91 копійка",
        ],
    ])("formats %s kopecks as %s", (kopecks, expected) => {
        expect(formatMoney(kopecks)).toBe(expected);
    });

    // The range -20000..20000 is split into chunks, each its own test, so
    // every chunk stays well inside Vitest's default 5 s test timeout.
    it.each([-20000, -15000, -10000, -5000, 0, 5000, 10000, 15000, 20000])(
        "round-trips the integers from %s with correct forms",
        (start) => {
            const end = Math.min(start + 4999, 20000);
            const problems: string[] = [];
            for (let k = start; k <= end; k += 1) {
                const output = formatMoney(k);
                if (output.includes("  ")) {
                    problems.push(`${String(k)}: double space in ${output}`);
                }
                const match = OUTPUT_PATTERN.exec(output);
                if (match === null) {
                    problems.push(`${String(k)}: unparsable output ${output}`);
                    continue;
                }
                const [, minus, hText, hWord, kText, kWord] = match;
                if (hText === undefined && kText === undefined) {
                    problems.push(`${String(k)}: no parts in ${output}`);
                    continue;
                }
                let rebuilt = 0;
                if (hText !== undefined) {
                    const h = toNumber(hText);
                    if (hWord !== pluralUk(h, HRYVNIAS)) {
                        problems.push(`${String(k)}: wrong form in ${output}`);
                    }
                    if (h === 0 && (k !== 0 || output !== "0 гривень")) {
                        problems.push(`${String(k)}: zero part in ${output}`);
                    }
                    rebuilt += h * 100;
                }
                if (kText !== undefined) {
                    const kk = toNumber(kText);
                    if (kWord !== pluralUk(kk, KOPECKS)) {
                        problems.push(`${String(k)}: wrong form in ${output}`);
                    }
                    if (kk === 0) {
                        problems.push(`${String(k)}: zero part in ${output}`);
                    }
                    rebuilt += kk;
                }
                if ((minus === undefined ? rebuilt : -rebuilt) !== k) {
                    problems.push(
                        `${String(k)}: rebuilt wrongly from ${output}`,
                    );
                }
            }
            expect(problems).toEqual([]);
        },
    );

    it.each([
        [1.5, "kopecks must be a safe integer, got 1.5"],
        [Number.NaN, "kopecks must be a safe integer, got NaN"],
        [Infinity, "kopecks must be a safe integer, got Infinity"],
        [-Infinity, "kopecks must be a safe integer, got -Infinity"],
        [2 ** 53, "kopecks must be a safe integer, got 9007199254740992"],
    ])("rejects %s with a RangeError", (kopecks, message) => {
        expect(() => formatMoney(kopecks)).toThrow(RangeError);
        expect(() => formatMoney(kopecks)).toThrow(new RangeError(message));
        let caught: unknown;
        try {
            formatMoney(kopecks);
        } catch (error) {
            caught = error;
        }
        expect(caught).toBeInstanceOf(RangeError);
        expect(caught instanceof Error ? caught.message : "").toBe(message);
    });
});
