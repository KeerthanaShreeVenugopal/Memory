import { SmilePlus, Frown, Meh } from "lucide-react";

const sentimentConfig = {
  positive: { icon: SmilePlus, colorClass: "text-sentiment-positive", label: "Positive" },
  negative: { icon: Frown, colorClass: "text-sentiment-negative", label: "Frustrated" },
  neutral: { icon: Meh, colorClass: "text-sentiment-neutral", label: "Neutral" },
};

export function SentimentIndicator({ sentiment }: { sentiment: "positive" | "negative" | "neutral" }) {
  const config = sentimentConfig[sentiment];
  const Icon = config.icon;

  return (
    <span className={`inline-flex items-center gap-0.5 ${config.colorClass}`} title={config.label}>
      <Icon className="h-3 w-3" />
    </span>
  );
}
