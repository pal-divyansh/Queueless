"use client";

import { useEffect, useState } from "react";
import { History as HistoryIcon } from "lucide-react";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/empty-state";
import { tokenApi } from "@/lib/api";
import { padToken } from "@/lib/utils";
import type { QueueToken, Queue, Branch, Business, Service, PaginationMeta } from "@/lib/types";
import { TOKEN_STATUS_LABEL } from "@/lib/constants";

const STATUS_VARIANT: Record<string, "default" | "secondary" | "success" | "destructive" | "warning"> = {
  waiting: "default",
  serving: "default",
  completed: "success",
  skipped: "warning",
  cancelled: "destructive",
};

export default function HistoryPage() {
  const [tokens, setTokens] = useState<QueueToken[]>([]);
  const [meta, setMeta] = useState<PaginationMeta | null>(null);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    tokenApi
      .history({ page, limit: 10 })
      .then((res) => {
        setTokens(res.data.data.tokens);
        setMeta(res.data.data.meta);
      })
      .finally(() => setLoading(false));
  }, [page]);

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <div className="mb-8">
        <h1 className="font-display text-2xl font-semibold tracking-tight text-text">Queue history</h1>
        <p className="text-sm text-text-muted">Every token you&apos;ve ever pulled.</p>
      </div>

      {loading ? (
        <div className="space-y-2">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-12 w-full" />
          ))}
        </div>
      ) : tokens.length === 0 ? (
        <EmptyState icon={HistoryIcon} title="No history yet" description="Tokens you join will appear here." />
      ) : (
        <>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Token</TableHead>
                <TableHead>Business</TableHead>
                <TableHead>Service</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Joined</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {tokens.map((t) => {
                const queue = typeof t.queueId === "object" ? (t.queueId as Queue) : null;
                const branch = queue && typeof queue.branchId === "object" ? (queue.branchId as Branch) : null;
                const service = queue && typeof queue.serviceId === "object" ? (queue.serviceId as Service) : null;
                const business = branch && typeof branch.businessId === "object" ? (branch.businessId as Business) : null;

                return (
                  <TableRow key={t._id}>
                    <TableCell className="font-token font-medium">{padToken(t.tokenNumber)}</TableCell>
                    <TableCell>{business?.name ?? "—"}</TableCell>
                    <TableCell className="text-text-muted">{service?.serviceName ?? "—"}</TableCell>
                    <TableCell>
                      <Badge variant={STATUS_VARIANT[t.status]}>{TOKEN_STATUS_LABEL[t.status]}</Badge>
                    </TableCell>
                    <TableCell className="text-text-muted">
                      {new Date(t.joinedAt).toLocaleDateString()}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>

          {meta && meta.totalPages > 1 && (
            <div className="mt-4 flex items-center justify-between text-sm text-text-muted">
              <span>
                Page {meta.page} of {meta.totalPages}
              </span>
              <div className="flex gap-2">
                <Button variant="secondary" size="sm" disabled={!meta.hasPrevPage} onClick={() => setPage((p) => p - 1)}>
                  Previous
                </Button>
                <Button variant="secondary" size="sm" disabled={!meta.hasNextPage} onClick={() => setPage((p) => p + 1)}>
                  Next
                </Button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
