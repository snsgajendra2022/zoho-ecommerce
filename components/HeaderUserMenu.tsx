"use client";
import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { useSession, signOut } from "next-auth/react";
import { FiUser, FiPackage, FiLogOut, FiChevronDown, FiSettings } from "react-icons/fi";
import toast from "react-hot-toast";
import { authLogout, getAuthToken } from "@/lib/api";
import { useProductStore } from "@/app/_zustand/store";
import { useThemeStore, themePresetsList } from "@/app/_zustand/themeStore";
import { useStore } from "@/context/StoreContext";
import { isReservedSlug } from "@/lib/storeUrl";

interface HeaderUserMenuProps {
  isMobile?: boolean;
  onItemClick?: () => void;
}

const HeaderUserMenu: React.FC<HeaderUserMenuProps> = ({ isMobile = false, onItemClick }) => {
  const { data: session, status: sessionStatus } = useSession();
  const [hasToken, setHasToken] = useState<boolean>(false);
  const [userLoginId, setUserLoginId] = useState<string>("");
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [isMounted, setIsMounted] = useState<boolean>(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const pathname = usePathname();
  const storeContext = useStore();

  const pathSegments = (pathname || "").split("/").filter(Boolean);
  const pathSlug = pathSegments[0] && !isReservedSlug(pathSegments[0]) ? pathSegments[0] : null;
  const storeSlug = storeContext?.storeSlug || pathSlug;

  const { themeId } = useThemeStore();
  const activeTheme =
    themePresetsList.find((t) => t.id === themeId) || themePresetsList[0];

  // Helper to sync local auth state with token
  const syncAuthState = () => {
    if (typeof window !== "undefined") {
      const token = getAuthToken();
      const loginId = localStorage.getItem("userLoginId") || "";
      setHasToken(!!token);
      setUserLoginId(loginId);
    }
  };

  useEffect(() => {
    setIsMounted(true);
    syncAuthState();

    const handleAuthChange = () => syncAuthState();
    const handleUnauthorizedEvent = () => {
      setHasToken(false);
      setUserLoginId("");
      setIsOpen(false);
    };

    const handleStorage = (e: StorageEvent) => {
      if (e.key === "access_token" || e.key === "userLoginId" || !e.key) {
        syncAuthState();
      }
    };

    window.addEventListener("auth:change", handleAuthChange);
    window.addEventListener("auth:unauthorized", handleUnauthorizedEvent);
    window.addEventListener("storage", handleStorage);

    return () => {
      window.removeEventListener("auth:change", handleAuthChange);
      window.removeEventListener("auth:unauthorized", handleUnauthorizedEvent);
      window.removeEventListener("storage", handleStorage);
    };
  }, []);

  // Dropdown close on outside click & Escape key
  useEffect(() => {
    if (!isOpen) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  const isAuthenticated = sessionStatus === "authenticated" || hasToken;

  const handleLogout = async () => {
    setIsOpen(false);
    if (onItemClick) onItemClick();

    // 1. Clear cart store
    useProductStore.getState().clearCart();

    // 2. Clear pending Buy Now storage
    if (typeof window !== "undefined") {
      sessionStorage.removeItem("pending_buy_now");
    }

    // 3. Clear auth tokens & dispatch unauthorized/change
    await authLogout();
    setHasToken(false);
    setUserLoginId("");
    window.dispatchEvent(new CustomEvent("auth:change"));

    toast.success("Logged out successfully");

    // 4. Sign out next-auth session without full page reload if possible
    const logoutRedirect = storeSlug ? `/${storeSlug}` : "/login";
    if (sessionStatus === "authenticated") {
      await signOut({ callbackUrl: logoutRedirect });
    } else {
      router.push(logoutRedirect);
    }
  };

  // Avoid flash of logged-out UI while auth state is resolving on first client render
  if (!isMounted || (sessionStatus === "loading" && !hasToken)) {
    return (
      <div className="w-10 h-10 rounded-lg bg-[color-mix(in_srgb,var(--hover-bg)_50%,transparent)] animate-pulse flex-shrink-0" />
    );
  }

  // Real user data identity
  const userEmail = session?.user?.email || (userLoginId.includes("@") ? userLoginId : "");
  const userName =
    session?.user?.name ||
    (userLoginId && !userLoginId.includes("@") ? userLoginId : "") ||
    (userEmail ? userEmail.split("@")[0] : "");

  const userInitial = (userName || userEmail || "U").charAt(0).toUpperCase();

  // ─────────────────────────────────────────────────────────────
  // MOBILE MENU VERSION
  // ─────────────────────────────────────────────────────────────
  if (isMobile) {
    if (!isAuthenticated) {
      const currentTarget = pathname && pathname !== "/login" && pathname !== "/register"
        ? pathname
        : (storeSlug ? `/${storeSlug}` : "/");
      const loginHref = `/login?redirect=${encodeURIComponent(currentTarget)}`;

      return (
        <div className="pt-2 border-t border-[var(--border-color)]">
          <Link
            href={loginHref}
            onClick={onItemClick}
            className="flex items-center justify-center gap-2 w-full py-2.5 px-4 rounded-xl text-sm font-bold shadow-2xs transition-all"
            style={{
              backgroundColor: activeTheme.colors.button,
              color: activeTheme.colors.buttonText,
            }}
          >
            <FiUser className="text-base" />
            <span>Sign In</span>
          </Link>
        </div>
      );
    }

    return (
      <div className="pt-3 border-t space-y-2" style={{ borderColor: activeTheme.colors.border }}>
        {(userName || userEmail) && (
          <div
            className="px-4 py-2 rounded-xl border"
            style={{
              backgroundColor: activeTheme.colors.bg,
              borderColor: activeTheme.colors.border,
            }}
          >
            <p className="text-xs font-bold truncate" style={{ color: activeTheme.colors.text }}>
              {userName || userEmail}
            </p>
            {userEmail && userName !== userEmail && (
              <p className="text-[11px] truncate mt-0.5" style={{ color: activeTheme.colors.subtext }}>
                {userEmail}
              </p>
            )}
          </div>
        )}
        <Link
          href="/profile"
          onClick={onItemClick}
          className="flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-colors hover:opacity-80"
          style={{ color: activeTheme.colors.text }}
        >
          <FiUser className="text-base" style={{ color: activeTheme.colors.subtext }} />
          <span>Profile</span>
        </Link>
        <Link
          href="/orders"
          onClick={onItemClick}
          className="flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-colors hover:opacity-80"
          style={{ color: activeTheme.colors.text }}
        >
          <FiPackage className="text-base" style={{ color: activeTheme.colors.subtext }} />
          <span>Orders</span>
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          className="flex items-center gap-3 w-full px-4 py-2.5 rounded-xl text-sm font-semibold text-[#DC2626] hover:bg-red-500/10 transition-colors text-left cursor-pointer"
        >
          <FiLogOut className="text-base text-[#DC2626]" />
          <span>Logout</span>
        </button>
      </div>
    );
  }

  // ─────────────────────────────────────────────────────────────
  // DESKTOP HEADER VERSION
  // ─────────────────────────────────────────────────────────────

  // Logged-out state: Show clean profile icon linking to login with store redirect
  if (!isAuthenticated) {
    const currentTarget = pathname && pathname !== "/login" && pathname !== "/register"
      ? pathname
      : (storeSlug ? `/${storeSlug}` : "/");
    const loginHref = `/login?redirect=${encodeURIComponent(currentTarget)}`;

    return (
      <Link
        href={loginHref}
        aria-label="Sign In"
        title="Sign In"
        className="relative flex items-center justify-center w-10 h-10 rounded-lg hover:bg-[var(--hover-bg)] transition-colors"
        style={{ color: activeTheme.colors.text }}
      >
        <FiUser className="text-xl text-[var(--text-primary)]" />
      </Link>
    );
  }

  // Logged-in state: Show Profile Icon with Dropdown
  return (
    <div className="relative inline-block text-left" ref={menuRef}>
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-label="Account menu"
        aria-haspopup="true"
        aria-expanded={isOpen}
        className="relative flex items-center justify-center w-10 h-10 rounded-lg hover:bg-[var(--hover-bg)] transition-colors cursor-pointer group"
        style={{ color: activeTheme.colors.text }}
      >
        <div className="w-8 h-8 rounded-full bg-[var(--btn-primary)] text-[var(--btn-primary-text)] flex items-center justify-center font-bold text-xs shadow-2xs group-hover:scale-105 transition-transform">
          {userInitial}
        </div>
      </button>

      {/* Dropdown Menu */}
      {isOpen && (
        <div
          role="menu"
          aria-orientation="vertical"
          className="absolute right-0 mt-2 w-56 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-color)] shadow-lg py-2 z-50 animate-fade-in focus:outline-none text-xs"
        >
          {/* User Identity Header (Only if user info exists) */}
          {(userName || userEmail) && (
            <div className="px-4 py-2.5 border-b border-[var(--border-color)] bg-[color-mix(in_srgb,var(--bg-primary)_50%,transparent)]">
              <p className="font-bold text-[var(--text-primary)] truncate">{userName || userEmail}</p>
              {userEmail && userName !== userEmail && (
                <p className="text-[11px] text-[var(--text-secondary)] truncate mt-0.5">{userEmail}</p>
              )}
            </div>
          )}

          <div className="py-1">
            <Link
              href="/profile"
              role="menuitem"
              onClick={() => {
                setIsOpen(false);
                if (onItemClick) onItemClick();
              }}
              className="flex items-center gap-2.5 px-4 py-2 text-[var(--text-primary)] hover:bg-[var(--bg-primary)] font-medium transition-colors"
            >
              <FiUser className="w-4 h-4 text-[var(--text-secondary)]" />
              <span>Profile</span>
            </Link>

            <Link
              href="/orders"
              role="menuitem"
              onClick={() => {
                setIsOpen(false);
                if (onItemClick) onItemClick();
              }}
              className="flex items-center gap-2.5 px-4 py-2 text-[var(--text-primary)] hover:bg-[var(--bg-primary)] font-medium transition-colors"
            >
              <FiPackage className="w-4 h-4 text-[var(--text-secondary)]" />
              <span>Orders</span>
            </Link>
          </div>

          <div className="pt-1 mt-1 border-t border-[var(--border-color)]">
            <button
              type="button"
              role="menuitem"
              onClick={handleLogout}
              className="flex items-center gap-2.5 w-full px-4 py-2 text-[#DC2626] hover:bg-red-50 font-semibold transition-colors text-left"
            >
              <FiLogOut className="w-4 h-4 text-[#DC2626]" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default HeaderUserMenu;
