import { CreditCard, LogIn, Truck, User, Wrench, HelpCircle } from "lucide-react";

const tagConfig: Record<string, { icon: typeof CreditCard; colorClass: string; label: string }> = {
  payment: { icon: CreditCard, label: "Payment", colorClass: "bg-tag-payment/20 text-tag-payment" },
  login: { icon: LogIn, label: "Login", colorClass: "bg-tag-login/20 text-tag-login" },
  delivery: { icon: Truck, label: "Delivery", colorClass: "bg-tag-delivery/20 text-tag-delivery" },
  account: { icon: User, label: "Account", colorClass: "bg-tag-account/20 text-tag-account" },
  technical: { icon: Wrench, label: "Technical", colorClass: "bg-tag-technical/20 text-tag-technical" },
  general: { icon: HelpCircle, label: "General", colorClass: "bg-tag-general/20 text-tag-general" },
};

export function IssueTag({ tag }: { tag: string }) {
  const config = tagConfig[tag] || tagConfig.general;
  const Icon = config.icon;

  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-medium ${config.colorClass}`}>
      <Icon className="h-2.5 w-2.5" />
      {config.label}
    </span>
  );
}
