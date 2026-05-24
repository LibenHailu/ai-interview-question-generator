"use client"

import * as React from "react"
import { cn } from "@/lib/utils"
import ReactMarkdown from "react-markdown"
import { Tag } from "lucide-react"

// Define the pattern handler type
export interface PatternHandler {
  pattern: RegExp
  render: (match: RegExpExecArray) => React.ReactNode
}

// Define a generic action button interface
export interface ActionButton {
  id: string
  icon: React.ReactNode
  onClick: () => void
  title?: string
  className?: string
  position?: "inside" | "outside" // Whether button should appear inside or outside the message
}

export interface MessageProps {
  content: string
  sender: "user" | "assistant"
  actionButtons?: ActionButton[] // Custom action buttons
  className?: string
  contentClassName?: string // Additional className for the content container
}

export function Message({
  content,
  sender,
  actionButtons = [],
  className,
  contentClassName,
}: MessageProps) {
  const displayContent = React.useMemo(() => {
    if (!content) return ""

    const hasOpeningTag = content.includes("<think>")
    const hasClosingTag = content.includes("</think>")

    if (!hasOpeningTag) {
      return content
    }

    if (hasOpeningTag && !hasClosingTag) {
      const parts = content.split("<think>")
      return parts[0]?.trim() || ""
    }

    const THINK_TAG_REGEX = /<think>([\s\S]*?)<\/think>/i
    return content.replace(THINK_TAG_REGEX, "").trim()
  }, [content])

  const processContent = React.useCallback((text: string): React.ReactNode => {
    if (!text || typeof text !== "string") return text
    const jsonBlockRegex =
      /(?:\{\s*"question"[\s\S]*?\})(\s*\{\s*"question"[\s\S]*?\})*/g

    if (jsonBlockRegex.test(text)) {
      jsonBlockRegex.lastIndex = 0
      const lines = text.split("\n").map((l) => l.trim())
      const parsedRows: Array<{
        question: string
        difficulty: string
        topic: string
      }> = []

      for (const line of lines) {
        if (!line) continue
        try {
          const data = JSON.parse(line)
          if (data.question) parsedRows.push(data)
        } catch {
          const qMatch = line.match(/"question"\s*:\s*"([\s\S]*?)"/)
          const dMatch = line.match(/"difficulty"\s*:\s*"([\s\S]*?)"/)
          const tMatch = line.match(/"topic"\s*:\s*"([\s\S]*?)"/)

          if (qMatch) {
            parsedRows.push({
              question: qMatch[1],
              difficulty: dMatch ? dMatch[1] : "easy",
              topic: tMatch ? tMatch[1] : "General Architecture",
            })
          }
        }
      }

      if (parsedRows.length > 0) {
        return (
          <div className="my-4 w-full max-w-none space-y-3">
            <div className="grid grid-cols-1 gap-3">
              {parsedRows.map((item, idx) => (
                <div
                  key={idx}
                  className="flex flex-col gap-2 rounded-xl border bg-card p-4 text-card-foreground shadow-sm transition-shadow hover:shadow-md"
                >
                  <div className="flex items-start gap-2.5">
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-primary/10 text-xs font-bold text-primary">
                      {idx + 1}
                    </span>
                    <p className="m-0 text-sm leading-relaxed font-semibold text-foreground md:text-base">
                      {item.question}
                    </p>
                  </div>

                  <div className="mt-1 flex flex-wrap items-center gap-3 pl-7.5 text-xs">
                    <div className="flex items-center gap-1.5 font-medium text-muted-foreground">
                      <Tag className="h-3.5 w-3.5" />
                      <span>{item.topic}</span>
                    </div>

                    <span
                      className={cn(
                        "inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-bold tracking-wide uppercase",
                        item.difficulty.toLowerCase() === "easy" &&
                          "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400",
                        item.difficulty.toLowerCase() === "medium" &&
                          "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400",
                        item.difficulty.toLowerCase() === "hard" &&
                          "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400"
                      )}
                    >
                      {item.difficulty}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )
      }
    }

    return text
  }, [])

  const { insideButtons, outsideButtons } = React.useMemo(() => {
    const inside = actionButtons.filter((btn) => btn.position !== "outside")
    const outside = actionButtons.filter((btn) => btn.position === "outside")
    return { insideButtons: inside, outsideButtons: outside }
  }, [actionButtons])

  const markdownComponents = React.useMemo(() => {
    const processChildren = (children: React.ReactNode) => {
      if (Array.isArray(children)) {
        return children.map((c, index) =>
          typeof c === "string" ? (
            processContent(c)
          ) : (
            <React.Fragment key={index}>{c}</React.Fragment>
          )
        )
      }
      return typeof children === "string" ? processContent(children) : children
    }

    return {
      p: ({ children }: { children?: React.ReactNode }) => (
        <p>{processChildren(children)}</p>
      ),
      li: ({ children }: { children?: React.ReactNode }) => (
        <li>{processChildren(children)}</li>
      ),
    }
  }, [processContent])

  return (
    <div
      className={cn(
        "group relative flex w-full flex-col",
        sender === "user" ? "items-end" : "items-start",
        className
      )}
    >
      <div className="relative">
        <div
          className={cn(
            "max-w-[90vw] sm:max-w-[70vw]",
            sender === "user"
              ? "rounded-lg bg-primary text-primary-foreground"
              : "",
            contentClassName
          )}
        >
          {content.trim().length > 0 && (
            <div className="space-y-3 p-3">
              {displayContent && (
                <div
                  className={cn(
                    "prose prose-sm max-w-none text-base",
                    sender === "user"
                      ? "prose-invert prose-p:text-primary-foreground"
                      : "prose-neutral dark:prose-invert"
                  )}
                >
                  <ReactMarkdown components={markdownComponents}>
                    {displayContent || ""}
                  </ReactMarkdown>
                </div>
              )}
            </div>
          )}
          {insideButtons.length > 0 && (
            <div className="flex justify-start px-3 py-1">
              <div className="flex items-center gap-2">
                {insideButtons.map((button) => (
                  <button
                    key={button.id}
                    onClick={button.onClick}
                    className={cn(
                      "p-1 text-muted-foreground transition-colors hover:text-foreground",
                      button.className
                    )}
                    title={button.title}
                  >
                    {button.icon}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
        {outsideButtons.length > 0 && (
          <div className="absolute top-0 left-0 flex h-full -translate-x-full flex-row items-center gap-1 pr-2 opacity-0 transition-opacity group-hover:opacity-100">
            {outsideButtons.map((button) => (
              <button
                key={button.id}
                onClick={button.onClick}
                className={cn(
                  "rounded p-1 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground",
                  button.className
                )}
                title={button.title}
              >
                {button.icon}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
