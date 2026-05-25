"use client"

import { useChat } from "@ai-sdk/react"
import { MessageList } from "@/components/message-list"
import { ChatFooter } from "@/components/footer"
import { DefaultChatTransport } from "ai"
import { toast } from "sonner"

export default function ChatExample() {
  const { messages, sendMessage, stop, status, regenerate, error } = useChat({
    transport: new DefaultChatTransport({
      api: "/api/chat",
    }),
    onError: (err) => {
      toast.error("Something went wrong please try again latter.")
    },
  })

  const isChatLoading = status === "streaming" || status === "submitted"

  return (
    <div className="flex h-full w-full flex-col">
      <div className="container mx-auto flex min-h-[80vh] flex-1 flex-col">
        <MessageList
          messages={messages}
          isLoading={status === "submitted"}
          onRegenerateMessage={regenerate}
        />
        {error && (
          <div className="flex flex-col gap-2 rounded-xl border border-red-200 bg-red-50 p-4 text-red-900 dark:bg-red-950/20 dark:text-red-400">
            <p className="text-sm font-semibold">
              An error occurred:{" "}
              {
                // error.message ||
                "Failed to process chat response."
              }
            </p>
            <button
              onClick={() => window.location.reload()}
              className="w-fit rounded-md bg-red-600 px-3 py-1 text-xs font-bold text-white transition-colors hover:bg-red-700"
            >
              🔄 Try Again
            </button>
          </div>
        )}
        <ChatFooter
          onSendMessage={sendMessage}
          onStopGeneration={stop}
          isLoading={isChatLoading}
        />
      </div>
    </div>
  )
}
