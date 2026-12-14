import { OptionSection, OptionSlider, useOptionFields } from "./OptionControls";
import type { OptionSectionFields } from "./options";

export function SpeedOptions(props: OptionSectionFields) {
    const { t, field } = useOptionFields(props);
    return (
        <OptionSection title={t("game.sections.speed")}>
            <OptionSlider {...field("noteSpeed")} />
            <OptionSlider {...field("touchSpeed")} />
            <OptionSlider {...field("slideSpeed")} />
        </OptionSection>
    );
}
