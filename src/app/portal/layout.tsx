"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

import { PortalDataProvider, usePortalData } from "@/context/PortalDataContext";

function PortalNavContent({
  children,
  user,
  handleLogout,
  themeColor,
}: {
  children: React.ReactNode;
  user: any;
  handleLogout: () => void;
  themeColor: string;
}) {
  const pathname = usePathname();
  const { prefetchTab, unsyncedCount, syncStatus, isSyncing, retrySync } = usePortalData();

  const isAuthExpired = syncStatus?.toLowerCase().includes("session expired");
  const isNotSynced =
    unsyncedCount > 0 ||
    isAuthExpired ||
    syncStatus === "Offline" ||
    syncStatus === "Sync incomplete";

  const navItems = [
    { name: "Dashboard", href: "/portal", icon: "📊", tabKey: "dashboard" as const },
    { name: "Transactions", href: "/portal/transactions", icon: "💸", tabKey: "transactions" as const },
    { name: "Analytics", href: "/portal/analytics", icon: "📈", tabKey: "analytics" as const },
    { name: "Calendar", href: "/portal/calendar", icon: "📅", tabKey: "calendar" as const },
    { name: "Settings", href: "/portal/settings", icon: "⚙️", tabKey: "settings" as const },
  ];

  return (
    <div className="flex h-screen w-screen flex-col md:flex-row overflow-hidden bg-zinc-950 text-slate-100 font-sans">
      {/* Sidebar for Desktop */}
      <aside className="hidden md:flex w-64 flex-col border-r border-zinc-800/80 bg-zinc-900/40 backdrop-blur-xl">
        <div className="flex h-16 items-center px-6 border-b border-zinc-800/80 gap-3">
          <div 
            className="flex h-8 w-8 items-center justify-center rounded-lg font-bold text-white shadow-md"
            style={{ backgroundColor: themeColor }}
          >
            M
          </div>
          <span className="text-lg font-bold tracking-tight text-white">MoneyManage</span>
        </div>

        <nav className="flex-1 space-y-1.5 px-4 py-6">
          {navItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.name}
                href={item.href}
                onMouseEnter={() => prefetchTab(item.tabKey)}
                onTouchStart={() => prefetchTab(item.tabKey)}
                className={`flex items-center gap-3 px-3 py-2.5 text-sm font-medium rounded-xl transition ${
                  isActive
                    ? "text-white"
                    : "text-slate-400 hover:bg-zinc-800/60 hover:text-white"
                }`}
                style={isActive ? { backgroundColor: themeColor, boxShadow: `0 10px 15px -3px ${themeColor}30` } : {}}
              >
                <span className="text-lg">{item.icon}</span>
                {item.name}
              </Link>
            );
          })}
        </nav>

        {/* User Card */}
        <div className="border-t border-zinc-800/80 p-4">
          <div className="flex items-center justify-between">
            <div className="truncate pr-2">
              <p className="text-sm font-semibold text-white truncate">{user?.name}</p>
              <p className="text-xs text-slate-500 truncate">{user?.email}</p>
            </div>
            <button
              onClick={handleLogout}
              className="text-slate-400 hover:text-rose-400 transition p-2 rounded-lg hover:bg-zinc-800/40"
              title="Logout"
            >
              🚪
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile Header */}
      <header className="flex md:hidden h-16 items-center justify-between border-b border-zinc-800/80 bg-zinc-900/70 backdrop-blur-xl px-5">
        <div className="flex items-center gap-3">
          <div 
            className="flex h-9 w-9 items-center justify-center rounded-xl font-bold text-white text-sm shadow-md"
            style={{ backgroundColor: themeColor }}
          >
            M
          </div>
          <span className="text-base font-bold text-white tracking-tight">MoneyManage</span>
        </div>
        <button
          onClick={handleLogout}
          className="h-10 w-10 flex items-center justify-center text-slate-400 hover:text-rose-400 active:scale-95 rounded-xl bg-zinc-800/50 text-lg transition"
          title="Logout"
        >
          🚪
        </button>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto pb-28 md:pb-8 p-4 md:p-8">
        <div className="mx-auto max-w-5xl">
          {isNotSynced && (
            <div
              className={`mb-4 flex items-center justify-between gap-3 rounded-2xl border px-4 py-3.5 shadow-lg ${
                isAuthExpired
                  ? "border-rose-500/40 bg-rose-500/15 text-rose-200"
                  : "border-amber-500/40 bg-amber-500/15 text-amber-100"
              }`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <span className="text-xl shrink-0">{isAuthExpired ? "🔒" : "⚠️"}</span>
                <div className="min-w-0">
                  <p className="text-sm font-bold leading-tight">
                    {isAuthExpired
                      ? "Session Expired — Not Synced"
                      : "Latest Data Not Synced With Cloud"}
                  </p>
                  <p className="text-xs opacity-85 mt-0.5 truncate">
                    {isAuthExpired
                      ? "Please log in again to save your latest changes."
                      : unsyncedCount > 0
                        ? `${unsyncedCount} ${unsyncedCount === 1 ? "change" : "changes"} waiting to sync.`
                        : syncStatus === "Offline"
                          ? "You appear to be offline."
                          : "Cloud sync could not finish."}
                  </p>
                </div>
              </div>
              {isAuthExpired ? (
                <button
                  onClick={handleLogout}
                  className="shrink-0 rounded-xl bg-rose-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-rose-500 active:scale-95 transition cursor-pointer"
                >
                  Log In
                </button>
              ) : (
                <button
                  onClick={() => retrySync()}
                  disabled={isSyncing}
                  className="shrink-0 rounded-xl bg-amber-500 px-3.5 py-2 text-xs font-bold text-zinc-950 hover:bg-amber-400 active:scale-95 disabled:opacity-50 transition cursor-pointer"
                >
                  {isSyncing ? "Syncing..." : "Retry"}
                </button>
              )}
            </div>
          )}
          {children}
        </div>
      </main>

      {/* Bottom navigation bar for Mobile PWAs - Large, thumb-friendly touch targets */}
      <nav className="flex md:hidden fixed bottom-0 left-0 right-0 h-20 border-t border-zinc-800/80 bg-zinc-900/90 backdrop-blur-xl justify-around items-center z-50 px-2 pb-safe shadow-2xl">
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.name}
              href={item.href}
              onMouseEnter={() => prefetchTab(item.tabKey)}
              onTouchStart={() => prefetchTab(item.tabKey)}
              className={`flex flex-col items-center justify-center flex-1 h-full py-1.5 transition active:scale-95 ${
                isActive ? "font-bold" : "text-slate-400 hover:text-slate-200"
              }`}
              style={isActive ? { color: themeColor } : {}}
            >
              <div 
                className={`flex items-center justify-center rounded-2xl px-3 py-1 transition-all ${
                  isActive ? "scale-105" : ""
                }`}
                style={isActive ? { backgroundColor: `${themeColor}20` } : {}}
              >
                <span className="text-2xl">{item.icon}</span>
              </div>
              <span className={`text-[11px] sm:text-xs mt-0.5 tracking-tight ${isActive ? "font-bold text-white" : "font-medium text-slate-400"}`}>
                {item.name}
              </span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}

