import Link from "next/link";
import { MapPin, Star } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CATEGORIES } from "@/lib/constants";
import type { Business } from "@/lib/types";

export function BusinessCard({ business }: { business: Business }) {
  const categoryLabel = CATEGORIES.find((c) => c.value === business.category)?.label ?? business.category;

  return (
    <Link href={`/businesses/${business._id}`}>
      <Card className="group h-full overflow-hidden transition-colors hover:bg-surface-hover">
        <div className="flex h-28 items-center justify-center border-b border-border bg-gradient-to-br from-accent/15 to-live/10">
          <span className="font-display text-3xl font-semibold text-accent">
            {business.name.charAt(0).toUpperCase()}
          </span>
        </div>
        <div className="space-y-3 p-4">
          <div className="flex items-start justify-between gap-2">
            <h3 className="font-display text-sm font-semibold leading-snug text-text group-hover:text-accent">
              {business.name}
            </h3>
            <Badge variant="secondary" className="shrink-0">
              {categoryLabel}
            </Badge>
          </div>
          <div className="flex items-center justify-between text-xs text-text-muted">
            <span className="flex items-center gap-1">
              <MapPin size={13} />
              {business.city}
            </span>
            <span className="flex items-center gap-1 font-token">
              <Star size={13} className="fill-warning text-warning" />
              {business.ratingsAverage > 0 ? business.ratingsAverage.toFixed(1) : "New"}
              {business.ratingsCount > 0 && <span className="text-text-muted">({business.ratingsCount})</span>}
            </span>
          </div>
        </div>
      </Card>
    </Link>
  );
}
