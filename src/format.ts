import { pluralUk } from "./plural.js";
import type { PluralForms } from "./plural.js";

export function formatCount(count: number, forms: PluralForms): string {
    const form = pluralUk(count, forms);
    const number = new Intl.NumberFormat("uk-UA", {
        maximumFractionDigits: 2,
    }).format(count);
    return `${number} ${form}`;
}
