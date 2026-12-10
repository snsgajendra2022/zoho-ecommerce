"use client";

import React, { createContext, useContext, useEffect, useState, useMemo, useCallback } from "react";
import { usePathname } from "next/navigation";
import { isReservedSlug, formatSlugToName } from "@/lib/storeUrl";

export interface StoreNavigationItem {
  label: string;
  href: string;
  type?: string;
}

export interface StoreContextType {
  storeSlug: string | null;
  storeName?: string | null;
  store?: any;
  theme?: any;
  layout?: any;
  navigation?: StoreNavigationItem[];
  categories?: any[];
  collections?: any[];
  products?: any[];
  featuredProducts?: any[];
  latestProducts?: any[];
  banners?: any[];
  searchProducts?: (query: string) => any[];
  setStoreState?: (data: Partial<Omit<StoreContextType, "setStoreState" | "clearStoreState" | "searchProducts">>) => void;
  clearStoreState?: () => void;
}

const StoreContext = createContext<StoreContextType | null>(null);

// In-memory cache across navigations to avoid layout shift
interface StoreCacheData {
  storeName: string;
  store?: any;
  theme?: any;
  layout?: any;
  navigation?: StoreNavigationItem[];
  categories?: any[];
  collections?: any[];
  products?: any[];
  featuredProducts?: any[];
  latestProducts?: any[];
  banners?: any[];
}
const storeCache = new Map<string, StoreCacheData>();

export function invalidateStoreCache(storeSlug?: string | null) {
  if (!storeSlug) {
    storeCache.clear();
    return;
  }
  storeCache.delete(storeSlug.trim());
  storeCache.delete(storeSlug.trim().toLowerCase());
}

