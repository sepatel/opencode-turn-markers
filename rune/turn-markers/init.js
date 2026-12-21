const plugin = require("@opencode/plugin");
const ui = require("@opencode/ui");

// Spike for the Rune port: the timeline itself cannot be styled per turn, so the
// colours live in this panel instead. Built-in navigation (Previous/Next message)
// still does the jumping in the timeline.
const PURPLE = ui.hex("#9d7cd8");
const ORANGE = ui.hex("#fab283");
const ACTIVE_FILL = ui.hex("#1e1e1e");
const HOVER_FILL = ui.hex("#181818");

function when(timestamp) {
    if (!timestamp) return "";
    return new Date(timestamp).toLocaleString(undefined, {
        month: "short",
        day: "numeric",
        hour: "numeric",
        minute: "2-digit",
    });
}

// The OpenCode CLI palette, ported from src/cli-theme.ts (Mehdi-afs opencode-cli-theme, MIT).
// Keys are v2 theme tokens; the host strips any "--v2-" prefix, so plain names work.
const CLI_DARK = {
        "text-text-base": "#eeeeee",
        "text-text-muted": "#808080",
        "text-text-faint": "#6f6f6f",
        "text-text-weak": "#707070",
        "text-text-accent": "#fab283",
        "text-text-accent-hover": "#ffd8c6",
        "background-bg-deep": "#030303",
        "background-bg-base": "#0a0a0a",
        "background-bg-layer-01": "#141414",
        "background-bg-layer-02": "#1e1e1e",
        "background-bg-layer-03": "#1e1e1e",
        "background-bg-layer-04": "#282828",
        "background-bg-contrast": "#111111",
        "background-bg-accent": "#3d1d06",
        "border-border-base": "#484848",
        "border-border-muted": "#232323",
        "border-border-focus": "#fab283",
        "icon-icon-base": "#8a8a8a",
        "icon-icon-muted": "#3a3a3a",
        "state-fg-success": "#7fd88f",
        "state-fg-danger": "#e06c75",
        "state-fg-warning": "#f5a742",
        "state-fg-info": "#56b6c2",
        "purple-100": "#b38ff4",
        "purple-200": "#9d7cd8",
        "purple-300": "#8869bd",
        "purple-400": "#7357a2",
        "purple-500": "#5f4688",
        "purple-600": "#4b356f",
        "purple-700": "#392557",
        "purple-800": "#271640",
        "purple-900": "#17072b",
        "purple-1000": "#10041b",
        "purple-1100": "#0a0112",
        "purple-1200": "#040008",
        "orange-100": "#fddac5",
        "orange-200": "#fab283",
        "orange-300": "#d8976c",
        "orange-400": "#b67c56",
        "orange-500": "#966341",
        "orange-600": "#774a2c",
        "orange-700": "#593319",
        "orange-800": "#3d1d06",
        "orange-900": "#1f0b01",
        "orange-1000": "#140400",
        "orange-1100": "#0b0200",
        "orange-1200": "#050000",
        "blue-100": "#82b4fb",
        "blue-200": "#5c9cf5",
        "blue-300": "#4c86d6",
        "blue-400": "#3c70b8",
        "blue-500": "#2c5b9b",
        "blue-600": "#1d477f",
        "blue-700": "#0f3364",
        "blue-800": "#02214a",
        "blue-900": "#01112b",
        "blue-1000": "#010a1f",
        "blue-1100": "#000614",
        "blue-1200": "#00030a",
        "green-100": "#96f7a7",
        "green-200": "#7fd88f",
        "green-300": "#68b977",
        "green-400": "#539c61",
        "green-500": "#3d7f4b",
        "green-600": "#296336",
        "green-700": "#144922",
        "green-800": "#00300f",
        "green-900": "#011705",
        "green-1000": "#010d03",
        "green-1100": "#000701",
        "green-1200": "#000300",
        "red-100": "#fd7e87",
        "red-200": "#e06c75",
        "red-300": "#c35a63",
        "red-400": "#a74952",
        "red-500": "#8c3941",
        "red-600": "#722931",
        "red-700": "#591921",
        "red-800": "#410a13",
        "red-900": "#280207",
        "red-1000": "#190103",
        "red-1100": "#0e0002",
        "red-1200": "#060001",
        "cyan-100": "#68d0dd",
        "cyan-200": "#56b6c2",
        "cyan-300": "#449da7",
        "cyan-400": "#33848e",
        "cyan-500": "#226c75",
        "cyan-600": "#0f555d",
        "cyan-700": "#093e44",
        "cyan-800": "#02292e",
        "cyan-900": "#001518",
        "cyan-1000": "#000b0c",
        "cyan-1100": "#000506",
        "cyan-1200": "#000302",
        "yellow-100": "#fbca8c",
        "yellow-200": "#f5a742",
        "yellow-300": "#d88b35",
        "yellow-400": "#b4742a",
        "yellow-500": "#8f5c21",
        "yellow-600": "#6d4717",
        "yellow-700": "#4c320f",
        "yellow-800": "#301f08",
        "yellow-900": "#180f03",
        "yellow-1000": "#0d0702",
        "yellow-1100": "#060301",
        "yellow-1200": "#030100",
        "syntax-comment": "#808080",
        "syntax-keyword": "#9d7cd8",
        "syntax-info": "#5c9cf5",
        "syntax-variable": "#e06c75",
        "syntax-string": "#7fd88f",
        "syntax-constant": "#f5a742",
        "syntax-primitive": "#93e9f6",
        "syntax-type": "#e5c07b",
        "syntax-property": "#fab283",
        "syntax-operator": "#56b6c2",
        "syntax-punctuation": "#eeeeee",
        "syntax-regexp": "#93e9f6",
        "text-text-code-accent": "#7fd88f",
        "markdown-heading": "#9d7cd8",
        "markdown-strong": "#f5a742",
        "markdown-emph": "#e5c07b",
        "markdown-code": "#7fd88f",
};
const CLI_LIGHT = {
    "syntax-string": "#165e2e",
    "text-text-code-accent": "#165e2e",
    "markdown-code": "#165e2e",
};
const CLI_THEME_ID = "turn-markers:cli";

