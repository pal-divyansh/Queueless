"use client";

import Link from "next/link";
import { useState } from "react";
import { LayoutGrid, History, LogOut, Menu, X, Building2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ThemeToggle } from "@/components/theme-toggle";
import { useAuth } from "@/hooks/use-auth";

export function Navbar() {
  const { user, hydrated, logout } = useAuth();
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-bg/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2 font-display text-lg font-semibold">
          <span className="flex h-7 w-7 items-center justify-center rounded-[var(--radius-control)] bg-accent font-token text-sm text-white">
            Q
          </span>
          QueueLess
        </Link>

        <nav className="hidden items-center gap-1 md:flex">
          <Link href="/businesses">
            <Button variant="ghost" size="sm">
              Browse
            </Button>
          </Link>
          {hydrated && user && (
            <>
              <Link href="/dashboard">
                <Button variant="ghost" size="sm">
                  My queues
                </Button>
              </Link>
              <Link href="/history">
                <Button variant="ghost" size="sm">
                  History
                </Button>
              </Link>
              {(user.role === "business_owner" || user.role === "admin") && (
                <Link href="/owner">
                  <Button variant="ghost" size="sm">
                    Business dashboard
                  </Button>
                </Link>
              )}
            </>
          )}
        </nav>

        <div className="flex items-center gap-2">
          <ThemeToggle />
          {hydrated && user ? (
            <div className="hidden items-center gap-2 sm:flex">
              <Avatar className="h-8 w-8">
                <AvatarImage src={user.avatar} alt={user.name} />
                <AvatarFallback>{user.name.charAt(0).toUpperCase()}</AvatarFallback>
              </Avatar>
              <Button variant="ghost" size="icon" onClick={logout} aria-label="Log out">
                <LogOut size={16} />
              </Button>
            </div>
          ) : (
            hydrated && (
              <div className="hidden gap-2 sm:flex">
                <Link href="/login">
                  <Button variant="ghost" size="sm">
                    Log in
                  </Button>
                </Link>
                <Link href="/register">
                  <Button size="sm">Sign up</Button>
                </Link>
              </div>
            )
          )}

          <button
            className="inline-flex h-9 w-9 items-center justify-center rounded-[var(--radius-control)] border border-border text-text md:hidden"
            onClick={() => setOpen((v) => !v)}
            aria-label="Toggle menu"
          >
            {open ? <X size={16} /> : <Menu size={16} />}
          </button>
        </div>
      </div>

      {open && (
        <div className="space-y-1 border-t border-border px-4 py-3 md:hidden">
          <Link href="/businesses" className="flex items-center gap-2 rounded-[var(--radius-control)] px-3 py-2 text-sm hover:bg-surface" onClick={() => setOpen(false)}>
            <LayoutGrid size={15} /> Browse
          </Link>
          {user && (
            <>
              <Link href="/dashboard" className="flex items-center gap-2 rounded-[var(--radius-control)] px-3 py-2 text-sm hover:bg-surface" onClick={() => setOpen(false)}>
                <LayoutGrid size={15} /> My queues
              </Link>
              <Link href="/history" className="flex items-center gap-2 rounded-[var(--radius-control)] px-3 py-2 text-sm hover:bg-surface" onClick={() => setOpen(false)}>
                <History size={15} /> History
              </Link>
              {(user.role === "business_owner" || user.role === "admin") && (
                <Link href="/owner" className="flex items-center gap-2 rounded-[var(--radius-control)] px-3 py-2 text-sm hover:bg-surface" onClick={() => setOpen(false)}>
                  <Building2 size={15} /> Business dashboard
                </Link>
              )}
              <button onClick={logout} className="flex w-full items-center gap-2 rounded-[var(--radius-control)] px-3 py-2 text-left text-sm text-danger hover:bg-surface">
                <LogOut size={15} /> Log out
              </button>
            </>
          )}
          {!user && (
            <div className="flex gap-2 pt-2">
              <Link href="/login" className="flex-1" onClick={() => setOpen(false)}>
                <Button variant="secondary" className="w-full">Log in</Button>
              </Link>
              <Link href="/register" className="flex-1" onClick={() => setOpen(false)}>
                <Button className="w-full">Sign up</Button>
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
