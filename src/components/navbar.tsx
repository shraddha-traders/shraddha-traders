"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Car, User, ShieldAlert } from "lucide-react";

export function Navbar() {
  return (
    <nav className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2 group">
          <div className="bg-primary p-2 rounded-lg group-hover:bg-accent transition-colors">
            <Car className="text-white h-5 w-5" />
          </div>
          <span className="text-xl font-headline font-bold tracking-wider">SHRADDHA</span>
        </Link>

        <div className="flex items-center gap-4">
          <Link href="/my-bookings">
            <Button variant="ghost" className="gap-2 text-muted-foreground hover:text-white">
              <User className="h-4 w-4" />
              <span className="hidden sm:inline">My Bookings</span>
            </Button>
          </Link>
          <Link href="/admin/login">
            <Button variant="outline" className="gap-2 border-primary/50 text-primary-foreground hover:bg-primary/10">
              <ShieldAlert className="h-4 w-4" />
              <span className="hidden sm:inline">Admin</span>
            </Button>
          </Link>
        </div>
      </div>
    </nav>
  );
}