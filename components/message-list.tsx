import { Message } from "@/components/message"
import { GenerationStatus } from "@/components/generation-status"
import { Copy, RefreshCw } from "lucide-react"
import { useEffect, useRef, useState } from "react"
import { toast } from "sonner"
import { UIDataTypes, UIMessage, UITools } from "ai"

interface MessageListProps {
  messages: UIMessage<unknown, UIDataTypes, UITools>[]
  isLoading: boolean
  onRegenerateMessage: ({ messageId }: { messageId: string }) => void
}

export function MessageList({
  messages,
  isLoading,
  onRegenerateMessage,
}: MessageListProps) {
  const [copying, setCopying] = useState<string | null>(null)

  const handleCopy = (id: string, content: string) => {
    navigator.clipboard.writeText(content)
    setCopying(id)

    toast.success("Copied to clipboard", {
      description: "Message content has been copied to your clipboard.",
      duration: 2000,
    })

    setTimeout(() => {
      setCopying(null)
    }, 1000)
  }

  const scrollContainerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    window.scrollTo({
      top: document.documentElement.scrollHeight,
      behavior: "smooth",
    })
  }, [messages])

  return (
    <div
      className="h-4/5 flex-1 space-y-8 overflow-y-auto p-4"
      ref={scrollContainerRef}
    >
      {messages.length === 0 ? (
        <div className="flex h-full items-center justify-center"></div>
      ) : (
        messages.map((message) => {
          const senderType = message.role === "user" ? "user" : "assistant"
          const extractedContent = message.parts
            ? message.parts
                .filter((part) => part.type === "text")
                .map((part) => part.text)
                .join("")
            : (message as any).content || ""
          const actionButtons =
            message.role === "assistant"
              ? [
                  {
                    id: "copy",
                    icon: <Copy size={14} />,
                    onClick: () => handleCopy(message.id, extractedContent),
                    title: "Copy message",
                    position: "inside" as const,
                  },
                  {
                    id: "regenerate",
                    icon: <RefreshCw size={14} />,
                    onClick: () =>
                      onRegenerateMessage({ messageId: message.id }),
                    title: "Regenerate response",
                    position: "inside" as const,
                  },
                ]
              : []

          return (
            <div key={message.id} className="w-full">
              <Message
                content={extractedContent}
                sender={senderType}
                actionButtons={actionButtons}
              />
            </div>
          )
        })
      )}
      {isLoading && <GenerationStatus />}
    </div>
  )
}
