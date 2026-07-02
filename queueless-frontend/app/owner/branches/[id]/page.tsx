"use client";

import { useCallback, useEffect, useState, use as usePromise } from "react";
import Link from "next/link";
import { toast } from "sonner";
import {
  Play,
  Pause,
  Square,
  SkipForward,
  CheckCircle2,
  Users,
  Clock,
  CheckCircle,
  XCircle,
  Star,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";
import { StatCard } from "@/components/stat-card";
import { branchApi, serviceApi, queueApi, getApiErrorMessage } from "@/lib/api";
import { useQueueSocket } from "@/hooks/use-queue-socket";
import { padToken } from "@/lib/utils";
import { QUEUE_STATUS_LABEL } from "@/lib/constants";
import type { Branch, Service, Queue, BranchAnalytics } from "@/lib/types";

export default function OwnerBranchControlPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = usePromise(params);

  const [branch, setBranch] = useState<Branch | null>(null);
  const [services, setServices] = useState<Service[]>([]);
  const [queue, setQueue] = useState<Queue | null>(null);
  const [analytics, setAnalytics] = useState<BranchAnalytics | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedService, setSelectedService] = useState<string>("");
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const bRes = await branchApi.get(id);
      const b = bRes.data.data.branch;
      setBranch(b);
      const businessId = typeof b.businessId === "string" ? b.businessId : b.businessId._id;
      const sRes = await serviceApi.list(businessId);
      setServices(sRes.data.data.services);
      if (sRes.data.data.services[0]) setSelectedService(sRes.data.data.services[0]._id);

      if (b.activeQueue && typeof b.activeQueue === "object") {
        setQueue(b.activeQueue as Queue);
      } else {
        setQueue(null);
      }

      const aRes = await branchApi.analytics(id);
      setAnalytics(aRes.data.data.analytics);
    } catch (err) {
      toast.error(getApiErrorMessage(err).message);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  useQueueSocket(
    queue?._id,
    (updated) => setQueue(updated),
    () => branchApi.analytics(id).then((res) => setAnalytics(res.data.data.analytics))
  );

  const runAction = async (fn: () => Promise<unknown>, successMsg: string) => {
    setBusy(true);
    try {
      await fn();
      toast.success(successMsg);
      load();
    } catch (err) {
      toast.error(getApiErrorMessage(err).message);
    } finally {
      setBusy(false);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl space-y-4 px-4 py-10">
        <Skeleton className="h-10 w-1/3" />
        <Skeleton className="h-40 w-full" />
      </div>
    );
  }

  if (!branch) return null;

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <div className="mb-8">
        <p className="text-xs font-medium uppercase tracking-wide text-text-muted">
          <Link href="/owner" className="hover:text-accent">Business dashboard</Link> / {branch.name}
        </p>
        <h1 className="font-display text-2xl font-semibold tracking-tight text-text">{branch.name}</h1>
      </div>

      {/* Analytics */}
      {analytics && (
        <div className="mb-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <StatCard label="In queue" value={analytics.activeQueueSize} icon={Users} tone="live" />
          <StatCard label="Today" value={analytics.totalCustomersToday} icon={Clock} />
          <StatCard label="Completed" value={analytics.completedTokens} icon={CheckCircle} tone="success" />
          <StatCard label="Skipped" value={analytics.skippedTokens} icon={XCircle} tone="warning" />
          <StatCard
            label="Avg. service time"
            value={analytics.avgServiceTimeMinutes}
            suffix="min"
            icon={Clock}
          />
          <StatCard
            label="Satisfaction"
            value={analytics.customerSatisfaction > 0 ? analytics.customerSatisfaction.toFixed(1) : "—"}
            suffix={analytics.ratingsCount > 0 ? `(${analytics.ratingsCount})` : undefined}
            icon={Star}
            tone="warning"
          />
        </div>
      )}

      {/* Queue control */}
      <Card>
        <CardContent className="space-y-6 p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-sm font-semibold text-text">Live queue</h2>
            {queue && (
              <Badge variant={queue.queueStatus === "active" ? "live" : "secondary"} pulse={queue.queueStatus === "active"}>
                {QUEUE_STATUS_LABEL[queue.queueStatus]}
              </Badge>
            )}
          </div>

          {!queue || queue.queueStatus === "closed" ? (
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
              <div className="flex-1 space-y-1.5">
                <label className="text-xs font-medium uppercase tracking-wide text-text-muted">Service</label>
                <Select value={selectedService} onValueChange={setSelectedService}>
                  <SelectTrigger>
                    <SelectValue placeholder="Choose a service" />
                  </SelectTrigger>
                  <SelectContent>
                    {services.map((s) => (
                      <SelectItem key={s._id} value={s._id}>
                        {s.serviceName}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <Button
                disabled={busy || !selectedService}
                onClick={() =>
                  runAction(() => queueApi.start({ branchId: id, serviceId: selectedService }), "Queue started")
                }
              >
                <Play size={15} /> Start queue
              </Button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 divide-x divide-border rounded-[var(--radius-control)] border border-border">
                <div className="flex flex-col items-center gap-1 py-6">
                  <span className="text-xs uppercase tracking-wide text-text-muted">Now serving</span>
                  <span className="font-token text-4xl font-semibold text-live">{padToken(queue.currentToken)}</span>
                </div>
                <div className="flex flex-col items-center gap-1 py-6">
                  <span className="text-xs uppercase tracking-wide text-text-muted">Total tokens today</span>
                  <span className="font-token text-4xl font-semibold text-text">{queue.totalTokens}</span>
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                <Button disabled={busy} onClick={() => runAction(() => queueApi.next(queue._id), "Advanced to next token")}>
                  <SkipForward size={15} /> Call next
                </Button>
                <Button
                  variant="secondary"
                  disabled={busy}
                  onClick={() => runAction(() => queueApi.complete(queue._id), "Token marked complete")}
                >
                  <CheckCircle2 size={15} /> Complete current
                </Button>
                <Button
                  variant="secondary"
                  disabled={busy}
                  onClick={() => runAction(() => queueApi.skip(queue._id), "Token skipped")}
                >
                  <XCircle size={15} /> Skip current
                </Button>
                <Button
                  variant="outline"
                  disabled={busy}
                  onClick={() => runAction(() => queueApi.pause(queue._id), "Queue paused")}
                >
                  <Pause size={15} /> Pause
                </Button>
                <Button
                  variant="destructive"
                  disabled={busy}
                  onClick={() => runAction(() => queueApi.close(queue._id), "Queue closed")}
                >
                  <Square size={15} /> Close for today
                </Button>
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
