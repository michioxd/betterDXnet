import { OptionImage, OptionSection, useOptionFields } from "./OptionControls";
import type { OptionSectionFields } from "./options";

const dispJudgeLabels = [
    "TYPE1-A",
    "TYPE1-B",
    "TYPE1-C",
    "TYPE1-D",
    "TYPE1-E",
    "TYPE2-A",
    "TYPE2-B",
    "TYPE2-C",
    "TYPE2-D",
    "TYPE2-E",
    "TYPE2-F",
    "TYPE3-B",
    "TYPE3-C",
    "TYPE3-D",
    "TYPE4-E",
];

export function DisplayOptions(props: OptionSectionFields) {
    const { t, field } = useOptionFields(props);
    return (
        <OptionSection title={t("game.sections.display")}>
            <OptionImage {...field("outFrameType")} asset="F_34" />
            <OptionImage {...field("dispJudgePos")} asset="C_16" />
            <OptionImage {...field("dispJudgeTouchPos")} asset="C_17" />
            <OptionImage {...field("dispCenter")} asset="B_04" />
            <OptionImage {...field("dispChain")} asset="B_12" />
            <OptionImage {...field("dispRate")} asset="B_11" />
            <OptionImage {...field("submonitorAchieve")} asset="B_13" />
            <OptionImage {...field("submonitorAppeal")} asset="B_14" />
            <OptionImage
                {...field("dispJudge")}
                fullWidth
                getImageSrc={(option) =>
                    `https://maimaidx-eng.com/maimai-mobile/img/option/disp_judge_${option.value}.png`
                }
                getOptionLabel={(option) => dispJudgeLabels[Number(option.value)] ?? option.label}
            />
        </OptionSection>
    );
}
