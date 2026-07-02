"use client";

import { useEffect, useState, use as usePromise } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { MapPin, Star, Clock, ArrowRight, MessageSquare } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/empty-state";
import { CATEGORIES } from "@/lib/constants";
import { businessApi, tokenApi, reviewApi, getApiErrorMessage } from "@/lib/api";
import type { Business, Branch, Service, Review } from "@/lib/types";
import { useAuth } from "@/hooks/use-auth";
import { cn } from "@/lib/utils";

export default function BusinessDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = usePromise(params);
  const { user } = useAuth();
  const router = useRouter();

  const [business, setBusiness] = useState<Business | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedBranch, setSelectedBranch] = useState<string | null>(null);
  const [selectedService, setSelectedService] = useState<string | null>(null);
  const [joining, setJoining] = useState(false);

  useEffect(() => {
    Promise.all([businessApi.get(id), reviewApi.list(id, { limit: 5 })])
      .then(([bRes, rRes]) => {
        setBusiness(bRes.data.data.business);
        setReviews(rRes.data.data.reviews);
        const branches = bRes.data.data.business.branches as Branch[];
        const services = bRes.data.data.business.services as Service[];
        if (branches.length) setSelectedBranch(branches[0]._id);
        if (services.length) setSelectedService(services[0]._id);
      })
      .catch(() => toast.error("Could not load this business"))
      .finally(() => setLoading(false));
  }, [id]);

  const handleJoin = async () => {
    if (!user) {
      router.push("/login");
      return;
    }
    if (!selectedBranch || !selectedService) {
      toast.error("Choose a branch and service first");
      return;
    }
    setJoining(true);
    try {
      const res = await tokenApi.join({ branchId: selectedBranch, serviceId: selectedService });
      toast.success(`You're in — token #${res.data.data.token.tokenNumber}`);
      router.push(`/queue/${res.data.data.token._id}`);
    } catch (err) {
      toast.error(getApiErrorMessage(err).message);
    } finally {
      setJoining(false);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl space-y-4 px-4 py-10 sm:px-6">
        <Skeleton className="h-40 w-full" />
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-24 w-full" />
      </div>
    );
  }

  if (!business) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16">
        <EmptyState icon={MessageSquare} title="Business not found" description="It may have been removed." />
      </div>
    );
  }

  const branches = business.branches as Branch[];
  const services = business.services as Service[];
  const categoryLabel = CATEGORIES.find((c) => c.value === business.category)?.label;

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      {/* Header */}
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-[var(--radius-card)] bg-gradient-to-br from-accent/20 to-live/10 font-display text-2xl font-semibold text-accent">
            {business.name.charAt(0).toUpperCase()}
          </div>
          <div>
            <h1 className="font-display text-2xl font-semibold tracking-tight text-text">{business.name}</h1>
            <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-text-muted">
              <Badge variant="secondary">{categoryLabel}</Badge>
              <span className="flex items-center gap-1">
                <MapPin size={13} /> {business.city}
              </span>
              <span className="flex items-center gap-1 font-token">
                <Star size={13} className="fill-warning text-warning" />
                {business.ratingsAverage > 0 ? business.ratingsAverage.toFixed(1) : "New"} ({business.ratingsCount})
              </span>
            </div>
          </div>
        </div>
      </div>

      {business.description && (
        <p className="mb-8 text-sm leading-relaxed text-text-muted">{business.description}</p>
      )}

      {/* Join queue card */}
      <Card className="mb-10 border-accent/30">
        <CardContent className="space-y-5 p-6">
          <h2 className="font-display text-sm font-semibold text-text">Join a queue</h2>

          {branches.length === 0 || services.length === 0 ? (
            <p className="text-sm text-text-muted">This business hasn&apos;t set up branches or services yet.</p>
          ) : (
            <>
              <div className="space-y-2">
                <p className="text-xs font-medium uppercase tracking-wide text-text-muted">Branch</p>
                <div className="flex flex-wrap gap-2">
                  {branches.map((b) => (
                    <button
                      key={b._id}
                      onClick={() => setSelectedBranch(b._id)}
                      className={cn(
                        "rounded-[var(--radius-control)] border px-3 py-2 text-left text-sm transition-colors",
                        selectedBranch === b._id
                          ? "border-accent bg-accent/10 text-text"
                          : "border-border bg-bg text-text-muted hover:bg-surface-hover"
                      )}
                    >
                      <span className="block font-medium text-text">{b.name}</span>
                      <span className="block text-xs">{b.location?.address}</span>
                      <Badge
                        variant={b.status === "open" ? "live" : "secondary"}
                        pulse={b.status === "open"}
                        className="mt-1"
                      >
                        {b.status === "open" ? "Accepting tokens" : b.status === "paused" ? "Paused" : "Closed"}
                      </Badge>
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <p className="text-xs font-medium uppercase tracking-wide text-text-muted">Service</p>
                <div className="flex flex-wrap gap-2">
                  {services.map((s) => (
                    <button
                      key={s._id}
                      onClick={() => setSelectedService(s._id)}
                      className={cn(
                        "flex items-center gap-2 rounded-[var(--radius-control)] border px-3 py-2 text-sm transition-colors",
                        selectedService === s._id
                          ? "border-accent bg-accent/10 text-text"
                          : "border-border bg-bg text-text-muted hover:bg-surface-hover"
                      )}
                    >
                      <span className="font-medium text-text">{s.serviceName}</span>
                      <span className="flex items-center gap-1 text-xs">
                        <Clock size={12} /> ~{s.avgServiceTime}m
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              <Button onClick={handleJoin} disabled={joining} className="w-full sm:w-auto">
                {joining ? "Joining…" : "Get my token"} <ArrowRight size={16} />
              </Button>
            </>
          )}
        </CardContent>
      </Card>

      {/* Reviews */}
      <div className="space-y-4">
        <h2 className="font-display text-sm font-semibold text-text">Reviews</h2>
        {reviews.length === 0 ? (
          <p className="text-sm text-text-muted">No reviews yet — be the first after your visit.</p>
        ) : (
          <div className="space-y-3">
            {reviews.map((r) => {
              const reviewer = typeof r.userId === "object" ? r.userId : null;
              return (
                <Card key={r._id}>
                  <CardContent className="space-y-1.5 p-4">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-text">{reviewer?.name ?? "Customer"}</span>
                      <span className="flex items-center gap-1 font-token text-xs text-warning">
                        <Star size={12} className="fill-warning" /> {r.rating}
                      </span>
                    </div>
                    {r.comment && <p className="text-sm text-text-muted">{r.comment}</p>}
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
