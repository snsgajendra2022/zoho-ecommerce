"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import toast from "react-hot-toast";
import { resolveCurrentSellerSlug } from "@/lib/bannerApi";
import { isSellerAuthenticated, handleSellerUnauthorized } from "@/lib/api";
import { invalidateStoreCache } from "@/context/StoreContext";
import {
  ThemeConfiguration,
  SellerThemeResponse,
  DEFAULT_THEME_CONFIG,
  getSellerTheme,
  saveSellerTheme,
  validateThemeConfiguration,
} from "@/lib/themeApi";

export function useSellerTheme() {
  const [storeSlug, setStoreSlug] = useState<string>("");
  const [savedConfig, setSavedConfig] = useState<SellerThemeResponse | null>(null);
  const [draftConfig, setDraftConfig] = useState<ThemeConfiguration>(DEFAULT_THEME_CONFIG);
  const [configured, setConfigured] = useState<boolean>(false);
  const [published, setPublished] = useState<boolean>(false);

  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);

  const fetchTheme = useCallback(async () => {
    setIsLoading(true);
    setLoadError(null);

    if (!isSellerAuthenticated()) {
      setIsLoading(false);
      handleSellerUnauthorized();
      return;
    }

    try {
      const slug = await resolveCurrentSellerSlug();
      if (!slug) {
        const msg = "Unable to resolve your store slug. Please sign in again.";
        setLoadError(msg);
        toast.error(msg);
        setIsLoading(false);
        return;
      }

      setStoreSlug(slug);
      const res = await getSellerTheme(slug);

      if (res.status === 401) {
        handleSellerUnauthorized();
        return;
      }

      if (!res.ok || !res.data) {
        const errMsg = res.error || "Failed to load theme configuration.";
        setLoadError(errMsg);
        toast.error(errMsg);
        setIsLoading(false);
        return;
      }

      const loaded: ThemeConfiguration = {
        themeId: res.data.themeId,
        layoutId: res.data.layoutId,
        headerStyle: res.data.headerStyle,
        footerStyle: res.data.footerStyle,
        categoryStyle: res.data.categoryStyle,
        fontFamily: res.data.fontFamily,
        borderRadius: res.data.borderRadius,
      };

      setSavedConfig(res.data);
      setDraftConfig(loaded);
      setConfigured(Boolean(res.data.configured));
      setPublished(Boolean(res.data.published));
    } catch (err: any) {
      const errMsg = err?.message || "Network error loading theme configuration.";
      setLoadError(errMsg);
      toast.error(errMsg);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTheme();
  }, [fetchTheme]);

  const updateDraft = useCallback((partial: Partial<ThemeConfiguration>) => {
    setDraftConfig((prev) => ({ ...prev, ...partial }));
    setSaveError(null);
  }, []);

  const isDirty = useMemo(() => {
    if (!savedConfig) return false;
    return (
      draftConfig.themeId !== savedConfig.themeId ||
      draftConfig.layoutId !== savedConfig.layoutId ||
      draftConfig.headerStyle !== savedConfig.headerStyle ||
      draftConfig.footerStyle !== savedConfig.footerStyle ||
      draftConfig.categoryStyle !== savedConfig.categoryStyle ||
      draftConfig.fontFamily !== savedConfig.fontFamily ||
      draftConfig.borderRadius !== savedConfig.borderRadius
    );
  }, [draftConfig, savedConfig]);

  const saveAndPublish = useCallback(
    async (overridePartial?: Partial<ThemeConfiguration>): Promise<boolean> => {
      if (isSaving) return false;

      if (!isSellerAuthenticated()) {
        handleSellerUnauthorized();
        return false;
      }

      const targetSlug = storeSlug || (await resolveCurrentSellerSlug());
      if (!targetSlug) {
        const msg = "Store slug not found. Please sign in again.";
        setSaveError(msg);
        toast.error(msg);
        return false;
      }

      const payload: ThemeConfiguration = {
        ...draftConfig,
        ...(overridePartial || {}),
      };

      const validationErr = validateThemeConfiguration(payload);
      if (validationErr) {
        setSaveError(validationErr);
        toast.error(validationErr);
        return false;
      }

      setIsSaving(true);
      setSaveError(null);

      try {
        const res = await saveSellerTheme(targetSlug, payload);

        if (res.status === 401) {
          handleSellerUnauthorized();
          return false;
        }

        if (!res.ok || !res.data) {
          const errMsg = res.error || "Failed to save theme configuration.";
          setSaveError(errMsg);
          toast.error(errMsg);
          return false;
        }

        const confirmed: ThemeConfiguration = {
          themeId: res.data.themeId,
          layoutId: res.data.layoutId,
          headerStyle: res.data.headerStyle,
          footerStyle: res.data.footerStyle,
          categoryStyle: res.data.categoryStyle,
          fontFamily: res.data.fontFamily,
          borderRadius: res.data.borderRadius,
        };

        setSavedConfig(res.data);
        setDraftConfig(confirmed);
        setConfigured(true);
        setPublished(true);
        invalidateStoreCache(targetSlug);

        toast.success(res.message || "Theme configuration saved successfully");
        return true;
      } catch (err: any) {
        const errMsg = err?.message || "Network error saving theme configuration.";
        setSaveError(errMsg);
        toast.error(errMsg);
        return false;
      } finally {
        setIsSaving(false);
      }
    },
    [isSaving, storeSlug, draftConfig]
  );

  const resetDraftToDefaults = useCallback(() => {
    setDraftConfig(DEFAULT_THEME_CONFIG);
    setSaveError(null);
  }, []);

  const discardDraftChanges = useCallback(() => {
    if (savedConfig) {
      setDraftConfig({
        themeId: savedConfig.themeId,
        layoutId: savedConfig.layoutId,
        headerStyle: savedConfig.headerStyle,
        footerStyle: savedConfig.footerStyle,
        categoryStyle: savedConfig.categoryStyle,
        fontFamily: savedConfig.fontFamily,
        borderRadius: savedConfig.borderRadius,
      });
    } else {
      setDraftConfig(DEFAULT_THEME_CONFIG);
    }
    setSaveError(null);
  }, [savedConfig]);

  return {
    storeSlug,
    savedConfig,
    draftConfig,
    configured,
    published,
    isLoading,
    isSaving,
    isDirty,
    loadError,
    saveError,
    fetchTheme,
    updateDraft,
    saveAndPublish,
    resetDraftToDefaults,
    discardDraftChanges,
  };
}
