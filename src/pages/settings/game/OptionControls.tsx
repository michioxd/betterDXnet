import type { GameOptionSelectOption } from "@/api/options";
import { Box, FormControl, InputLabel, MenuItem, Select, Slider, Stack, Typography } from "@mui/material";
import { memo, type ComponentProps, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import ImageOptionPicker from "@/components/ImageOptionPicker";
import { getOptionChoices, version1Defaults, type CustomOptionName, type OptionSectionFields } from "./options";

export function OptionSection({ title, children }: { title: string; children: ReactNode }) {
    return (
        <Box sx={{ border: 1, borderColor: "divider", borderRadius: 1.5, overflow: "hidden" }}>
            <Box sx={{ bgcolor: "action.hover", px: 2, py: 1.25 }}>
                <Typography variant="subtitle1">{title}</Typography>
            </Box>
            <Box
                sx={{
                    display: "grid",
                    gap: 2,
                    gridTemplateColumns: { xs: "minmax(0, 1fr)", md: "repeat(2, minmax(0, 1fr))" },
                    p: 2,
                }}
            >
                {children}
            </Box>
        </Box>
    );
}

export function useOptionFields({ values, choices, disabled, onChange }: OptionSectionFields) {
    const { t } = useTranslation("settings");

    function field(name: CustomOptionName): OptionField {
        return {
            name,
            label: t(`game.options.${name}.label`),
            description: t(`game.options.${name}.description`),
            options: getOptionChoices(choices, name),
            disabled,
            value: values[name] ?? version1Defaults[name],
            onChange,
        };
    }

    return { t, field };
}

type OptionField = {
    name: CustomOptionName;
    label: string;
    description: string;
    options: GameOptionSelectOption[];
    disabled: boolean;
    value: string;
    onChange: OptionSectionFields["onChange"];
};

function OptionDescription({ children }: { children: string }) {
    return (
        children && (
            <Typography variant="body2" color="textSecondary" sx={{ mt: 0.5, fontSize: "0.75rem" }}>
                {children}
            </Typography>
        )
    );
}

export const OptionSelect = memo(function OptionSelect({
    name,
    label,
    description,
    options,
    disabled,
    value,
    onChange,
}: OptionField) {
    return (
        <Box>
            <FormControl fullWidth disabled={disabled}>
                <InputLabel id={`${name}-label`}>{label}</InputLabel>
                <Select
                    labelId={`${name}-label`}
                    label={label}
                    value={value}
                    onChange={(event) => onChange(name, event.target.value)}
                >
                    {options.map((option) => (
                        <MenuItem key={option.value} value={option.value}>
                            {option.label}
                        </MenuItem>
                    ))}
                </Select>
            </FormControl>
            <OptionDescription>{description}</OptionDescription>
        </Box>
    );
});

export const OptionSlider = memo(function OptionSlider({
    name,
    label,
    description,
    options,
    disabled,
    value,
    onChange,
}: OptionField) {
    const sliderValue = Number(value);
    const min = Number(options[0]?.value ?? 0);
    const max = Number(options[options.length - 1]?.value ?? 0);
    const currentOption = options.find((option) => option.value === value);

    return (
        <Box>
            <Stack direction="row" spacing={1} sx={{ alignItems: "baseline", justifyContent: "space-between" }}>
                <Typography variant="subtitle2">{label}</Typography>
                <Typography variant="body2" color="textSecondary" sx={{ fontSize: "0.75rem" }}>
                    {currentOption?.label ?? value}
                </Typography>
            </Stack>
            <Slider
                aria-label={label}
                disabled={disabled}
                value={Number.isFinite(sliderValue) ? sliderValue : min}
                min={min}
                max={max}
                step={1}
                marks
                valueLabelDisplay="auto"
                valueLabelFormat={(sliderValue) =>
                    options.find((option) => option.value === String(sliderValue))?.label ?? sliderValue
                }
                onChange={(_, sliderValue) => onChange(name, String(sliderValue))}
            />
            <OptionDescription>{description}</OptionDescription>
        </Box>
    );
});

type ImageProps = Pick<ComponentProps<typeof ImageOptionPicker>, "getImageSrc" | "getOptionLabel">;
type OptionImageProps = OptionField & { fullWidth?: boolean } & (ImageProps | { asset: string });

export function OptionImage({ fullWidth, ...props }: OptionImageProps) {
    const imageProps = (() => {
        if (!("asset" in props)) return props;
        const { asset, ...field } = props;
        const directory = asset.toLowerCase().replace("_", "");
        return {
            ...field,
            getImageSrc: (_: unknown, index: number) =>
                `https://michioxd.ch/betterDXnet-resources/images/options/${directory}/UI_OPT_${asset}_${String(index + 1).padStart(2, "0")}.png`,
        };
    })();

    return (
        <ImageOptionPicker
            {...imageProps}
            imageAspectRatio="312 / 116"
            sx={fullWidth ? undefined : { gridColumn: "auto" }}
        />
    );
}