export function StoreRootProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  // Extract first path segment to check if it's a store route
  const firstSegment = useMemo(() => {
    if (!pathname) return null;
    const parts = pathname.split("/").filter(Boolean);
    const seg = parts[0];
    if (seg && !isReservedSlug(seg)) {
      return seg;
    }
    return null;
  }, [pathname]);

  const [state, setState] = useState<{
    storeSlug: string | null;
    storeName: string | null;
    store?: any;
    theme?: any;
    layout?: any;
    navigation?: StoreNavigationItem[];
    categories?: any[];
    collections?: any[];
    products?: any[];
    banners?: any[];
  }>(() => {
    if (!firstSegment) {
      return {
        storeSlug: null,
        storeName: null,
        store: null,
        theme: null,
        layout: null,
        navigation: [],
        categories: [],
        collections: [],
        products: [],
        banners: [],
      };
    }
    const cached = storeCache.get(firstSegment);
    return {
      storeSlug: firstSegment,
      storeName: cached?.storeName || formatSlugToName(firstSegment),
      store: cached?.store || null,
      theme: cached?.theme || null,
      layout: cached?.layout || null,
      navigation: cached?.navigation || [],
      categories: cached?.categories || [],
      collections: cached?.collections || [],
      products: cached?.products || [],
      banners: cached?.banners || [],
    };
  });

  // Keep state in sync with URL changes
  useEffect(() => {
    if (!firstSegment) {
      setState({ storeSlug: null, storeName: null, theme: null, layout: null, navigation: [] });
      return;
    }

    const cached = storeCache.get(firstSegment);
    setState((prev) => {
      if (prev.storeSlug === firstSegment && prev.storeName) {
        return prev;
      }
      return {
        storeSlug: firstSegment,
        storeName: cached?.storeName || formatSlugToName(firstSegment),
        theme: cached?.theme || null,
        layout: cached?.layout || null,
        navigation: cached?.navigation || [],
      };
    });

    // If not in cache or missing authoritative storeName, fetch storefront, theme & banners client-side
    if (!cached) {
      let isCancelled = false;
      Promise.allSettled([
        fetch(`/rest/storefront/${firstSegment}`).then((r) => (r.ok ? r.json() : null)),
        fetch(`/rest/storefront/${firstSegment}/banners`).then((r) => (r.ok ? r.json() : null)),
        fetch(`/rest/storefront/${firstSegment}/theme`, { cache: "no-store" }).then((r) => (r.ok ? r.json() : null)),
      ])
        .then(([sfRes, bannerRes, themeRes]) => {
          if (isCancelled) return;
          const storefrontJson = sfRes.status === "fulfilled" ? sfRes.value : null;
          const bannerJson = bannerRes.status === "fulfilled" ? bannerRes.value : null;
          const themeJson = themeRes.status === "fulfilled" ? themeRes.value : null;

          const sfData = storefrontJson?.data || storefrontJson;
          const resolvedTheme =
            themeJson?.data?.theme ||
            themeJson?.theme ||
            themeJson?.data ||
            sfData?.theme ||
            null;

          if (!sfData && !resolvedTheme) return;

          const sfStore = sfData?.store || {};
          const name =
            sfData?.storeName ||
            sfStore.storeName ||
            sfStore.name ||
            formatSlugToName(firstSegment);

          const nav = Array.isArray(sfData?.navigation) ? sfData.navigation : [];
          const cats = Array.isArray(sfData?.categories) ? sfData.categories : [];
          const colls = Array.isArray(sfData?.collections) ? sfData.collections : [];
          const prods = [
            ...(Array.isArray(sfData?.featuredProducts) ? sfData.featuredProducts : []),
            ...(Array.isArray(sfData?.latestProducts) ? sfData.latestProducts : []),
            ...(Array.isArray(sfData?.products) ? sfData.products : []),
          ];
          const banners =
            bannerJson?.data?.banners ||
            bannerJson?.banners ||
            sfData?.banners ||
            [];

          storeCache.set(firstSegment, {
            storeName: name,
            store: sfStore,
            theme: resolvedTheme,
            layout: sfData?.layout,
            navigation: nav,
            categories: cats,
            collections: colls,
            products: prods,
            banners: banners,
          });

          setState((cur) => {
            if (cur.storeSlug !== firstSegment) return cur;
            return {
              storeSlug: firstSegment,
              storeName: name,
              store: sfStore,
              theme: resolvedTheme || cur.theme,
              layout: sfData?.layout || cur.layout,
              navigation: nav.length > 0 ? nav : cur.navigation,
              categories: cats.length > 0 ? cats : cur.categories,
              collections: colls.length > 0 ? colls : cur.collections,
              products: prods.length > 0 ? prods : cur.products,
              banners: banners.length > 0 ? banners : cur.banners,
            };
          });
        })
        .catch(() => {});

      return () => {
        isCancelled = true;
      };
    }
  }, [firstSegment]);

  const setStoreState = useCallback((data: Partial<Omit<StoreContextType, "setStoreState" | "clearStoreState" | "searchProducts">>) => {
    setState((prev) => {
      const slug = data.storeSlug || prev.storeSlug;
      const nextName = data.storeName !== undefined ? data.storeName : prev.storeName;
      const nextStore = data.store !== undefined ? data.store : prev.store;
      const nextTheme = data.theme !== undefined ? data.theme : prev.theme;
      const nextLayout = data.layout !== undefined ? data.layout : prev.layout;
      const nextNavigation = data.navigation !== undefined ? data.navigation : prev.navigation;
      const nextCategories = data.categories !== undefined ? data.categories : prev.categories;
      const nextCollections = data.collections !== undefined ? data.collections : prev.collections;
      const nextProducts = data.products !== undefined ? data.products : prev.products;
      const nextBanners = data.banners !== undefined ? data.banners : prev.banners;

      if (slug && data.storeName) {
        storeCache.set(slug, {
          storeName: data.storeName,
          store: nextStore,
          theme: nextTheme,
          layout: nextLayout,
          navigation: nextNavigation,
          categories: nextCategories,
          collections: nextCollections,
          products: nextProducts,
          banners: nextBanners,
        });
      }
      return {
        storeSlug: slug,
        storeName: nextName,
        store: nextStore,
        theme: nextTheme,
        layout: nextLayout,
        navigation: nextNavigation,
        categories: nextCategories,
        collections: nextCollections,
        products: nextProducts,
        banners: nextBanners,
      };
    });
  }, []);

  const clearStoreState = useCallback(() => {
    setState({
      storeSlug: null,
      storeName: null,
      store: null,
      theme: null,
      layout: null,
      navigation: [],
      categories: [],
      collections: [],
      products: [],
      banners: [],
    });
  }, []);

  const searchProducts = useCallback((query: string) => {
    if (!query || !query.trim()) return state.products || [];
    const q = query.trim().toLowerCase();
    return (state.products || []).filter((p: any) => {
      const title = String(p.title || p.name || "").toLowerCase();
      const desc = String(p.description || "").toLowerCase();
      const cat = String(p.category?.name || p.categoryName || "").toLowerCase();
      return title.includes(q) || desc.includes(q) || cat.includes(q);
    });
  }, [state.products]);

  const contextValue = useMemo(() => ({
    ...state,
    searchProducts,
    setStoreState,
    clearStoreState,
  }), [state, searchProducts, setStoreState, clearStoreState]);

  return (
    <StoreContext.Provider value={contextValue}>
      {children}
    </StoreContext.Provider>
  );
}

