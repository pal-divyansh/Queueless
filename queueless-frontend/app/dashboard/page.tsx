"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { TicketCheck, ArrowRight } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/empty-state";
import { tokenApi } from "@/lib/api";
import { padToken } from "@/lib/utils";
import type { QueueToken, Queue, Branch, Business, Service } from "@/lib/types";
import { TOKEN_STATUS_LABEL } from "@/lib/constants";

export default function DashboardPage() {
  const [tokens, setTokens] = useState<QueueToken[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    tokenApi
      .history({ limit: 50 })
      .then((res) => {
        const active = res.data.data.tokens.filter((t) => t.status === "waiting" || t.status === "serving");
        setTokens(active);
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-semibold tracking-tight text-text">My queues</h1>
          <p className="text-sm text-text-muted">Tokens you currently hold, live.</p>
        </div>
        <Link href="/businesses">
          <Button variant="secondary" size="sm">
            Find a queue
          </Button>
        </Link>
      </div>

      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-24 w-full" />
          ))}
        </div>
      ) : tokens.length === 0 ? (
        <EmptyState
          icon={TicketCheck}
          title="No active tokens"
          description="Join a queue and it'll show up here with live position and wait time."
          action={
            <Link href="/businesses">
              <Button size="sm">Browse businesses</Button>
            </Link>
          }
        />
      ) : (
        <div className="space-y-3">
          {tokens.map((t) => {
            const queue = typeof t.queueId === "object" ? (t.queueId as Queue) : null;
            const branch = queue && typeof queue.branchId === "object" ? (queue.branchId as Branch) : null;
            const service = queue && typeof queue.serviceId === "object" ? (queue.serviceId as Service) : null;
            const business = branch && typeof branch.businessId === "object" ? (branch.businessId as Business) : null;

            return (
              <Link key={t._id} href={`/queue/${t._id}`}>
                <Card className="transition-colors hover:bg-surface-hover">
                  <CardContent className="flex items-center justify-between gap-4 p-5">
                    <div className="flex items-center gap-4">
                      <div className="flex h-12 w-12 items-center justify-center rounded-[var(--radius-control)] bg-accent/15 font-token text-lg font-semibold text-accent">
                        {padToken(t.tokenNumber)}
                      </div>
                      <div>
                        <p className="font-display text-sm font-semibold text-text">
                          {business?.name ?? "Business"}
                        </p>
                        <p className="text-xs text-text-muted">
                          {branch?.name} · {service?.serviceName}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <Badge variant={t.status === "serving" ? "live" : "default"} pulse={t.status === "serving"}>
                        {TOKEN_STATUS_LABEL[t.status]}
                      </Badge>
                      <ArrowRight size={16} className="text-text-muted" />
                    </div>
                  </CardContent>
                </Card>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
