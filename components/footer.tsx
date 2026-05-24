import { ChatInput } from "@/components/chat-input"

interface ChatFooterProps {
  onSendMessage: ({ text }: { text: string }) => void
  onStopGeneration: () => void
  isLoading: boolean
}

export function ChatFooter({
  onSendMessage,
  onStopGeneration,
  isLoading,
}: ChatFooterProps) {
  return (
    <div className="p-4">
      <ChatInput
        onSend={onSendMessage}
        onStopGeneration={onStopGeneration}
        isLoading={isLoading}
        placeholder="Generate interview question for Customer Success Manager..."
      />
    </div>
  )
}
