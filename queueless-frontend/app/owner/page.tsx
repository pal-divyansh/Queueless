"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { Building2, Plus, MapPin, Star } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/empty-state";
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { CATEGORIES } from "@/lib/constants";
import { businessApi, getApiErrorMessage } from "@/lib/api";
import type { Business, BusinessCategory, Branch, Service } from "@/lib/types";

export default function OwnerDashboardPage() {
  const [businesses, setBusinesses] = useState<Business[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [creating, setCreating] = useState(false);

  const [name, setName] = useState("");
  const [category, setCategory] = useState<BusinessCategory>("canteen");
  const [city, setCity] = useState("");
  const [address, setAddress] = useState("");
  const [description, setDescription] = useState("");

  const load = () => {
    setLoading(true);
    businessApi
      .mine()
      .then((res) => setBusinesses(res.data.data.businesses))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreating(true);
    try {
      await businessApi.create({ name, category, city, address, description });
      toast.success("Business created");
      setOpen(false);
      setName("");
      setCity("");
      setAddress("");
      setDescription("");
      load();
    } catch (err) {
      toast.error(getApiErrorMessage(err).message);
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-semibold tracking-tight text-text">Business dashboard</h1>
          <p className="text-sm text-text-muted">Manage your businesses, branches, and live queues.</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button size="sm">
              <Plus size={15} /> New business
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create a business</DialogTitle>
              <DialogDescription>You&apos;ll add branches and services next.</DialogDescription>
            </DialogHeader>
            <form onSubmit={handleCreate} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="biz-name">Business name</Label>
                <Input id="biz-name" required value={name} onChange={(e) => setName(e.target.value)} />
              </div>
              <div className="space-y-1.5">
                <Label>Category</Label>
                <Select value={category} onValueChange={(v) => setCategory(v as BusinessCategory)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {CATEGORIES.map((c) => (
                      <SelectItem key={c.value} value={c.value}>
                        {c.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label htmlFor="biz-city">City</Label>
                  <Input id="biz-city" required value={city} onChange={(e) => setCity(e.target.value)} />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="biz-address">Address</Label>
                  <Input id="biz-address" value={address} onChange={(e) => setAddress(e.target.value)} />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="biz-desc">Description</Label>
                <Textarea id="biz-desc" value={description} onChange={(e) => setDescription(e.target.value)} />
              </div>
              <DialogFooter>
                <Button type="submit" disabled={creating}>
                  {creating ? "Creating…" : "Create business"}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2">
          {Array.from({ length: 2 }).map((_, i) => (
            <Skeleton key={i} className="h-32 w-full" />
          ))}
        </div>
      ) : businesses.length === 0 ? (
        <EmptyState
          icon={Building2}
          title="No businesses yet"
          description="Create your first business to start managing queues."
          action={<Button size="sm" onClick={() => setOpen(true)}>Create a business</Button>}
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {businesses.map((b) => {
            const branches = b.branches as Branch[];
            const services = b.services as Service[];
            return (
              <Link key={b._id} href={`/owner/businesses/${b._id}`}>
                <Card className="h-full transition-colors hover:bg-surface-hover">
                  <CardContent className="space-y-3 p-5">
                    <div className="flex items-start justify-between">
                      <div>
                        <h3 className="font-display text-sm font-semibold text-text">{b.name}</h3>
                        <p className="flex items-center gap-1 text-xs text-text-muted">
                          <MapPin size={12} /> {b.city}
                        </p>
                      </div>
                      <Badge variant="secondary">{CATEGORIES.find((c) => c.value === b.category)?.label}</Badge>
                    </div>
                    <div className="flex items-center gap-4 text-xs text-text-muted">
                      <span>{branches.length} branch{branches.length !== 1 && "es"}</span>
                      <span>{services.length} service{services.length !== 1 && "s"}</span>
                      <span className="flex items-center gap-1 font-token">
                        <Star size={12} className="fill-warning text-warning" />
                        {b.ratingsAverage > 0 ? b.ratingsAverage.toFixed(1) : "New"}
                      </span>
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
