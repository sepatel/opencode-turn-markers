# Turn markers for OpenCode Desktop

In a long session it's hard to see where one question's answer ends and the next question begins. This plugin marks
each exchange in the OpenCode Desktop timeline:

- **Question bubbles** get a faint tint and a coloured stripe on one edge, at a width you choose.
- **A side line** runs down the left from each question to the end of its answer.
- **Colours alternate** between exchanges, so neighbouring exchanges are easy to tell apart.

Everything is adjustable in **Settings → Turn markers**.

![Scrolling through a session with turn markers: each question has a coloured stripe, and a side line runs from it to the end of its answer, alternating purple and orange](https://raw.githubusercontent.com/sepatel/opencode-turn-markers/main/assets/demo.gif)

![A session with turn markers: an orange line ends one exchange, and a purple line and stripe start the next question](https://raw.githubusercontent.com/sepatel/opencode-turn-markers/main/assets/after.png)

<details>
<summary>The same session without the plugin</summary>

![The same session in plain OpenCode Desktop, where questions and answers run together](https://raw.githubusercontent.com/sepatel/opencode-turn-markers/main/assets/before.png)

</details>

## Install

Needs the Electron-based OpenCode Desktop app, version 2.3 to 2.5. Desktop 2.6 and newer is the Rune rewrite and
can't run this plugin yet — see Compatibility. Check that the `opencode` command is 2.x too with `opencode --version`; the 1.x
command is `opencode plugin <package>`, and it can't install Desktop plugins. If yours is 1.x, install the 2.x command
following the [OpenCode install guide](https://opencode.ai/docs/#cli) (on Windows, `npm install -g @opencode/cli`), or
use the config method below.

```sh
opencode plugin add opencode-turn-markers
```

Then fully quit OpenCode Desktop and reopen it. The plugin shows up under **Settings → Extensions → Plugins**, and its
settings page under **Settings → Turn markers**.

### Without the command

Add the plugin to your global config, `~/.config/opencode/opencode.json` (on Windows,
`%USERPROFILE%\.config\opencode\opencode.json`). Create the file if it doesn't exist:

```json
{
  "$schema": "https://opencode.ai/config.json",
  "plugins": ["opencode-turn-markers"]
}
```

If the file already has a `plugins` list, add the entry to it. Then fully quit and reopen the Desktop app, which
installs the plugin on startup.

## Update

OpenCode checks for new versions but doesn't install them on its own. To get the latest:

```sh
opencode plugin update opencode-turn-markers
```

Then fully quit and reopen the Desktop app. If you installed from GitHub before the plugin was on npm, use
`github:sepatel/opencode-turn-markers` in place of the package name.

## Settings

![The Turn markers settings page](https://raw.githubusercontent.com/sepatel/opencode-turn-markers/main/assets/config.png)

| Setting | Default | What it does |
| --- | --- | --- |
| Apply in | Dark and light mode | Dark mode, light mode, or both |
| Color | `#9d7cd8` | Any CSS colour |
| Alternate colors | On | Use a second colour on every other exchange |
| Second color | `#fab283` | The colour for every other exchange |
| Width | 70% | Question bubble width, from the app default (fit to text) to full width |
| Accent stripe | Right edge | Right edge, left edge, or none |
| Background tint | Subtle | How much of the exchange colour shows in the bubble |
| Question text | App default | Text colour of your sent messages |
| Pending text | App default | Text colour of messages queued while the agent is still working |
| Show side line | On | The line from each question to the end of its answer |
| Strength | Normal | How visible the side line is |
| Use the CLI's colours | Off | Paint the whole app in the OpenCode CLI's dark palette (see below) |
| CLI colour tweaks | CLI defaults | Background, surface, text, heading, bold and code colours to override the CLI palette, shown when the switch above is on |

**Reset to defaults** at the top of the page puts everything back.

**Tip:** Desktop has its own shortcuts for moving between questions, and the colours show which exchange you land
in. On Linux and Windows, **Ctrl+Alt+[** and **Ctrl+Alt+]** go to the previous and next question, and **Ctrl+Alt+G**
searches the questions you've sent. **Settings → Shortcuts** shows them on every platform and lets you change them.

The default colours come from the OpenCode CLI's palette, so they look right with **Use the CLI's colours**. That
switch paints the whole app like the terminal: near-black surfaces, near-white text, purple headings, orange bold, green
inline code and the CLI's code colours. It applies in dark mode; light mode only gets a darker code green that's easier
to read. Six of its colours can be tweaked under **App theme** while the switch is on: background, raised surface,
text, headings and keywords, bold and numbers, and inline code and strings. Leave a field empty to keep the CLI's
colour. The screenshots above use the app's default theme.

The CLI colours are ported from [opencode-cli-theme](https://github.com/Mehdi-afs/opencode-cli-theme) by Mehdi-afs
(MIT licence, reproduced in [LICENSE](https://github.com/sepatel/opencode-turn-markers/blob/main/LICENSE)). If you
have that plugin installed too, the two apply the same colours, so you can remove it once this switch is on.

## Troubleshooting

- **The markers disappear after an OpenCode update.** Fully quit and reopen the app once. If they're still missing, the
  app may have changed the internal names this plugin styles; please
  [open an issue](https://github.com/sepatel/opencode-turn-markers/issues) with your app version.
- **Colours don't alternate.** Open the command palette (**Ctrl+K**, or **Cmd+K** on macOS), run **Diagnose turn
  markers**, and include its output in an issue.
- **To turn it off,** use the switch in **Settings → Extensions → Plugins**, or run
  `opencode plugin remove opencode-turn-markers`.

## Compatibility

Needs the Electron-based Desktop app, version **2.3 to 2.5**. Desktop 2.6 and newer is a native rewrite (Rune) that
doesn't support this kind of plugin, so Turn Markers won't load there. On 2.6+, a custom Desktop theme can tint user
bubbles a single colour — see [this comment on anomalyco/opencode#60169](https://github.com/anomalyco/opencode/issues/60169#issuecomment-7839687109) —
but it can't do alternating colours or side lines. A Rune port is planned once its plugin API grows a styling hook.

Tested with OpenCode Desktop 2.3.0, 2.4.5 and 2.4.6 on Linux. It uses the Desktop's GUI plugin API, which OpenCode marks
as experimental, and styles the timeline's internal markup, which can change between releases.

It doesn't apply to the web interface opened with `opencode pair`, which doesn't load Desktop plugins.

## Development

```sh
git clone https://github.com/sepatel/opencode-turn-markers.git
cd opencode-turn-markers
bun install
bun run dev        # rebuilds dist/ on every change
```

Point OpenCode at your checkout in `~/.config/opencode/opencode.jsonc`, then restart the Desktop app once. After that,
each rebuild reloads the plugin in every window.

```jsonc
{
  "plugins": ["/path/to/opencode-turn-markers"],
}
```

`dist/gui-experimental.cjs` is committed, because installing from GitHub doesn't run a build. Run `bun run bundle` and
commit the result with every change. `bun run typecheck` checks the types.

Keep the package free of runtime dependencies, and don't add `build`, `prepare`, `prepack` or `install` scripts. Any of
those makes npm prepare the Git checkout on install, which `opencode plugin add` can't do.

### Releasing

1. Bump `version` in `package.json`, run `bun run bundle`, and merge.
2. Create a GitHub release with the tag `v<version>`, for example `v0.3.0`.

The release starts the "Publish to npm" workflow. It checks that the tag matches `package.json` and that the committed
bundle matches the source, then publishes to npm through npm trusted publishing, so no npm token is stored anywhere.

## License

[MIT](https://github.com/sepatel/opencode-turn-markers/blob/main/LICENSE)
