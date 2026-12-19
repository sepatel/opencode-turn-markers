import type { SessionRef } from "@opencode/plugin/gui"

// The timeline is virtualized: rows outside the viewport aren't in the DOM, so CSS can't count exchanges.
// Each row carries data-message-id, the message that started its exchange. This numbers those messages from
// each open session's message list and tags rows with data-turn-color, cycling through the palette.

const attribute = "data-turn-color"
const rowSelector = "[data-timeline-row][data-message-id]"
// Message types that start an exchange in the timeline.
const starters = new Set(["user", "shell"])


export interface TagStats {
  rows: number
  tagged: number
  sessions: number
}

// Number the exchanges a message list starts, in list order. The list is in timeline order, so following it
// keeps each turn's parity even when message ids do not sort chronologically (queued, forked or retried prompts).
export function starterNumbers(list: readonly { id: string; type: string }[]): Map<string, number> {
  const ids = list.filter((message) => starters.has(message.type)).map((message) => message.id)
  return new Map(ids.map((id, n) => [id, n]))
}

export function createTagger(input: { sessions: () => readonly SessionRef[]; colors: () => number }) {
  let frame = 0
  let stats: TagStats = { rows: 0, tagged: 0, sessions: 0 }

  function exchangeNumbers(ref: SessionRef): Map<string, number> {
    return starterNumbers(ref.server.data.session.message.list(ref.id))
  }

  function tag() {
    frame = 0
    const count = input.colors()
    const rows = document.querySelectorAll(rowSelector)
    if (count < 2) {
      rows.forEach((row) => row.removeAttribute(attribute))
      stats = { rows: rows.length, tagged: 0, sessions: 0 }
      return
    }

    const maps = input.sessions().flatMap((ref) => {
      try {
        return [exchangeNumbers(ref)]
      } catch {
        // A session whose messages aren't synced yet stays untagged and keeps the first color.
        return []
      }
    })
    let tagged = 0
    rows.forEach((row) => {
      const id = row.getAttribute("data-message-id") ?? ""
      const n = maps.map((numbers) => numbers.get(id)).find((value) => value !== undefined)
      if (n === undefined) {
        row.removeAttribute(attribute)
        return
      }
      tagged++
      const value = String(n % count)
      if (row.getAttribute(attribute) !== value) row.setAttribute(attribute, value)
    })
    stats = { rows: rows.length, tagged, sessions: maps.length }
  }

  function schedule() {
    if (!frame) frame = requestAnimationFrame(tag)
  }

  const observer = new MutationObserver(schedule)
  observer.observe(document.body, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ["data-message-id"],
  })
  // Virtualised rows are recycled on scroll, sometimes without the attribute changing in a way the observer sees.
  document.addEventListener("scroll", schedule, { capture: true, passive: true })
  schedule()

  return {
    schedule,
    stats: () => stats,
    dispose() {
      observer.disconnect()
      document.removeEventListener("scroll", schedule, { capture: true })
      if (frame) cancelAnimationFrame(frame)
      document.querySelectorAll(`[${attribute}]`).forEach((row) => row.removeAttribute(attribute))
    },
  }
}
