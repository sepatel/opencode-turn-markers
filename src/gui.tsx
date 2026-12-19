import { createEffect } from "solid-js"
import { Command, Plugin, SettingsPage, Style } from "@opencode/plugin/gui"
import { cliThemeCss, cliThemeOverrides } from "./cli-theme"
import { buildCss } from "./css"
import { definition } from "./definition"
import { SettingsView } from "./page"
import { normalize, palette } from "./settings"
import { createTagger } from "./tagger"

export default Plugin.define({
  ...definition,
  setup(ctx) {
    const settings = () => normalize(ctx.stores.settings.value)

    ctx.add(Style, () => {
      const current = settings()
      if (!current.cliTheme) return buildCss(current)
      return [cliThemeCss, cliThemeOverrides(current), buildCss(current)].filter(Boolean).join("\n")
    })

    const tagger = createTagger({
      sessions: () => {
        const open = ctx.sessions.list()
        const current = ctx.sessions.current()
        return current && !open.some((ref) => ref.key === current.key) ? [...open, current] : open
      },
      colors: () => palette(settings()).length,
    })
    createEffect(() => {
      palette(settings())
      tagger.schedule()
    })
    // Rows can render before their starter reaches the message list, and the list can sync after the DOM settles,
    // when no mutation fires. Re-tag whenever any open session's list changes.
    createEffect(() => {
      for (const ref of ctx.sessions.list()) {
        try {
          const list = ref.server.data.session.message.list(ref.id)
          void list.length
          void list[list.length - 1]?.id
        } catch {
          // Not synced yet; the DOM observer still tags rows as they appear.
        }
      }
      tagger.schedule()
    })

    ctx.add(SettingsPage, {
      id: ctx.id,
      icon: "sliders",
      get title() {
        return ctx.t("title")
      },
      get entries() {
        return [
          "mode",
          "primary",
          "alternate",
          "secondary",
          "width",
          "stripe",
          "tint",
          "textColor",
          "pendingTextColor",
          "rail",
          "railStrength",
          "cliTheme",
          "cliBackground",
          "cliSurface",
          "cliText",
          "cliHeading",
          "cliBold",
          "cliCode",
        ].map((id) => ({ id, title: ctx.t(`${id}.title`), description: ctx.t(`${id}.description`) }))
      },
      render: () => <SettingsView />,
    })

    ctx.add(Command, () => ({
      id: "diag",
      title: ctx.t("diag.title"),
      run: () => {
        const stats = tagger.stats()
        const current = settings()
        ctx.toast.show({
          title: ctx.t("diag.toast"),
          description: [
            `plugin: ${ctx.id}`,
            `app version: ${ctx.app.version}`,
            `scheme: ${document.documentElement.getAttribute("data-color-scheme")} (applies in: ${current.mode})`,
            `colors: ${palette(current).join(", ")}`,
            `cli theme: ${current.cliTheme ? "on" : "off"}`,
            `timeline rows: ${stats.rows}, tagged: ${stats.tagged}, sessions read: ${stats.sessions}`,
          ].join("\n"),
          duration: 30000,
        })
      },
    }))

    return () => tagger.dispose()
  },
})
