// *********************
// Role of the component: Topbar of the header
// Name of the component: HeaderTop.tsx
// Version: 6.0 – Professional Modern Ecommerce Theme
// *********************

"use client";
import { signOut, useSession } from "next-auth/react";
import Link from "next/link";
import React from "react";
import toast from "react-hot-toast";
import { FiPhone, FiMail, FiUser, FiTruck } from "react-icons/fi";
import { useThemeStore, themePresetsList } from "@/app/_zustand/themeStore";
import { authLogout } from "@/lib/api";
import { useStore } from "@/context/StoreContext";
import { usePathname } from "next/navigation";
import { isReservedSlug, formatSlugToName } from "@/lib/storeUrl";

const HeaderTop = () => {
  const storeContext = useStore();
  const pathname = usePathname();
  const pathSegments = (pathname || "").split("/").filter(Boolean);
  const pathSlug = pathSegments[0] && !isReservedSlug(pathSegments[0]) ? pathSegments[0] : null;

  const storeSlug = storeContext?.storeSlug || pathSlug;
  const storeName = storeContext?.storeName || (pathSlug ? formatSlugToName(pathSlug) : null);

  const { data: session, status: sessionStatus }: any = useSession();
  const [hasToken, setHasToken] = React.useState<boolean>(false);
  const [userLoginId, setUserLoginId] = React.useState<string>("");
  const { themeId } = useThemeStore();
  const activeTheme =
    themePresetsList.find((t) => t.id === themeId) || themePresetsList[0];

  const syncAuthState = () => {
    if (typeof window !== "undefined") {
      const token = localStorage.getItem("access_token") || sessionStorage.getItem("access_token");
      const loginId = localStorage.getItem("userLoginId") || "";
      setHasToken(!!token);
      setUserLoginId(loginId);
    }
  };

  React.useEffect(() => {
    syncAuthState();
    const handleAuthChange = () => syncAuthState();
    const handleUnauthorizedEvent = () => {
      setHasToken(false);
      setUserLoginId("");
    };

    window.addEventListener("auth:change", handleAuthChange);
    window.addEventListener("auth:unauthorized", handleUnauthorizedEvent);
    window.addEventListener("storage", handleAuthChange);

    return () => {
      window.removeEventListener("auth:change", handleAuthChange);
      window.removeEventListener("auth:unauthorized", handleUnauthorizedEvent);
      window.removeEventListener("storage", handleAuthChange);
    };
  }, []);

  const isAuthenticated = sessionStatus === "authenticated" || hasToken;
  const userIdentifier =
    session?.user?.email ||
    session?.user?.name ||
    userLoginId ||
    "My Account";

  const handleLogout = async () => {
    await authLogout();
    setHasToken(false);
    setUserLoginId("");
    window.dispatchEvent(new CustomEvent("auth:change"));
    toast.success("Logout successful!");
    const logoutRedirect = storeSlug ? `/${storeSlug}` : "/login";
    if (sessionStatus === "authenticated") {
      signOut({ callbackUrl: logoutRedirect });
    } else {
      window.location.href = logoutRedirect;
    }
  };

  const redirectParam = pathname && pathname !== "/login" && pathname !== "/register"
    ? `?redirect=${encodeURIComponent(pathname)}`
    : "";

  return (
    <div
      className="border-b text-xs transition-colors duration-200"
      style={{
        backgroundColor: activeTheme.colors.bg,
        borderColor: activeTheme.colors.border,
        color: activeTheme.colors.subtext,
      }}
    >
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <div className="flex items-center justify-between py-2 gap-4">
          {/* Left: Promo info or Active Store Details */}
          {storeSlug && storeName ? (
            <div className="flex items-center gap-3 sm:gap-4 min-w-0">
              <span className="flex items-center gap-1.5 font-bold text-emerald-700 truncate text-[11px] sm:text-xs">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse flex-shrink-0"></span>
                <span className="hidden sm:inline">Official Store:</span> <strong className="text-current font-black truncate">{storeName}</strong>
              </span>
              <span className="text-[#D4D4D4] hidden sm:inline">•</span>
              <Link
                href="/"
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#737373] hover:text-[#171717] hover:underline whitespace-nowrap flex-shrink-0"
              >
                ← Back to Marketplace
              </Link>
            </div>
          ) : (
            <div className="flex items-center gap-6">
              <span
                className="flex items-center gap-1.5 font-medium"
                style={{ color: activeTheme.colors.text }}
              >
                <FiTruck className="text-sm flex-shrink-0" style={{ color: activeTheme.colors.text }} />
                Free shipping on orders over <strong style={{ color: activeTheme.colors.text }}>$50</strong>
              </span>
              <span
                className="hidden md:flex items-center gap-1.5"
                style={{ color: activeTheme.colors.subtext }}
              >
                <FiPhone className="text-xs flex-shrink-0" />
                +1 (800) 555-ZOHO
              </span>
              <span
                className="hidden lg:flex items-center gap-1.5"
                style={{ color: activeTheme.colors.subtext }}
              >
                <FiMail className="text-xs flex-shrink-0" />
                support@zoho.com
              </span>
            </div>
          )}

          {/* Right: Auth & Account */}
          <div className="flex items-center gap-3 font-medium text-xs flex-shrink-0">
            {!isAuthenticated ? (
              <>
                <Link
                  href={`/login${redirectParam}`}
                  className="flex items-center gap-1 hover:opacity-75 transition-opacity"
                  style={{ color: activeTheme.colors.text }}
                >
                  <FiUser className="text-xs" />
                  Sign In
                </Link>
                <span style={{ color: activeTheme.colors.border }}>|</span>
                <Link
                  href={`/register${redirectParam}`}
                  className="flex items-center gap-1 hover:opacity-75 transition-opacity"
                  style={{ color: activeTheme.colors.text }}
                >
                  Register
                </Link>
              </>
            ) : (
              <>
                <Link
                  href="/profile"
                  className="flex items-center gap-1 font-semibold truncate max-w-[180px] hover:underline"
                  style={{ color: activeTheme.colors.text }}
                  title={userIdentifier}
                >
                  <FiUser className="text-xs flex-shrink-0" />
                  <span className="truncate">{userIdentifier}</span>
                </Link>
                <span style={{ color: activeTheme.colors.border }}>|</span>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="hover:opacity-75 transition-opacity cursor-pointer whitespace-nowrap"
                  style={{ color: activeTheme.colors.subtext }}
                >
                  Log out
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default HeaderTop;
