import type { LucideIcon } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export function StatCard({
  label,
  value,
  icon: Icon,
  tone = "default",
  suffix,
}: {
  label: string;
  value: string | number;
  icon: LucideIcon;
  tone?: "default" | "success" | "warning" | "danger" | "live";
  suffix?: string;
}) {
  const toneClasses: Record<string, string> = {
    default: "bg-accent/15 text-accent",
    success: "bg-success/15 text-success",
    warning: "bg-warning/15 text-warning",
    danger: "bg-danger/15 text-danger",
    live: "bg-live/15 text-live",
  };

  return (
    <Card>
      <CardContent className="flex items-center gap-4 p-5">
        <div className={cn("flex h-10 w-10 shrink-0 items-center justify-center rounded-[var(--radius-control)]", toneClasses[tone])}>
          <Icon size={18} />
        </div>
        <div className="min-w-0">
          <p className="text-xs font-medium uppercase tracking-wide text-text-muted">{label}</p>
          <p className="font-token text-2xl font-semibold leading-tight text-text">
            {value}
            {suffix && <span className="ml-1 text-sm font-sans font-normal text-text-muted">{suffix}</span>}
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
