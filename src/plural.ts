export type PluralForms = {
    one: string;
    few: string;
    many: string;
    other: string;
};

export function pluralUk(count: number, forms: PluralForms): string {
    if (!Number.isFinite(count)) {
        throw new RangeError(
            `count must be a finite number, got ${String(count)}`,
        );
    }
    const n = Math.abs(count);
    if (!Number.isInteger(n)) {
        return forms.other;
    }
    const mod10 = n % 10;
    const mod100 = n % 100;
    if (mod10 === 1 && mod100 !== 11) {
        return forms.one;
    }
    if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) {
        return forms.few;
    }
    return forms.many;
}
