import { OptionImage, OptionSection, useOptionFields } from "./OptionControls";
import type { OptionSectionFields } from "./options";

export function DesignOptions(props: OptionSectionFields) {
    const { t, field } = useOptionFields(props);
    return (
        <OptionSection title={t("game.sections.design")}>
            <OptionImage {...field("tapDesign")} asset="D_18" />
            <OptionImage {...field("holdDesign")} asset="D_19" />
            <OptionImage {...field("slideDesign")} asset="D_20" />
            <OptionImage {...field("starType")} asset="D_21" />
            <OptionImage {...field("outlineDesign")} asset="D_22" fullWidth />
        </OptionSection>
    );
}
