import { OptionSection, OptionSelect, OptionSlider, useOptionFields } from "./OptionControls";
import type { OptionSectionFields } from "./options";

export function SoundOptions(props: OptionSectionFields) {
    const { t, field } = useOptionFields(props);
    return (
        <OptionSection title={t("game.sections.sound")}>
            <OptionSlider {...field("ansVolume")} />
            <OptionSelect {...field("tapSe")} />
            <OptionSelect {...field("criticalSe")} />
            <OptionSlider {...field("tapHoldVolume")} />
            <OptionSelect {...field("breakSe")} />
            <OptionSlider {...field("breakVolume")} />
            <OptionSelect {...field("exSe")} />
            <OptionSlider {...field("exVolume")} />
            <OptionSelect {...field("slideSe")} />
            <OptionSlider {...field("slideVolume")} />
            <OptionSlider {...field("breakSlideVolume")} />
            <OptionSlider {...field("touchVolume")} />
            <OptionSlider {...field("touchHoldVolume")} />
            <OptionSlider {...field("damageSeVolume")} />
        </OptionSection>
    );
}
