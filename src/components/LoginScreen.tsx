import { useState } from "react";
import { Bot, Sparkles, Brain, Zap, ArrowRight } from "lucide-react";

interface LoginScreenProps {
  onLogin: (userId: string, userName: string) => void;
}

export function LoginScreen({ onLogin }: LoginScreenProps) {
  const [name, setName] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    const userId = name.trim().toLowerCase().replace(/\s+/g, "-");
    onLogin(userId, name.trim());
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4">
      <div className="w-full max-w-md">
        {/* Logo & Title */}
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/20">
            <Bot className="h-8 w-8 text-primary" />
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">
            Nova Support
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            AI-powered support that remembers you
          </p>
        </div>

        {/* Features */}
        <div className="mb-8 grid grid-cols-3 gap-3">
          {[
            { icon: Brain, label: "Memory", desc: "Remembers context" },
            { icon: Sparkles, label: "Learns", desc: "Improves over time" },
            { icon: Zap, label: "Fast", desc: "Instant responses" },
          ].map(({ icon: Icon, label, desc }) => (
            <div key={label} className="rounded-xl border border-border bg-card p-3 text-center">
              <Icon className="mx-auto h-5 w-5 text-primary mb-1" />
              <div className="text-xs font-semibold text-foreground">{label}</div>
              <div className="text-[10px] text-muted-foreground">{desc}</div>
            </div>
          ))}
        </div>

        {/* Login form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="name" className="block text-sm font-medium text-foreground mb-1.5">
              Your Name or ID
            </label>
            <input
              id="name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter your name..."
              className="w-full rounded-xl border border-border bg-input px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary transition-colors"
              autoFocus
            />
          </div>
          <button
            type="submit"
            disabled={!name.trim()}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 py-3 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Start Chatting
            <ArrowRight className="h-4 w-4" />
          </button>
        </form>

        <p className="mt-4 text-center text-[10px] text-muted-foreground">
          Try returning with the same name to see memory in action!
        </p>
      </div>
    </div>
  );
}
