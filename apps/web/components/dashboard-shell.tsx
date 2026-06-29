"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import {
  Bell,
  Boxes,
  ChevronDown,
  CircleUserRound,
  CreditCard,
  FileText,
  FolderKanban,
  GitPullRequest,
  LayoutDashboard,
  Menu,
  Moon,
  Search,
  Settings,
  Sparkles,
  Sun,
  Warehouse,
} from "lucide-react";
import { signOut, useSession } from "@repo/auth/client";
import { useTheme } from "next-themes";
import { Button } from "~/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "~/components/ui/dropdown-menu";
import { Sheet, SheetContent, SheetTrigger } from "~/components/ui/sheet";
import { Skeleton } from "~/components/ui/skeleton";
import { cn } from "~/lib/utils";
const nav = [
  ["Dashboard", "/dashboard", LayoutDashboard],
  ["Projects", "/dashboard/projects", FolderKanban],
  ["Workspaces", "/dashboard/workspaces", Warehouse],
  ["Repositories", "#", Boxes],
  ["Feature Requests", "/dashboard/feature-requests", Sparkles],
  ["PRDs", "/dashboard/prds", FileText],
  ["Task Board", "/dashboard/tasks", GitPullRequest],
  ["Billing", "#", CreditCard],
  ["Settings", "/dashboard/settings", Settings],
] as const;
function Sidebar() {
  const path = usePathname();
  return (
    <aside className="flex h-full w-64 flex-col border-r bg-sidebar">
      <div className="flex h-16 items-center gap-2 px-5">
        <div className="grid size-8 place-items-center rounded-lg bg-indigo-600 text-sm font-bold text-white">
          S
        </div>
        <span className="font-semibold">ShipFlow AI</span>
      </div>
      <div className="px-3">
        <button className="flex w-full items-center gap-3 rounded-lg border bg-background px-3 py-2 text-left text-sm shadow-xs">
          <div className="grid size-7 place-items-center rounded-md bg-indigo-100 text-xs font-bold text-indigo-700">
            A
          </div>
          <span className="min-w-0 flex-1 truncate">Acme Inc.</span>
          <ChevronDown className="size-4 text-muted-foreground" />
        </button>
      </div>
      <nav className="mt-5 flex-1 space-y-1 px-3">
        {nav.map(([label, href, Icon]) => (
          <Link
            key={label}
            href={href}
            className={cn(
              "flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-muted-foreground transition-colors hover:bg-sidebar-accent hover:text-foreground",
              path === href && "bg-sidebar-accent font-medium text-foreground",
            )}
          >
            <Icon className="size-4" />
            {label}
          </Link>
        ))}
      </nav>
      <div className="border-t p-4 text-xs text-muted-foreground">Phase 1 · Foundation</div>
    </aside>
  );
}
export function DashboardShell({ children }: { children: React.ReactNode }) {
  const session = useSession();
  const router = useRouter();
  const { theme, setTheme } = useTheme();
  useEffect(() => {
    if (!session.isPending && !session.data) router.replace("/auth/signin");
  }, [session, router]);
  if (session.isPending || !session.data)
    return (
      <div className="grid min-h-screen place-items-center">
        <div className="space-y-3">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-4 w-64" />
        </div>
      </div>
    );
  const user = session.data.user;
  return (
    <div className="flex min-h-screen bg-muted/20">
      <div className="hidden lg:block">
        <Sidebar />
      </div>
      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b bg-background/90 px-4 backdrop-blur md:px-7">
          <div className="flex items-center gap-3">
            <Sheet>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="lg:hidden">
                  <Menu />
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="w-64 p-0">
                <Sidebar />
              </SheetContent>
            </Sheet>
            <div>
              <p className="text-sm font-medium">Product Workspace</p>
              <p className="text-xs text-muted-foreground">Acme Inc. / Product</p>
            </div>
          </div>
          <div className="flex items-center gap-1">
            <Button variant="ghost" size="icon">
              <Search />
            </Button>
            <Button variant="ghost" size="icon">
              <Bell />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            >
              {theme === "dark" ? <Sun /> : <Moon />}
            </Button>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="ml-1 gap-2 px-2">
                  <div className="grid size-8 place-items-center rounded-full bg-indigo-100 text-xs font-semibold text-indigo-700">
                    {user.name?.slice(0, 2).toUpperCase()}
                  </div>
                  <ChevronDown className="size-3" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel>
                  <p>{user.name}</p>
                  <p className="font-normal text-muted-foreground">{user.email}</p>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link href="/dashboard/profile">
                    <CircleUserRound />
                    Profile
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() =>
                    signOut({ fetchOptions: { onSuccess: () => router.push("/auth/signin") } })
                  }
                >
                  Sign out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>
        <main className="p-4 md:p-8">{children}</main>
      </div>
    </div>
  );
}
