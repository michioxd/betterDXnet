import {
    currentGameOptions,
    updateGameOptions,
    type GameOptionName,
    type GameOptionSelectOption,
    type GameOptionValues,
} from "@/api/options";
import { rootStore } from "@/stores/root";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import RestartAltIcon from "@mui/icons-material/RestartAlt";
import SettingsApplicationsIcon from "@mui/icons-material/SettingsApplications";
import {
    Alert,
    Box,
    Button,
    Card,
    CardActionArea,
    CardContent,
    CircularProgress,
    Divider,
    Snackbar,
    Stack,
    Typography,
} from "@mui/material";
import { memo, useCallback, useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { DesignOptions } from "./game/DesignOptions";
import { DisplayOptions } from "./game/DisplayOptions";
import { OptionSection } from "./game/OptionControls";
import { customOptionKind, defaultGameOptionValues, getOptionChoices, type GameOptionChoices } from "./game/options";
import { PlayOptions } from "./game/PlayOptions";
import { ProfileOptions } from "./game/ProfileOptions";
import { SoundOptions } from "./game/SoundOptions";
import { SpeedOptions } from "./game/SpeedOptions";

type OptionKindCardSelectorProps = {
    name: GameOptionName;
    options: GameOptionSelectOption[];
    disabled: boolean;
    value: string;
    onChange: (name: GameOptionName, value: string) => void;
};

type OptionKindPreset = {
    tone: "success" | "warning" | "error" | "secondary";
};

const optionKindPresets: Record<string, OptionKindPreset> = {
    "0": {
        tone: "success",
    },
    "1": {
        tone: "warning",
    },
    "2": {
        tone: "error",
    },
    "3": {
        tone: "secondary",
    },
};

function OptionKindCardSelectorImpl({ name, options, disabled, value, onChange }: OptionKindCardSelectorProps) {
    const { t } = useTranslation("settings");

    return (
        <Box sx={{ gridColumn: "1 / -1" }}>
            <Box
                sx={{
                    display: "grid",
                    gap: 2,
                    gridTemplateColumns: { xs: "1fr", sm: "repeat(2, minmax(0, 1fr))" },
                }}
            >
                {options.map((selectOption) => {
                    const preset = optionKindPresets[selectOption.value] ?? optionKindPresets["3"];
                    const selected = selectOption.value === value;

                    return (
                        <Card
                            key={selectOption.value}
                            variant="outlined"
                            elevation={selected ? 6 : 0}
                            sx={(theme) => ({
                                bgcolor: selected
                                    ? `color-mix(in srgb, ${theme.palette[preset.tone].main} 14%, transparent)`
                                    : `color-mix(in srgb, ${theme.palette[preset.tone].main} 2%, transparent)`,
                                borderColor: selected ? `${preset.tone}.main` : "divider",
                                transition: theme.transitions.create([
                                    "background-color",
                                    "border-color",
                                    "box-shadow",
                                ]),
                            })}
                        >
                            <CardActionArea
                                disabled={disabled}
                                onClick={() => onChange(name, selectOption.value)}
                                sx={{ height: "100%" }}
                            >
                                <CardContent sx={{ height: "100%" }}>
                                    <Stack sx={{ height: "100%" }}>
                                        <Stack
                                            direction="row"
                                            spacing={1}
                                            sx={{ alignItems: "center", justifyContent: "space-between" }}
                                        >
                                            <Typography variant="h6" sx={{ fontWeight: 800 }}>
                                                {t(`game.presets.${selectOption.value}.title`)}
                                            </Typography>
                                        </Stack>
                                        <Typography variant="body2" color="textSecondary">
                                            {t(`game.presets.${selectOption.value}.recommendation`)}
                                        </Typography>
                                        <Box sx={{ flexGrow: 1 }} />
                                    </Stack>
                                </CardContent>
                            </CardActionArea>
                        </Card>
                    );
                })}
            </Box>
        </Box>
    );
}

const OptionKindCardSelector = memo(OptionKindCardSelectorImpl);

function valuesKey(values: GameOptionValues) {
    return JSON.stringify(Object.entries(values).sort(([left], [right]) => left.localeCompare(right)));
}

function PageSettingsGame() {
    const { t } = useTranslation("settings");
    const { app } = rootStore;
    const [values, setValues] = useState<GameOptionValues>(defaultGameOptionValues);
    const [initialValues, setInitialValues] = useState<GameOptionValues>(defaultGameOptionValues);
    const [choices, setChoices] = useState<GameOptionChoices>({});
    const [token, setToken] = useState("");
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState<Error | null>(null);
    const [successMessage, setSuccessMessage] = useState<string | null>(null);

    useEffect(() => {
        app.setGlobalLoading(loading || saving);
    }, [app, loading, saving]);

    useEffect(() => {
        let disposed = false;

        const loadGameOptions = async () => {
            setLoading(true);
            setError(null);

            try {
                const currentOptions = await currentGameOptions();

                if (disposed) return;

                const loadedValues = { ...defaultGameOptionValues, ...currentOptions.values };
                const loadedChoices = currentOptions.sections.reduce<GameOptionChoices>((currentChoices, section) => {
                    section.options.forEach((option) => {
                        currentChoices[option.name] = option.options;
                    });

                    return currentChoices;
                }, {});

                setValues(loadedValues);
                setInitialValues(loadedValues);
                setChoices(loadedChoices);
                setToken(currentOptions.token);
            } catch (error) {
                if (disposed) return;

                setError(error as Error);
            } finally {
                if (disposed) return;

                setLoading(false);
            }
        };

        void loadGameOptions();

        return () => {
            disposed = true;
        };
    }, []);

    const isChanged = useMemo(() => valuesKey(values) !== valuesKey(initialValues), [values, initialValues]);

    const handleChange = useCallback((name: keyof GameOptionValues, value: string) => {
        setValues((currentValues) => ({
            ...currentValues,
            [name]: value,
        }));
    }, []);

    const handleApplyProfile = useCallback((profile: GameOptionValues) => {
        setValues((currentValues) => ({ ...currentValues, ...profile }));
        setSuccessMessage(null);
    }, []);

    const handleReset = useCallback(() => {
        setValues(initialValues);
        setSuccessMessage(null);
    }, [initialValues]);

    const handleSave = useCallback(async () => {
        setSaving(true);
        setError(null);
        setSuccessMessage(null);

        try {
            if (!token) {
                throw new Error(t("game.tokenNotFound"));
            }

            await updateGameOptions(values, token);
            setInitialValues(values);
            setSuccessMessage(t("game.updated"));
        } catch (error) {
            setError(error as Error);
        } finally {
            setSaving(false);
        }
    }, [t, token, values]);

    const optionKind = values.optionKind ?? customOptionKind;
    const sectionFields = { values, choices, disabled: saving, onChange: handleChange };

    return (
        <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
            <Box>
                <Typography variant="h5">{t("game.title")}</Typography>
                <Typography color="textSecondary">{t("game.description")}</Typography>
            </Box>

            {error && <Alert severity="error">{error.message}</Alert>}
            {successMessage && <Alert severity="success">{successMessage}</Alert>}

            <Card variant="outlined">
                <CardContent>
                    <Stack spacing={2}>
                        <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
                            <SettingsApplicationsIcon color="primary" />
                            <Typography variant="h6">{t("game.cardTitle")}</Typography>
                            {(loading || saving) && <CircularProgress size={18} />}
                        </Stack>

                        <Divider />

                        {loading ? (
                            <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
                                <CircularProgress size={20} />
                                <Typography color="textSecondary">{t("game.loading")}</Typography>
                            </Stack>
                        ) : (
                            <Stack spacing={1.5}>
                                <OptionSection title={t("game.sections.options_kind")}>
                                    <OptionKindCardSelector
                                        name="optionKind"
                                        options={getOptionChoices(choices, "optionKind")}
                                        disabled={saving}
                                        value={optionKind}
                                        onChange={handleChange}
                                    />
                                </OptionSection>

                                {optionKind === customOptionKind && (
                                    <>
                                        <ProfileOptions
                                            values={values}
                                            choices={choices}
                                            disabled={saving}
                                            onApply={handleApplyProfile}
                                        />
                                        <SpeedOptions {...sectionFields} />
                                        <PlayOptions {...sectionFields} />
                                        <DisplayOptions {...sectionFields} />
                                        <DesignOptions {...sectionFields} />
                                        <SoundOptions {...sectionFields} />
                                    </>
                                )}
                            </Stack>
                        )}

                        <Stack direction={{ xs: "column", sm: "row" }} spacing={1} sx={{ justifyContent: "flex-end" }}>
                            <Button
                                variant="outlined"
                                startIcon={<RestartAltIcon />}
                                disabled={loading || saving || !isChanged}
                                onClick={handleReset}
                            >
                                {t("common.reset")}
                            </Button>
                            <Button
                                variant="contained"
                                startIcon={<CheckCircleIcon />}
                                loading={saving}
                                disabled={loading || saving || !isChanged}
                                onClick={() => void handleSave()}
                            >
                                {t("common.saveSettings")}
                            </Button>
                        </Stack>

                        <Snackbar
                            open={isChanged && !loading}
                            anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
                            message={t("game.unsaved")}
                            action={
                                <Stack direction="row" spacing={1}>
                                    <Button
                                        startIcon={<RestartAltIcon />}
                                        color="inherit"
                                        size="small"
                                        disabled={saving}
                                        onClick={handleReset}
                                    >
                                        {t("common.reset")}
                                    </Button>
                                    <Button
                                        color="primary"
                                        size="small"
                                        variant="contained"
                                        startIcon={<CheckCircleIcon />}
                                        loading={saving}
                                        disabled={saving}
                                        onClick={() => void handleSave()}
                                    >
                                        {t("common.save")}
                                    </Button>
                                </Stack>
                            }
                        />
                    </Stack>
                </CardContent>
            </Card>
        </Box>
    );
}

export default PageSettingsGame;
