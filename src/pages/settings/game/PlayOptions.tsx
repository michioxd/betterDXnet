import { Box } from "@mui/material";
import { OptionImage, OptionSection, OptionSlider, useOptionFields } from "./OptionControls";
import type { OptionSectionFields } from "./options";

export function PlayOptions(props: OptionSectionFields) {
    const { t, field } = useOptionFields(props);
    return (
        <OptionSection title={t("game.sections.game")}>
            <OptionSlider {...field("adjustTiming")} />
            <OptionSlider {...field("judgeTiming")} />
            <Box sx={{ gridColumn: "1 / -1" }}>
                <OptionSlider {...field("brightness")} />
            </Box>
            <OptionImage {...field("trackSkip")} asset="B_05" />
            <OptionImage {...field("mirrorMode")} asset="B_06" />
            <OptionImage {...field("starRotate")} asset="B_08" />
            <OptionImage {...field("touchEffect")} asset="B_10" />
        </OptionSection>
    );
}
