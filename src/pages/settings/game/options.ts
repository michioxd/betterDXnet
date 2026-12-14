import type { GameOptionName, GameOptionSelectOption, GameOptionValues } from "@/api/options";

export type CustomOptionName = Exclude<GameOptionName, "optionKind">;
export type GameOptionChoices = Partial<Record<GameOptionName, GameOptionSelectOption[]>>;

export type OptionSectionFields = {
    values: GameOptionValues;
    choices: GameOptionChoices;
    disabled: boolean;
    onChange: (name: GameOptionName, value: string) => void;
};

export const customOptionKind = "3";

// Version 1 share codes use these keys in declaration order. Keep this order fixed.
export const version1Defaults = {
    noteSpeed: "23",
    touchSpeed: "22",
    slideSpeed: "16",
    trackSkip: "1",
    mirrorMode: "0",
    starRotate: "0",
    adjustTiming: "22",
    judgeTiming: "33",
    brightness: "0",
    touchEffect: "2",
    dispCenter: "0",
    outFrameType: "3",
    dispJudge: "11",
    dispJudgePos: "5",
    dispJudgeTouchPos: "1",
    dispChain: "1",
    submonitorAchieve: "1",
    dispRate: "7",
    submonitorAppeal: "0",
    tapDesign: "0",
    holdDesign: "0",
    slideDesign: "0",
    starType: "0",
    outlineDesign: "3",
    ansVolume: "3",
    tapSe: "0",
    criticalSe: "0",
    tapHoldVolume: "2",
    breakSe: "0",
    breakVolume: "4",
    exSe: "0",
    exVolume: "3",
    slideSe: "0",
    slideVolume: "2",
    breakSlideVolume: "2",
    touchVolume: "2",
    touchHoldVolume: "2",
    damageSeVolume: "2",
} satisfies Record<CustomOptionName, string>;

export const defaultGameOptionValues = { optionKind: customOptionKind, ...version1Defaults };

const noChoices: GameOptionSelectOption[] = [];

export function getOptionChoices(choices: GameOptionChoices, name: GameOptionName) {
    return choices[name] ?? noChoices;
}
