"use client";

import { useEffect, useState, use as usePromise } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { Plus, MapPin, Clock, ArrowRight, Store, ListChecks } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/empty-state";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { businessApi, branchApi, serviceApi, getApiErrorMessage } from "@/lib/api";
import type { Business, Branch, Service } from "@/lib/types";

export default function OwnerBusinessDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = usePromise(params);

  const [business, setBusiness] = useState<Business | null>(null);
  const [loading, setLoading] = useState(true);

  const [branchOpen, setBranchOpen] = useState(false);
  const [branchName, setBranchName] = useState("");
  const [branchAddress, setBranchAddress] = useState("");
  const [branchCity, setBranchCity] = useState("");
  const [savingBranch, setSavingBranch] = useState(false);

  const [serviceOpen, setServiceOpen] = useState(false);
  const [serviceName, setServiceName] = useState("");
  const [avgTime, setAvgTime] = useState("5");
  const [price, setPrice] = useState("");
  const [savingService, setSavingService] = useState(false);

  const load = () => {
    setLoading(true);
    businessApi
      .get(id)
      .then((res) => setBusiness(res.data.data.business))
      .finally(() => setLoading(false));
  };

  useEffect(load, [id]);

  const handleAddBranch = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingBranch(true);
    try {
      await branchApi.create(id, { name: branchName, address: branchAddress, city: branchCity });
      toast.success("Branch added");
      setBranchOpen(false);
      setBranchName("");
      setBranchAddress("");
      setBranchCity("");
      load();
    } catch (err) {
      toast.error(getApiErrorMessage(err).message);
    } finally {
      setSavingBranch(false);
    }
  };

  const handleAddService = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingService(true);
    try {
      await serviceApi.create(id, {
        serviceName,
        avgServiceTime: Number(avgTime),
        price: price ? Number(price) : undefined,
      });
      toast.success("Service added");
      setServiceOpen(false);
      setServiceName("");
      setAvgTime("5");
      setPrice("");
      load();
    } catch (err) {
      toast.error(getApiErrorMessage(err).message);
    } finally {
      setSavingService(false);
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

  if (!business) return null;

  const branches = business.branches as Branch[];
  const services = business.services as Service[];

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <div className="mb-8">
        <p className="text-xs font-medium uppercase tracking-wide text-text-muted">
          <Link href="/owner" className="hover:text-accent">Business dashboard</Link> / {business.name}
        </p>
        <h1 className="font-display text-2xl font-semibold tracking-tight text-text">{business.name}</h1>
      </div>

      <Tabs defaultValue="branches">
        <TabsList>
          <TabsTrigger value="branches">Branches</TabsTrigger>
          <TabsTrigger value="services">Services</TabsTrigger>
        </TabsList>

        <TabsContent value="branches">
          <div className="mb-4 flex justify-end">
            <Dialog open={branchOpen} onOpenChange={setBranchOpen}>
              <DialogTrigger asChild>
                <Button size="sm">
                  <Plus size={14} /> Add branch
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Add a branch</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleAddBranch} className="space-y-4">
                  <div className="space-y-1.5">
                    <Label htmlFor="branch-name">Branch name</Label>
                    <Input id="branch-name" required value={branchName} onChange={(e) => setBranchName(e.target.value)} />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="branch-address">Address</Label>
                    <Input id="branch-address" required value={branchAddress} onChange={(e) => setBranchAddress(e.target.value)} />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="branch-city">City</Label>
                    <Input id="branch-city" required value={branchCity} onChange={(e) => setBranchCity(e.target.value)} />
                  </div>
                  <DialogFooter>
                    <Button type="submit" disabled={savingBranch}>
                      {savingBranch ? "Adding…" : "Add branch"}
                    </Button>
                  </DialogFooter>
                </form>
              </DialogContent>
            </Dialog>
          </div>

          {branches.length === 0 ? (
            <EmptyState icon={Store} title="No branches yet" description="Add a branch to start a queue there." />
          ) : (
            <div className="grid gap-3 sm:grid-cols-2">
              {branches.map((b) => (
                <Link key={b._id} href={`/owner/branches/${b._id}`}>
                  <Card className="h-full transition-colors hover:bg-surface-hover">
                    <CardContent className="space-y-2 p-5">
                      <div className="flex items-start justify-between">
                        <h3 className="font-display text-sm font-semibold text-text">{b.name}</h3>
                        <Badge variant={b.status === "open" ? "live" : "secondary"} pulse={b.status === "open"}>
                          {b.status}
                        </Badge>
                      </div>
                      <p className="flex items-center gap-1 text-xs text-text-muted">
                        <MapPin size={12} /> {b.location?.address}, {b.location?.city}
                      </p>
                      <span className="flex items-center gap-1 text-xs font-medium text-accent">
                        Manage live queue <ArrowRight size={12} />
                      </span>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="services">
          <div className="mb-4 flex justify-end">
            <Dialog open={serviceOpen} onOpenChange={setServiceOpen}>
              <DialogTrigger asChild>
                <Button size="sm">
                  <Plus size={14} /> Add service
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Add a service</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleAddService} className="space-y-4">
                  <div className="space-y-1.5">
                    <Label htmlFor="svc-name">Service name</Label>
                    <Input id="svc-name" required value={serviceName} onChange={(e) => setServiceName(e.target.value)} />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1.5">
                      <Label htmlFor="svc-time">Avg. time (min)</Label>
                      <Input id="svc-time" type="number" min={1} required value={avgTime} onChange={(e) => setAvgTime(e.target.value)} />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="svc-price">Price (optional)</Label>
                      <Input id="svc-price" type="number" min={0} value={price} onChange={(e) => setPrice(e.target.value)} />
                    </div>
                  </div>
                  <DialogFooter>
                    <Button type="submit" disabled={savingService}>
                      {savingService ? "Adding…" : "Add service"}
                    </Button>
                  </DialogFooter>
                </form>
              </DialogContent>
            </Dialog>
          </div>

          {services.length === 0 ? (
            <EmptyState icon={ListChecks} title="No services yet" description="Add a service so customers can join a queue." />
          ) : (
            <div className="grid gap-3 sm:grid-cols-2">
              {services.map((s) => (
                <Card key={s._id}>
                  <CardContent className="flex items-center justify-between p-5">
                    <span className="font-display text-sm font-semibold text-text">{s.serviceName}</span>
                    <span className="flex items-center gap-1 text-xs text-text-muted">
                      <Clock size={12} /> ~{s.avgServiceTime}m
                    </span>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
