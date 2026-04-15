import ReactMarkdown from "react-markdown";
import { Brain, Clock } from "lucide-react";
import type { ChatMessage as ChatMessageType } from "@/lib/memory-store";
import { IssueTag } from "./IssueTag";
import { SentimentIndicator } from "./SentimentIndicator";

interface ChatMessageProps {
  message: ChatMessageType;
  isStreaming?: boolean;
}

export function ChatMessage({ message, isStreaming }: ChatMessageProps) {
  const isUser = message.role === "user";

  return (
    <div
      className={`flex animate-message-in ${isUser ? "justify-end" : "justify-start"} mb-3`}
    >
      <div className={`max-w-[80%] ${isUser ? "order-2" : "order-1"}`}>
        {/* Memory badge */}
        {message.usedMemory && !isUser && (
          <div className="mb-1 flex items-center gap-1 text-xs text-memory-badge">
            <Brain className="h-3 w-3" />
            <span>Using memory from past interactions</span>
          </div>
        )}

        <div
          className={`rounded-2xl px-4 py-2.5 ${
            isUser
              ? "bg-chat-user text-chat-user-foreground rounded-br-md"
              : "bg-chat-ai text-chat-ai-foreground rounded-bl-md"
          }`}
        >
          {isUser ? (
            <p className="text-sm leading-relaxed">{message.content}</p>
          ) : (
            <div className="prose prose-sm prose-invert max-w-none text-sm leading-relaxed">
              <ReactMarkdown>{message.content}</ReactMarkdown>
              {isStreaming && (
                <span className="inline-block h-4 w-1 animate-pulse bg-current ml-0.5" />
              )}
            </div>
          )}
        </div>

        {/* Meta info */}
        <div
          className={`mt-1 flex items-center gap-2 text-xs text-muted-foreground ${
            isUser ? "justify-end" : "justify-start"
          }`}
        >
          <Clock className="h-3 w-3" />
          <span>{new Date(message.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</span>
          {message.issueTag && message.issueTag !== "general" && (
            <IssueTag tag={message.issueTag} />
          )}
          {message.sentiment && isUser && (
            <SentimentIndicator sentiment={message.sentiment} />
          )}
        </div>
      </div>
    </div>
  );
}
