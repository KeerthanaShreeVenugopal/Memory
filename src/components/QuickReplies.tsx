import { RotateCcw, CreditCard, LogIn, Truck, Wrench, ThumbsUp } from "lucide-react";

interface QuickRepliesProps {
  onSelect: (message: string) => void;
  hasHistory: boolean;
}

const quickReplies = [
  { icon: CreditCard, label: "Payment issue", message: "I'm having a problem with my payment" },
  { icon: LogIn, label: "Can't login", message: "I can't log into my account" },
  { icon: Truck, label: "Track order", message: "I want to track my order" },
  { icon: Wrench, label: "Technical issue", message: "I'm experiencing a technical issue" },
];

const repeatReply = {
  icon: RotateCcw,
  label: "Same issue again",
  message: "I'm having the same issue again that I reported earlier",
};

const resolvedReply = {
  icon: ThumbsUp,
  label: "Issue resolved",
  message: "Thank you, my issue has been resolved!",
};

export function QuickReplies({ onSelect, hasHistory }: QuickRepliesProps) {
  const replies = hasHistory
    ? [repeatReply, resolvedReply, ...quickReplies.slice(0, 2)]
    : quickReplies;

  return (
    <div className="flex flex-wrap gap-2 px-4 pb-2">
      {replies.map((reply) => {
        const Icon = reply.icon;
        return (
          <button
            key={reply.label}
            onClick={() => onSelect(reply.message)}
            className="inline-flex items-center gap-1.5 rounded-full border border-border bg-secondary/50 px-3 py-1.5 text-xs font-medium text-secondary-foreground transition-colors hover:bg-secondary hover:border-primary/30"
          >
            <Icon className="h-3 w-3" />
            {reply.label}
          </button>
        );
      })}
    </div>
  );
}