export interface StoreProviderProps {
  storeSlug: string;
  storeName?: string;
  store?: any;
  theme?: any;
  layout?: any;
  navigation?: StoreNavigationItem[];
  categories?: any[];
  collections?: any[];
  products?: any[];
  featuredProducts?: any[];
  latestProducts?: any[];
  banners?: any[];
  children: React.ReactNode;
}

export function StoreProvider({
  storeSlug,
  storeName,
  store,
  theme,
  layout,
  navigation,
  categories,
  collections,
  products,
  featuredProducts,
  latestProducts,
  banners,
  children,
}: StoreProviderProps) {
  const rootContext = useContext(StoreContext);
  const setStoreState = rootContext?.setStoreState;

  useEffect(() => {
    if (storeSlug && setStoreState) {
      setStoreState({
        storeSlug,
        storeName: storeName || storeSlug,
        store,
        theme,
        layout,
        navigation,
        categories,
        collections,
        products,
        featuredProducts,
        latestProducts,
        banners,
      });
    }
  }, [storeSlug, storeName, store, theme, layout, navigation, categories, collections, products, featuredProducts, latestProducts, banners, setStoreState]);

  const searchProducts = useCallback((query: string) => {
    const list = products || featuredProducts || rootContext?.products || [];
    if (!query || !query.trim()) return list;
    const q = query.trim().toLowerCase();
    return list.filter((p: any) => {
      const title = String(p.title || p.name || "").toLowerCase();
      const desc = String(p.description || "").toLowerCase();
      const cat = String(p.category?.name || p.categoryName || "").toLowerCase();
      return title.includes(q) || desc.includes(q) || cat.includes(q);
    });
  }, [products, featuredProducts, rootContext?.products]);

  return (
    <StoreContext.Provider
      value={{
        storeSlug,
        storeName: storeName || rootContext?.storeName || storeSlug,
        store: store || rootContext?.store,
        theme: theme || rootContext?.theme,
        layout: layout || rootContext?.layout,
        navigation: navigation || rootContext?.navigation,
        categories: categories || rootContext?.categories,
        collections: collections || rootContext?.collections,
        products: products || rootContext?.products,
        featuredProducts: featuredProducts || rootContext?.featuredProducts,
        latestProducts: latestProducts || rootContext?.latestProducts,
        searchProducts,
        setStoreState: rootContext?.setStoreState,
        clearStoreState: rootContext?.clearStoreState,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore(): StoreContextType | null {
  return useContext(StoreContext);
}
