import type { GameOptionValues } from "@/api/options";
import { customOptionKind, version1Defaults, type CustomOptionName, type GameOptionChoices } from "./options";

const version = "BDX1";
const fields = Object.keys(version1Defaults) as CustomOptionName[];

export function encodeShareCode(values: GameOptionValues) {
    return `${version};${fields.map((name) => encodeURIComponent(values[name] ?? version1Defaults[name])).join(";")}`;
}

export function decodeShareCode(
    code: string,
    choices: GameOptionChoices,
): { values: GameOptionValues } | { error: "invalidCode" | "incompatibleCode" } {
    const [prefix, ...parts] = code.trim().split(";");
    if (prefix !== version || parts.length !== fields.length) return { error: "invalidCode" };

    const values: GameOptionValues = { optionKind: customOptionKind };
    try {
        for (const [index, name] of fields.entries()) {
            values[name] = decodeURIComponent(parts[index]);
        }
    } catch (error) {
        if (!(error instanceof URIError)) throw error;
        return { error: "invalidCode" };
    }

    for (const name of fields) {
        const allowed = choices[name];
        if (allowed ? !allowed.some(({ value }) => value === values[name]) : values[name] !== version1Defaults[name]) {
            return { error: "incompatibleCode" };
        }
    }

    return { values };
}
