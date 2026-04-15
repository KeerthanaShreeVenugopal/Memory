export function TypingIndicator() {
  return (
    <div className="flex justify-start mb-3">
      <div className="bg-chat-ai rounded-2xl rounded-bl-md px-4 py-3">
        <div className="flex items-center gap-1">
          <span className="text-xs text-muted-foreground mr-2">Nova is typing</span>
          <span className="h-2 w-2 rounded-full bg-primary animate-typing-dot" />
          <span className="h-2 w-2 rounded-full bg-primary animate-typing-dot" />
          <span className="h-2 w-2 rounded-full bg-primary animate-typing-dot" />
        </div>
      </div>
    </div>
  );
}
