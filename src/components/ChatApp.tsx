import { useState, useRef, useEffect, useCallback } from "react";
import { Send, Menu, X, Bot } from "lucide-react";
import type { ChatMessage as ChatMessageType } from "@/lib/memory-store";
import {
  getOrCreateUser,
  addMessage,
  getUserHistory,
  getAllUsers,
  clearUserHistory,
  detectIssueTag,
  detectSentiment,
} from "@/lib/memory-store";
import { sendChatMessage } from "@/lib/chat-api";
import { ChatMessage } from "./ChatMessage";
import { TypingIndicator } from "./TypingIndicator";
import { QuickReplies } from "./QuickReplies";
import { UserSidebar } from "./UserSidebar";

interface ChatAppProps {
  userId: string;
  userName: string;
  onLogout: () => void;
}

export function ChatApp({ userId, userName, onLogout }: ChatAppProps) {
  const [messages, setMessages] = useState<ChatMessageType[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [allUsers, setAllUsers] = useState(getAllUsers());
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const user = getOrCreateUser(userId, userName);

  useEffect(() => {
    const history = getUserHistory(userId);
    setMessages(history);
    setAllUsers(getAllUsers());
  }, [userId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = useCallback(
    async (messageText?: string) => {
      const text = (messageText || input).trim();
      if (!text || isLoading) return;
      setInput("");

      const issueTag = detectIssueTag(text);
      const sentiment = detectSentiment(text);

      const userMsg: ChatMessageType = {
        id: crypto.randomUUID(),
        role: "user",
        content: text,
        timestamp: Date.now(),
        issueTag,
        sentiment,
      };

      addMessage(userId, userMsg);
      setMessages((prev) => [...prev, userMsg]);
      setIsLoading(true);

      let assistantContent = "";
      const currentUser = getOrCreateUser(userId);

      const assistantMsg: ChatMessageType = {
        id: crypto.randomUUID(),
        role: "assistant",
        content: "",
        timestamp: Date.now(),
        usedMemory: currentUser.interactionCount > 1,
      };

      try {
        await sendChatMessage(
          {
            userId,
            userName,
            message: text,
            interactionCount: currentUser.interactionCount,
          },
          (delta) => {
            assistantContent += delta;
            setMessages((prev) => {
              const last = prev[prev.length - 1];
              if (last?.role === "assistant" && last.id === assistantMsg.id) {
                return prev.map((m) =>
                  m.id === assistantMsg.id ? { ...m, content: assistantContent } : m
                );
              }
              return [...prev, { ...assistantMsg, content: assistantContent }];
            });
          },
          () => {
            const finalMsg = { ...assistantMsg, content: assistantContent };
            addMessage(userId, finalMsg);
            setIsLoading(false);
            setAllUsers(getAllUsers());
          }
        );
      } catch (err) {
        console.error("Chat error:", err);
        const errorMsg: ChatMessageType = {
          id: crypto.randomUUID(),
          role: "assistant",
          content: "Sorry, I encountered an error. Please try again.",
          timestamp: Date.now(),
        };
        addMessage(userId, errorMsg);
        setMessages((prev) => [...prev, errorMsg]);
        setIsLoading(false);
      }
    },
    [input, isLoading, userId, userName]
  );

  const handleClear = () => {
    clearUserHistory(userId);
    setMessages([]);
    setAllUsers(getAllUsers());
  };

  const handleSelectUser = (id: string) => {
    // Can't switch user in this view, but show their data
    setSidebarOpen(false);
  };

  return (
    <div className="flex h-screen bg-background">
      {/* Sidebar - desktop */}
      <div className="hidden lg:block">
        <UserSidebar
          user={user}
          allUsers={allUsers}
          onSelectUser={handleSelectUser}
          onClearHistory={handleClear}
        />
      </div>

      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-background/80 backdrop-blur-sm" onClick={() => setSidebarOpen(false)} />
          <div className="relative h-full w-72">
            <UserSidebar
              user={user}
              allUsers={allUsers}
              onSelectUser={handleSelectUser}
              onClearHistory={handleClear}
            />
          </div>
        </div>
      )}

      {/* Main chat area */}
      <div className="flex flex-1 flex-col">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-border bg-card px-4 py-3">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-accent lg:hidden"
            >
              {sidebarOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
            <div className="flex items-center gap-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/20">
                <Bot className="h-5 w-5 text-primary" />
              </div>
              <div>
                <h1 className="text-sm font-semibold text-foreground">Nova Support Agent</h1>
                <div className="flex items-center gap-1">
                  <span className="h-2 w-2 rounded-full bg-sentiment-positive" />
                  <span className="text-xs text-muted-foreground">Online • AI-powered</span>
                </div>
              </div>
            </div>
          </div>
          <button
            onClick={onLogout}
            className="rounded-md px-3 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
          >
            Switch User
          </button>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto px-4 py-4">
          {messages.length === 0 && (
            <div className="flex flex-col items-center justify-center h-full text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10 mb-4">
                <Bot className="h-8 w-8 text-primary" />
              </div>
              <h2 className="text-lg font-semibold text-foreground mb-1">
                Welcome, {userName}!
              </h2>
              <p className="text-sm text-muted-foreground max-w-sm">
                I'm Nova, your personal support agent. I remember our conversations
                and improve over time. How can I help you today?
              </p>
            </div>
          )}
          {messages.map((msg) => (
            <ChatMessage
              key={msg.id}
              message={msg}
              isStreaming={isLoading && msg === messages[messages.length - 1] && msg.role === "assistant"}
            />
          ))}
          {isLoading && messages[messages.length - 1]?.role === "user" && <TypingIndicator />}
          <div ref={messagesEndRef} />
        </div>

        {/* Quick replies */}
        <QuickReplies
          onSelect={(msg) => handleSend(msg)}
          hasHistory={user.interactionCount > 0}
        />

        {/* Input */}
        <div className="border-t border-border bg-card p-3">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="flex items-center gap-2"
          >
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Type a message..."
              className="flex-1 rounded-xl border border-border bg-input px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary transition-colors"
              disabled={isLoading}
            />
            <button
              type="submit"
              disabled={!input.trim() || isLoading}
              className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-primary-foreground transition-colors hover:bg-primary/90 disabled:opacity-50"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
