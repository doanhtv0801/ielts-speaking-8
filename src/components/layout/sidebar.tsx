"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Mic } from "lucide-react";
import { NAV_ITEMS } from "@/lib/nav-items";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:border-r lg:border-border lg:bg-card">
      <div className="flex items-center gap-2 px-6 py-5">
        <div className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
          <Mic className="size-4" />
        </div>
        <div className="leading-tight">
          <p className="text-sm font-semibold">IELTS Speaking 8.0</p>
          <p className="text-xs text-muted-foreground">Mission365</p>
        </div>
      </div>

      <nav className="flex-1 space-y-1 px-3 py-2">
        {NAV_ITEMS.map((item) => {
          const active = pathname === item.href || pathname.startsWith(item.href + "/");
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center justify-between gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                active ? "bg-accent text-accent-foreground" : "text-muted-foreground hover:bg-secondary hover:text-foreground"
              )}
            >
              <span className="flex items-center gap-2.5">
                <Icon className="size-4" />
                {item.label}
              </span>
              {item.comingSoon && (
                <Badge variant="secondary" className="text-[10px]">Soon</Badge>
              )}
            </Link>
          );
        })}
      </nav>

      <div className="px-4 py-4 text-xs text-muted-foreground">
        <p>Estimated bands only.</p>
        <p>Not an official IELTS score.</p>
      </div>
    </aside>
  );
}