export default function PortalLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [authorized, setAuthorized] = useState(false);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<any>(null);

  const [themeColor, setThemeColor] = useState("#3b82f6");

  const loadTheme = () => {
    const savedAccent = localStorage.getItem("theme_accent");
    if (savedAccent) setThemeColor(savedAccent);
  };

  useEffect(() => {
    loadTheme();
    if (typeof window !== "undefined") {
      window.addEventListener("theme-changed", loadTheme);
    }
    return () => {
      if (typeof window !== "undefined") {
        window.removeEventListener("theme-changed", loadTheme);
      }
    };
  }, []);

  useEffect(() => {
    const token = localStorage.getItem("token") || sessionStorage.getItem("token");
    const userStr = localStorage.getItem("user");
    const isAuthPage = pathname === "/portal/login" || pathname === "/portal/register";

    if (!token || !userStr) {
      if (isAuthPage) {
        setLoading(false);
        return;
      }
      router.replace("/portal/login");
      return;
    }

    try {
      const parsedUser = JSON.parse(userStr);
      setUser(parsedUser);
      setAuthorized(true);

      if (isAuthPage) {
        router.replace("/portal");
        return;
      }
    } catch {
      if (isAuthPage) {
        setLoading(false);
        return;
      }
      router.replace("/portal/login");
    } finally {
      setLoading(false);
    }
  }, [pathname, router]);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    sessionStorage.removeItem("token");
    router.replace("/portal/login");
  };

  if (loading) {
    return (
      <div className="flex h-screen w-screen items-center justify-center bg-zinc-950">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-blue-500 border-t-transparent" />
      </div>
    );
  }

  const isAuthPage = pathname === "/portal/login" || pathname === "/portal/register";
  if (isAuthPage) {
    return <div className="min-h-screen bg-zinc-950 text-slate-100">{children}</div>;
  }

  if (!authorized) {
    return null;
  }

  return (
    <PortalDataProvider>
      <PortalNavContent user={user} handleLogout={handleLogout} themeColor={themeColor}>
        {children}
      </PortalNavContent>
    </PortalDataProvider>
  );
}
