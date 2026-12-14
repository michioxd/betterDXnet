import type { GameOptionValues } from "@/api/options";
import CloseIcon from "@mui/icons-material/Close";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import DeleteOutlinedIcon from "@mui/icons-material/DeleteOutlined";
import FileDownloadOutlinedIcon from "@mui/icons-material/FileDownloadOutlined";
import FolderOpenIcon from "@mui/icons-material/FolderOpen";
import SaveOutlinedIcon from "@mui/icons-material/SaveOutlined";
import {
    Alert,
    Box,
    Button,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    MenuItem,
    Snackbar,
    Stack,
    TextField,
    Typography,
} from "@mui/material";
import { useId, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { OptionSection } from "./OptionControls";
import type { GameOptionChoices } from "./options";
import { decodeShareCode, encodeShareCode } from "./shareCode";

type Profile = { name: string; code: string };
type ProfileOptionsProps = {
    values: GameOptionValues;
    choices: GameOptionChoices;
    disabled: boolean;
    onApply: (values: GameOptionValues) => void;
};
type ProfileNotice = {
    severity: "success" | "error";
    key:
        | "copied"
        | "copyFailed"
        | "imported"
        | "applied"
        | "invalidCode"
        | "incompatibleCode"
        | "saved"
        | "removed"
        | "storageFailed";
};
type ProfileDialog = {
    kind: "save" | "import";
    open: boolean;
    name: string;
    code: string;
    error?: "storageFailed";
};

const storageKey = "bdn.gameProfiles";
const maxNameLength = 60;

function isProfile(value: unknown): value is Profile {
    return (
        typeof value === "object" &&
        value !== null &&
        "name" in value &&
        typeof value.name === "string" &&
        value.name.trim().length > 0 &&
        "code" in value &&
        typeof value.code === "string"
    );
}

function readProfiles(): Profile[] | null {
    try {
        const stored = localStorage.getItem(storageKey);
        if (!stored) return [];

        const parsed: unknown = JSON.parse(stored);
        return Array.isArray(parsed) && parsed.every(isProfile) ? parsed : null;
    } catch {
        return null;
    }
}

export function ProfileOptions({ values, choices, disabled, onApply }: ProfileOptionsProps) {
    const { t } = useTranslation("settings");
    const id = useId();
    const [profiles, setProfiles] = useState(readProfiles);
    const [selectedName, setSelectedName] = useState("");
    const [dialog, setDialog] = useState<ProfileDialog>({ kind: "save", open: false, name: "", code: "" });
    const [notice, setNotice] = useState<(ProfileNotice & { id: number }) | null>(null);
    const shareCode = useMemo(() => encodeShareCode(values), [values]);
    const selectedProfile = profiles?.find(({ name }) => name === selectedName);
    const isImport = dialog.kind === "import";
    const profileName = dialog.name.trim();
    const normalizedName = profileName.toLowerCase();
    const nameTaken = dialog.open && !!profiles?.some(({ name }) => name.trim().toLowerCase() === normalizedName);
    const importCode = dialog.code.trim();
    const importResult = useMemo(
        () => (dialog.open && isImport && importCode ? decodeShareCode(importCode, choices) : null),
        [dialog.open, isImport, importCode, choices],
    );
    const importedValues = importResult && "values" in importResult ? importResult.values : null;
    const codeError = importResult && "error" in importResult ? importResult.error : undefined;
    const canSubmit =
        dialog.open && !disabled && !!profiles && !!profileName && !nameTaken && (!isImport || !!importedValues);

    function showNotice(next: ProfileNotice) {
        setNotice((current) => ({ ...next, id: (current?.id ?? 0) + 1 }));
    }

    function closeNotice() {
        setNotice(null);
    }

    function openDialog(kind: ProfileDialog["kind"]) {
        setDialog({ kind, open: true, name: "", code: "" });
    }

    function closeDialog() {
        setDialog({ ...dialog, open: false });
    }

    function writeProfiles(next: Profile[]) {
        try {
            localStorage.setItem(storageKey, JSON.stringify(next));
        } catch {
            return false;
        }

        setProfiles(next);
        return true;
    }

    async function copyCode() {
        try {
            await navigator.clipboard.writeText(shareCode);
            showNotice({ severity: "success", key: "copied" });
        } catch {
            showNotice({ severity: "error", key: "copyFailed" });
        }
    }

    function submitDialog() {
        if (!canSubmit || !profiles) return;

        const code = isImport ? importCode : shareCode;
        if (!writeProfiles([...profiles, { name: profileName, code }])) {
            setDialog({ ...dialog, error: "storageFailed" });
            return;
        }

        setSelectedName(profileName);
        if (importedValues) onApply(importedValues);
        showNotice({ severity: "success", key: isImport ? "imported" : "saved" });
        closeDialog();
    }

    function loadProfile(profile: Profile) {
        const result = decodeShareCode(profile.code, choices);
        if ("error" in result) {
            showNotice({ severity: "error", key: result.error });
            return;
        }

        onApply(result.values);
        showNotice({ severity: "success", key: "applied" });
    }

    function removeProfile(name: string) {
        if (profiles && writeProfiles(profiles.filter((profile) => profile.name !== name))) {
            setSelectedName("");
            showNotice({ severity: "success", key: "removed" });
        } else {
            showNotice({ severity: "error", key: "storageFailed" });
        }
    }

    return (
        <OptionSection title={t("game.sections.presets")}>
            <Typography variant="body2" color="textSecondary" sx={{ gridColumn: "1 / -1" }}>
                {t("game.profiles.description")}
            </Typography>
            <Stack spacing={1} sx={{ minWidth: 0 }}>
                <TextField
                    id={`${id}-export`}
                    label={t("game.profiles.shareCode")}
                    size="small"
                    value={shareCode}
                    slotProps={{ htmlInput: { readOnly: true } }}
                    onFocus={(event) => event.target.select()}
                />
                <Stack direction="row" spacing={1}>
                    <Button
                        fullWidth
                        variant="outlined"
                        startIcon={<ContentCopyIcon />}
                        onClick={() => void copyCode()}
                    >
                        {t("game.profiles.copy")}
                    </Button>
                    <Button
                        fullWidth
                        variant="outlined"
                        startIcon={<FileDownloadOutlinedIcon />}
                        disabled={disabled || !profiles}
                        onClick={() => openDialog("import")}
                    >
                        {t("game.profiles.import")}
                    </Button>
                </Stack>
                <Button
                    variant="outlined"
                    startIcon={<SaveOutlinedIcon />}
                    disabled={disabled || !profiles}
                    onClick={() => openDialog("save")}
                >
                    {t("game.profiles.save")}
                </Button>
            </Stack>
            <Stack spacing={1} sx={{ minWidth: 0 }}>
                <TextField
                    id={`${id}-saved`}
                    select
                    label={t("game.profiles.savedProfiles")}
                    size="small"
                    disabled={disabled || !profiles?.length}
                    helperText={profiles?.length === 0 ? t("game.profiles.empty") : undefined}
                    value={selectedName}
                    onChange={(event) => setSelectedName(event.target.value)}
                >
                    <MenuItem value="">{t("game.profiles.choose")}</MenuItem>
                    {profiles?.map(({ name }) => (
                        <MenuItem key={name} value={name}>
                            {name}
                        </MenuItem>
                    ))}
                </TextField>
                <Stack direction="row" spacing={1}>
                    <Button
                        fullWidth
                        variant="outlined"
                        startIcon={<FolderOpenIcon />}
                        disabled={disabled || !selectedProfile}
                        onClick={() => selectedProfile && loadProfile(selectedProfile)}
                    >
                        {t("game.profiles.load")}
                    </Button>
                    <Button
                        color="error"
                        startIcon={<DeleteOutlinedIcon />}
                        disabled={disabled || !selectedProfile}
                        onClick={() => selectedProfile && removeProfile(selectedProfile.name)}
                    >
                        {t("game.profiles.remove")}
                    </Button>
                </Stack>
            </Stack>
            {!profiles && (
                <Alert severity="error" sx={{ gridColumn: "1 / -1" }}>
                    {t("game.profiles.storageFailed")}
                </Alert>
            )}
            {notice && (
                <Snackbar
                    key={notice.id}
                    open
                    autoHideDuration={5000}
                    anchorOrigin={{ vertical: "top", horizontal: "center" }}
                    onClose={(_, reason) => {
                        if (reason !== "clickaway") closeNotice();
                    }}
                >
                    <Alert
                        severity={notice.severity}
                        variant="filled"
                        onClose={closeNotice}
                        closeText={t("common.close")}
                    >
                        {t(`game.profiles.${notice.key}`)}
                    </Alert>
                </Snackbar>
            )}
            <Dialog
                open={dialog.open}
                onClose={closeDialog}
                container={() => document.getElementById("betterDXnet-app")}
                fullWidth
                maxWidth="sm"
                aria-labelledby={`${id}-dialog`}
            >
                <DialogTitle id={`${id}-dialog`}>
                    {t(isImport ? "game.profiles.import" : "game.profiles.save")}
                </DialogTitle>
                <Box
                    component="form"
                    onSubmit={(event) => {
                        event.preventDefault();
                        submitDialog();
                    }}
                >
                    <DialogContent>
                        <Stack spacing={2}>
                            {isImport && (
                                <TextField
                                    id={`${id}-import-code`}
                                    label={t("game.profiles.importCode")}
                                    autoFocus
                                    fullWidth
                                    disabled={disabled}
                                    value={dialog.code}
                                    error={!!codeError}
                                    helperText={codeError && t(`game.profiles.${codeError}`)}
                                    onChange={(event) =>
                                        setDialog({ ...dialog, code: event.target.value, error: undefined })
                                    }
                                />
                            )}
                            <TextField
                                id={`${id}-profile-name`}
                                label={t("game.profiles.name")}
                                autoFocus={!isImport}
                                fullWidth
                                disabled={disabled}
                                value={dialog.name}
                                error={nameTaken}
                                helperText={nameTaken && t("game.profiles.nameTaken")}
                                slotProps={{ htmlInput: { maxLength: maxNameLength } }}
                                onChange={(event) =>
                                    setDialog({ ...dialog, name: event.target.value, error: undefined })
                                }
                            />
                            {dialog.error === "storageFailed" && (
                                <Alert severity="error">{t("game.profiles.storageFailed")}</Alert>
                            )}
                        </Stack>
                    </DialogContent>
                    <DialogActions>
                        <Button startIcon={<CloseIcon />} onClick={closeDialog}>
                            {t("common.cancel")}
                        </Button>
                        <Button
                            type="submit"
                            variant="contained"
                            startIcon={isImport ? <FileDownloadOutlinedIcon /> : <SaveOutlinedIcon />}
                            disabled={!canSubmit}
                        >
                            {t(isImport ? "game.profiles.import" : "common.save")}
                        </Button>
                    </DialogActions>
                </Box>
            </Dialog>
        </OptionSection>
    );
}