module.exports = plugin.defineWindow((ctx) => {
    const Timeline = ctx.GetService("Timeline");
    const Layout = ctx.GetService("Layout");
    const Theme = ctx.GetService("Theme");
    const Store = ctx.GetService("Store");
    const Dialog = ctx.GetService("Dialog");
    const Commands = ctx.GetService("Commands");
    const Toast = ctx.GetService("Toast");

    ctx.AddTheme({
        id: "cli",
        name: "OpenCode CLI (Turn Markers)",
        light: { v2Overrides: CLI_LIGHT },
        dark: { v2Overrides: CLI_DARK },
    });

    // The API has no way for a plugin to select a theme, so default-on means: offer it once,
    // on first load, instead of leaving it buried in Appearance with the toggle off (the old
    // Electron confusion). Declining, or already using it, never prompts again.
    const offered = Store.Value("cliThemeOffered", false);
    if (!offered.Get()) {
        offered.Set(true);
        if (Theme.Current().id !== CLI_THEME_ID && typeof Dialog.ConfirmAsync === "function") {
            (async () => {
                const apply = await Dialog.ConfirmAsync({
                    title: "Use the OpenCode CLI colours?",
                    body: 'Turn Markers ships the CLI\'s dark palette as a theme. Open Settings and pick "OpenCode CLI (Turn Markers)" under Appearance to apply it.',
                    confirmLabel: "Open Settings",
                    cancelLabel: "Not now",
                });
                if (apply) Commands.Run("settings");
            })();
        }
    }

    const changed = ctx.CreateSignal();
    Timeline.Changed.Connect(() => changed.Fire());
    Timeline.ActiveMessageChanged.Connect(() => changed.Fire());

    ctx.AddPanel({
        id: "turns",
        title: "Turns",
        description: "Every question in this session, coloured per exchange. Click one to jump to it.",
        render: (view, props) =>
            view.Memo("turns", `${props.sessionId}:${changed.Version()}`, () => {
                const turns = Timeline.Turns(props.sessionId).filter((turn) => turn.role === "user");
                const activeId = Timeline.ActiveMessage();

                const rows = [
                    ui.text(`Turns`, { size: 14, weight: "semibold" }),
                    ui.text(
                        turns.length === 1 ? "1 question — click one to jump to it" : `${turns.length} questions — click one to jump to it`,
                        { size: 12, color: "text-weak" },
                    ),
                ];

                turns.forEach((turn, index) => {
                    const isActive = turn.messageId === activeId;
                    rows.push(
                        ui.row(
                            {
                                key: turn.id,
                                gap: 10,
                                px: 10,
                                py: 9,
                                radius: 8,
                                fill: isActive ? ACTIVE_FILL : undefined,
                                hover: HOVER_FILL,
                                onPress: view.Handler(() => {
                                    Timeline.ScrollToMessage(props.sessionId, turn.messageId, { highlight: true });
                                }),
                            },
                            [
                                ui.box({ w: 4, fill: index % 2 === 0 ? PURPLE : ORANGE, radius: 2 }),
                                ui.col({ grow: 1, gap: 3 }, [
                                    ui.text(turn.text || "(empty message)", {
                                        size: 13,
                                        maxLines: 2,
                                        color: isActive ? ui.hex("#ffffff") : undefined,
                                    }),
                                    ui.text(when(turn.timestamp), { size: 11, color: "text-weak" }),
                                ]),
                                ui.text(String(index + 1), { size: 11, color: "text-faint", tabular: true }),
                            ],
                        ),
                    );
                });

                if (turns.length === 0) {
                    rows.push(ui.text("No questions yet.", { size: 13, color: "text-weak" }));
                }

                return ui.col({ scrollY: true, w: "full", pad: 12, gap: 2 }, rows);
            }),
    });

    ctx.AddCommand({
        id: "toggle-turns",
        title: "Turn Markers: Toggle turns panel",
        bind: "mod+shift+m",
        run: () => {
            Layout.TogglePanel("turns");
        },
    });

    ctx.AddCommand({
        id: "apply-cli-theme",
        title: "Turn Markers: Choose the CLI theme in Appearance",
        run: () => Commands.Run("settings"),
    });

    // Temporary diagnostic (remove once the theme is confirmed working).
    ctx.AddCommand({
        id: "diagnose-theme",
        title: "Turn Markers: Diagnose theme colours",
        run: () => {
            const t = Theme.Current();
            Toast.Info(
                "Theme diagnosis",
                `${JSON.stringify(t)} bg-base=${Theme.Resolve("bg-base")} text=${Theme.Resolve("text")} accent=${Theme.Resolve("accent")} heading=${Theme.Resolve("markdown-heading")}`,
            );
        },
    });
});
