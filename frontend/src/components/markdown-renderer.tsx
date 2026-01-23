import { ReactElement } from "react"

interface MarkdownRendererProps {
  content: string
}

/**
 * Simple Markdown renderer for recipe display.
 * Renders headers, checkbox lists, bullet lists, and numbered lists.
 */
export function MarkdownRenderer({ content }: MarkdownRendererProps) {
  const lines = content.split("\n")
  const elements: ReactElement[] = []
  let inList = false
  let listItems: string[] = []
  let listType: "ul" | "ol" = "ul"
  let key = 0

  const flushList = () => {
    if (listItems.length > 0) {
      if (listType === "ul") {
        elements.push(
          <ul key={key++} className="list-none space-y-2 my-4">
            {listItems.map((item, i) => (
              <li key={i} className="flex items-start gap-2">
                <span className="text-violet-500 mt-0.5">&#9744;</span>
                <span className="text-slate-200">{item}</span>
              </li>
            ))}
          </ul>
        )
      } else {
        elements.push(
          <ol key={key++} className="list-decimal list-inside space-y-3 my-4">
            {listItems.map((item, i) => (
              <li key={i} className="text-slate-200 marker:text-cyan-400 marker:font-semibold">
                {item}
              </li>
            ))}
          </ol>
        )
      }
      listItems = []
      inList = false
    }
  }

  for (const line of lines) {
    // Headers
    if (line.startsWith("## ")) {
      flushList()
      elements.push(
        <h2
          key={key++}
          className="text-lg font-bold text-cyan-400 mt-6 mb-3 first:mt-0"
        >
          {line.slice(3)}
        </h2>
      )
      continue
    }

    // Checkbox list items
    if (line.match(/^-\s*\[.\]\s*/)) {
      if (!inList || listType !== "ul") {
        flushList()
        inList = true
        listType = "ul"
      }
      listItems.push(line.replace(/^-\s*\[.\]\s*/, ""))
      continue
    }

    // Regular bullet list
    if (line.match(/^[-*]\s+/)) {
      if (!inList || listType !== "ul") {
        flushList()
        inList = true
        listType = "ul"
      }
      listItems.push(line.replace(/^[-*]\s+/, ""))
      continue
    }

    // Numbered list
    if (line.match(/^\d+\.\s+/)) {
      if (!inList || listType !== "ol") {
        flushList()
        inList = true
        listType = "ol"
      }
      listItems.push(line.replace(/^\d+\.\s+/, ""))
      continue
    }

    // Empty line or other content
    flushList()
    if (line.trim()) {
      elements.push(
        <p key={key++} className="my-2 text-slate-300">
          {line}
        </p>
      )
    }
  }

  flushList()

  return <div className="leading-relaxed">{elements}</div>
}
