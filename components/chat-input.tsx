"use client"

import * as React from "react"
import { Send, Square } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"

export interface ChatInputProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  onSend: ({ text }: { text: string }) => void
  onStopGeneration?: () => void
  isLoading?: boolean
  placeholder?: string
}

export const ChatInput = React.forwardRef<HTMLTextAreaElement, ChatInputProps>(
  (
    {
      className,
      onSend,
      onStopGeneration,
      isLoading = false,
      placeholder = "Message...",
      ...props
    },
    ref
  ) => {
    const [input, setInput] = React.useState("")
    const [activeTools, setActiveTools] = React.useState<string[]>([])
    const textareaRef = React.useRef<HTMLTextAreaElement>(null)
    const toolbarRef = React.useRef<HTMLDivElement>(null)

    // Handle merged refs
    const mergedRef = React.useMemo(
      () => (node: HTMLTextAreaElement | null) => {
        if (node) {
          if (typeof ref === "function") ref(node)
          else if (ref) ref.current = node
          textareaRef.current = node
        }
      },
      [ref]
    )

    // Handle sending message
    const handleSendMessage = React.useCallback(
      (e: React.FormEvent) => {
        e.preventDefault()
        if (!input.trim() || isLoading) return
        onSend({ text: input.trim() })
        setInput("")
      },
      [input, isLoading, onSend]
    )

    // Toggle tool selection
    const toggleTool = React.useCallback((id: string) => {
      setActiveTools((prev) =>
        prev.includes(id) ? prev.filter((tool) => tool !== id) : [...prev, id]
      )
    }, [])

    // Adjust textarea padding based on toolbar height
    React.useEffect(() => {
      const adjustPadding = () => {
        if (textareaRef.current && toolbarRef.current) {
          textareaRef.current.style.paddingBottom = `${
            toolbarRef.current.offsetHeight + 8
          }px`
        }
      }

      adjustPadding()

      // Observe toolbar size changes
      const resizeObserver = new ResizeObserver(adjustPadding)
      if (toolbarRef.current) resizeObserver.observe(toolbarRef.current)

      return () => resizeObserver.disconnect()
    }, [activeTools.length])

    // Auto-resize textarea
    React.useEffect(() => {
      if (!textareaRef.current) return

      const scrollTop = textareaRef.current.scrollTop
      textareaRef.current.style.height = "auto"
      textareaRef.current.style.height = `${Math.min(
        textareaRef.current.scrollHeight,
        200
      )}px`
      textareaRef.current.scrollTop = scrollTop
    }, [input])

    return (
      <div
        className={cn("relative mx-auto mb-6 w-full max-w-[800px]", className)}
      >
        <form onSubmit={handleSendMessage} className="relative">
          <div className="relative overflow-hidden rounded-lg border bg-background shadow-sm">
            <textarea
              ref={mergedRef}
              placeholder={placeholder}
              className="mb-12 w-full resize-none border-none px-4 pt-3 !pb-0 placeholder:text-muted-foreground focus:outline-none focus-visible:ring-0"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault()
                  handleSendMessage(e)
                }
              }}
              rows={1}
              disabled={isLoading}
              {...props}
            />

            <div
              ref={toolbarRef}
              className="absolute right-0 bottom-0 left-0 flex items-center border-t border-none px-2 py-1 pb-2"
            >
              <div className="ml-auto">
                {isLoading ? (
                  <Button
                    type="button"
                    onClick={onStopGeneration}
                    size="sm"
                    variant="ghost"
                    className="h-7 w-7 flex-shrink-0 rounded-full p-0 text-destructive hover:bg-destructive/10 hover:text-destructive"
                  >
                    <Square size={14} className="fill-destructive" />
                    <span className="sr-only">Stop generation</span>
                  </Button>
                ) : (
                  <Button
                    type="submit"
                    size="sm"
                    variant="ghost"
                    disabled={!input.trim()}
                    className={cn(
                      "h-7 w-7 flex-shrink-0 rounded-full p-0",
                      input.trim()
                        ? "text-primary hover:text-primary"
                        : "text-muted-foreground"
                    )}
                  >
                    <Send size={14} />
                    <span className="sr-only">Send message</span>
                  </Button>
                )}
              </div>
            </div>
          </div>
        </form>
      </div>
    )
  }
)

ChatInput.displayName = "ChatInput"
