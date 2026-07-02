"use client";

import Link from "next/link";
import { ArrowRight, Search, Bell, TimerReset, Building2, Stethoscope, Scissors, Landmark, Briefcase, UtensilsCrossed } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { TokenBoard } from "@/components/token-board";
import { useAuth } from "@/hooks/use-auth";

const categories = [
  { label: "Canteens", icon: UtensilsCrossed, value: "canteen" },
  { label: "Clinics", icon: Stethoscope, value: "clinic" },
  { label: "Salons", icon: Scissors, value: "salon" },
  { label: "Banks", icon: Landmark, value: "bank" },
  { label: "Offices", icon: Briefcase, value: "office" },
  { label: "More", icon: Building2, value: "" },
];

const steps = [
  {
    title: "Find a service",
    body: "Search businesses by category, city, wait time, or rating.",
    icon: Search,
  },
  {
    title: "Join the queue",
    body: "Get a token instantly — no app download, no standing in line.",
    icon: TimerReset,
  },
  {
    title: "Get notified",
    body: "Track your position live and get an email when your turn is near.",
    icon: Bell,
  },
];

export default function LandingPage() {
  const { user, hydrated } = useAuth();
  const isOwner = user?.role === "business_owner" || user?.role === "admin";

  return (
    <div>
      {/* Hero */}
      <section className="mx-auto max-w-6xl px-4 pt-16 pb-20 sm:px-6 sm:pt-24">
        <div className="grid items-center gap-12 lg:grid-cols-2">
          <div className="space-y-6">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface px-3 py-1 text-xs font-medium text-text-muted">
              <span className="h-1.5 w-1.5 rounded-full bg-live animate-pulse-live" />
              Live queues, right now
            </span>
            <h1 className="font-display text-4xl font-semibold leading-[1.1] tracking-tight text-text sm:text-5xl">
              Skip the line.
              <br />
              Keep your time.
            </h1>
            <p className="max-w-md text-base leading-relaxed text-text-muted">
              QueueLess turns physical queues into virtual tokens. Book a spot at your
              canteen, clinic, salon, bank, or office — then go about your day until
              it&apos;s your turn.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link href="/businesses">
                <Button size="lg">
                  Find a queue <ArrowRight size={16} />
                </Button>
              </Link>
              {hydrated && user ? (
                <Link href={isOwner ? "/owner" : "/dashboard"}>
                  <Button size="lg" variant="secondary">
                    {isOwner ? "Business dashboard" : "My queues"}
                  </Button>
                </Link>
              ) : (
                <Link href="/register">
                  <Button size="lg" variant="secondary">
                    List your business
                  </Button>
                </Link>
              )}
            </div>
          </div>

          <TokenBoard currentToken={42} yourToken={47} status="waiting" />
        </div>
      </section>

      {/* Categories */}
      <section className="border-t border-border bg-surface/40">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
          <h2 className="mb-6 font-display text-sm font-semibold uppercase tracking-wide text-text-muted">
            Browse by category
          </h2>
          <div className="grid grid-cols-3 gap-3 sm:grid-cols-6">
            {categories.map((c) => (
              <Link
                key={c.label}
                href={c.value ? `/businesses?category=${c.value}` : "/businesses"}
                className="group flex flex-col items-center gap-2 rounded-[var(--radius-card)] border border-border bg-surface p-4 text-center transition-colors hover:bg-surface-hover"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-accent/15 text-accent transition-transform group-hover:scale-105">
                  <c.icon size={18} />
                </div>
                <span className="text-xs font-medium text-text">{c.label}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
        <div className="mb-10 max-w-lg">
          <h2 className="font-display text-2xl font-semibold tracking-tight text-text">How it works</h2>
          <p className="mt-2 text-sm text-text-muted">Three steps between you and a shorter wait.</p>
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          {steps.map((s, i) => (
            <Card key={s.title}>
              <CardContent className="space-y-3 p-6">
                <div className="flex items-center justify-between">
                  <div className="flex h-10 w-10 items-center justify-center rounded-[var(--radius-control)] bg-accent/15 text-accent">
                    <s.icon size={18} />
                  </div>
                  <span className="font-token text-xs text-text-muted">0{i + 1}</span>
                </div>
                <h3 className="font-display text-sm font-semibold text-text">{s.title}</h3>
                <p className="text-sm leading-relaxed text-text-muted">{s.body}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* CTA */}
      {hydrated && !user && (
        <section className="border-t border-border">
          <div className="mx-auto max-w-6xl px-4 py-16 text-center sm:px-6">
            <h2 className="font-display text-2xl font-semibold tracking-tight text-text">
              Ready to stop waiting in line?
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-text-muted">
              Join QueueLess free and get your first token in under a minute.
            </p>
            <Link href="/register">
              <Button size="lg" className="mt-6">
                Get started <ArrowRight size={16} />
              </Button>
            </Link>
          </div>
        </section>
      )}

      {hydrated && user && (
        <section className="border-t border-border">
          <div className="mx-auto max-w-6xl px-4 py-16 text-center sm:px-6">
            <h2 className="font-display text-2xl font-semibold tracking-tight text-text">
              Welcome back, {user.name.split(" ")[0]}.
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-text-muted">
              {isOwner
                ? "Jump into your business dashboard to run today's queues."
                : "Find your next queue, or check in on a token you've already got."}
            </p>
            <Link href={isOwner ? "/owner" : "/businesses"}>
              <Button size="lg" className="mt-6">
                {isOwner ? "Go to dashboard" : "Find a queue"} <ArrowRight size={16} />
              </Button>
            </Link>
          </div>
        </section>
      )}
    </div>
  );
}
