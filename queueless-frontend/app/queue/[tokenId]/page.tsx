"use client";

import { useCallback, useEffect, useState, use as usePromise } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Users, Clock, XCircle, Star, ArrowLeft } from "lucide-react";
import { TokenBoard } from "@/components/token-board";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { tokenApi, getApiErrorMessage } from "@/lib/api";
import { useQueueSocket } from "@/hooks/use-queue-socket";
import { formatMinutes } from "@/lib/utils";
import type { Queue, QueueToken, TokenStatus } from "@/lib/types";

interface StatusData {
  token: QueueToken;
  currentToken: number;
  peopleAhead: number;
  estimatedTime: string;
  avgServiceTime: number;
}

export default function QueueTrackingPage({ params }: { params: Promise<{ tokenId: string }> }) {
  const { tokenId } = usePromise(params);
  const router = useRouter();

  const [data, setData] = useState<StatusData | null>(null);
  const [loading, setLoading] = useState(true);
  const [cancelling, setCancelling] = useState(false);
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");

  const fetchStatus = useCallback(async () => {
    try {
      const res = await tokenApi.status(tokenId);
      setData(res.data.data);
    } catch (err) {
      toast.error(getApiErrorMessage(err).message);
    } finally {
      setLoading(false);
    }
  }, [tokenId]);

  useEffect(() => {
    fetchStatus();
  }, [fetchStatus]);

  const queueId = data?.token.queueId
    ? typeof data.token.queueId === "string"
      ? data.token.queueId
      : (data.token.queueId as Queue)._id
    : undefined;

  useQueueSocket(
    queueId,
    () => fetchStatus(),
    () => fetchStatus()
  );

  const handleCancel = async () => {
    setCancelling(true);
    try {
      await tokenApi.cancel(tokenId);
      toast.success("Token cancelled");
      fetchStatus();
    } catch (err) {
      toast.error(getApiErrorMessage(err).message);
    } finally {
      setCancelling(false);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-xl space-y-4 px-4 py-10">
        <Skeleton className="h-40 w-full" />
        <Skeleton className="h-20 w-full" />
      </div>
    );
  }

  if (!data) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <p className="text-sm text-text-muted">Token not found, or you don&apos;t have access to it.</p>
        <Button variant="secondary" className="mt-4" onClick={() => router.push("/dashboard")}>
          <ArrowLeft size={14} /> Back to my queues
        </Button>
      </div>
    );
  }

  const { token, currentToken, peopleAhead, avgServiceTime } = data;
  const status = token.status as TokenStatus;
  const progressPct =
    token.tokenNumber <= 0
      ? 100
      : Math.min(100, Math.round(((token.tokenNumber - peopleAhead) / token.tokenNumber) * 100));
  const isActive = status === "waiting" || status === "serving";

  return (
    <div className="mx-auto max-w-xl space-y-6 px-4 py-10 sm:px-6">
      <Button variant="ghost" size="sm" onClick={() => router.push("/dashboard")} className="-ml-2">
        <ArrowLeft size={14} /> My queues
      </Button>

      <TokenBoard currentToken={currentToken || null} yourToken={token.tokenNumber} status={status} />

      {isActive && (
        <Card>
          <CardContent className="space-y-4 p-5">
            <div className="flex items-center justify-between text-sm">
              <span className="text-text-muted">Queue progress</span>
              <Badge variant={status === "serving" ? "live" : "default"} pulse={status === "serving"}>
                {status === "serving" ? "Your turn" : "Waiting"}
              </Badge>
            </div>
            <Progress value={progressPct} />
            <div className="grid grid-cols-2 gap-4 pt-1">
              <div className="flex items-center gap-2 text-sm">
                <Users size={15} className="text-text-muted" />
                <span>
                  <span className="font-token font-semibold text-text">{peopleAhead}</span>{" "}
                  <span className="text-text-muted">ahead of you</span>
                </span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <Clock size={15} className="text-text-muted" />
                <span>
                  <span className="font-token font-semibold text-text">
                    {formatMinutes(peopleAhead * avgServiceTime)}
                  </span>{" "}
                  <span className="text-text-muted">estimated wait</span>
                </span>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {status === "waiting" && (
        <Button variant="destructive" className="w-full" onClick={handleCancel} disabled={cancelling}>
          <XCircle size={16} /> {cancelling ? "Cancelling…" : "Cancel my token"}
        </Button>
      )}

      {status === "completed" && (
        <Card>
          <CardContent className="space-y-3 p-5">
            <h3 className="font-display text-sm font-semibold text-text">How was your visit?</h3>
            <div className="flex gap-1">
              {[1, 2, 3, 4, 5].map((n) => (
                <button key={n} onClick={() => setRating(n)} aria-label={`Rate ${n} stars`}>
                  <Star size={22} className={n <= rating ? "fill-warning text-warning" : "text-text-muted"} />
                </button>
              ))}
            </div>
            <Textarea
              placeholder="Optional — tell others about your wait experience"
              value={comment}
              onChange={(e) => setComment(e.target.value)}
            />
            <p className="text-xs text-text-muted">
              To submit, head back to the business page — reviews are tied to the business profile.
            </p>
          </CardContent>
        </Card>
      )}

      {(status === "cancelled" || status === "skipped") && (
        <Card>
          <CardContent className="p-5 text-sm text-text-muted">
            This token is {status}. You can join a new queue anytime from the business page.
          </CardContent>
        </Card>
      )}
    </div>
  );
}
