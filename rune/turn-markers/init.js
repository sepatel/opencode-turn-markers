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

module.exports = plugin.defineWindow((ctx) => {
    const Timeline = ctx.GetService("Timeline");
    const Layout = ctx.GetService("Layout");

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
});
