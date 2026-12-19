"use client";

import React, { useEffect, useState, useCallback, Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useSession } from "next-auth/react";
import toast from "react-hot-toast";
import { SectionTitle } from "@/components";
import { useProductStore } from "@/app/_zustand/store";
import apiClient, { handleUnauthorized, getCustomerUser, getCustomerUserLoginId } from "@/lib/api";
import shippingApi, { ShippingAddress } from "@/lib/shippingApi";
import cartApi from "@/lib/cartApi";
import { toCartItems } from "@/lib/cartItems";
import { formatAttributes } from "@/lib/variants";
import { readCharges } from "@/lib/charges";
import { placeStoreOrder, getStoreCheckout } from "@/lib/storefrontApi";
import { Loader } from "@/components/Loader";
import { buildCheckoutUrl, buildOrderSuccessUrl, buildStoreUrl } from "@/lib/storeUrl";
import { useStore } from "@/context/StoreContext";
import {
  FiPlus,
  FiCheck,
  FiLoader,
  FiMapPin,
  FiAlertCircle,
  FiX,
  FiTruck,
  FiShoppingBag,
  FiPackage,
} from "react-icons/fi";

// Only Cash on Delivery: there is no payment gateway yet, so offering UPI or card
// would look like the customer had paid when no money was taken.
const PAYMENT_METHODS = [
  {
    id: "cod",
    label: "Cash on Delivery",
    description: "Pay when your order is delivered",
    icon: FiTruck,
  },
] as const;

type PaymentMethodType = (typeof PAYMENT_METHODS)[number]["id"];

interface CheckoutModuleProps {
  storeSlug?: string;
}

export const CheckoutModule = ({ storeSlug: propStoreSlug }: CheckoutModuleProps) => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const storeContext = useStore();

  const urlStoreSlug = searchParams?.get("store") || null;
  const resolvedStoreSlug = propStoreSlug || urlStoreSlug || storeContext?.storeSlug || null;

  const currentCheckoutUrl = buildCheckoutUrl(resolvedStoreSlug);

  const { data: session, status: sessionStatus } = useSession();
  const [authError, setAuthError] = useState<string | null>(null);

  // Payment Method Selection State
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<PaymentMethodType | null>("cod");
  const [paymentError, setPaymentError] = useState<string | null>(null);

  // Contact Information Form State
  const [checkoutForm, setCheckoutForm] = useState({
    name: "",
    lastname: "",
    phone: "",
    email: "",
    company: "",
    orderNotice: "",
  });

  // Shipping Address State Management
  const [shippingAddresses, setShippingAddresses] = useState<ShippingAddress[]>([]);
  const [selectedShippingAddress, setSelectedShippingAddress] = useState<ShippingAddress | null>(null);
  const [isLoadingAddresses, setIsLoadingAddresses] = useState<boolean>(true);
  const [addressError, setAddressError] = useState<string | null>(null);
  const [showAddressForm, setShowAddressForm] = useState<boolean>(false);
  const [isCreatingAddress, setIsCreatingAddress] = useState<boolean>(false);
  const [createAddressState, setCreateAddressState] = useState<"idle" | "adding" | "added">("idle");

  // New Address Form State
  const [newAddressForm, setNewAddressForm] = useState({
    name: "",
    toName: "",
    phone: "",
    address1: "",
    address2: "",
    city: "",
    state: "",
    stateProvinceGeoId: "",
    postalCode: "",
    country: "India",
    countryGeoId: "IND",
  });
  const [newAddressErrors, setNewAddressErrors] = useState<Record<string, string>>({});

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isOrderPlaced, setIsOrderPlaced] = useState(false);
  const { products, total, clearCart, getStoreProducts, getStoreTotal, clearStoreCart } = useProductStore();

  const checkoutProducts = resolvedStoreSlug ? getStoreProducts(resolvedStoreSlug) : products;
  const checkoutTotal = resolvedStoreSlug ? getStoreTotal(resolvedStoreSlug) : total;
  // Delivery and GST come from the server's cart; nothing is worked out here
  const [serverCart, setServerCart] = useState<any>(null);
  const charges = readCharges(serverCart);
  const payable =
    charges.shipping !== undefined && Number(serverCart?.total) > 0 ? Number(serverCart.total) : checkoutTotal;

  // Select an address and sync default contact info if empty
  const handleSelectAddress = useCallback((addr: ShippingAddress) => {
    setSelectedShippingAddress(addr);

    const fullName = (addr.toName || addr.name || "").trim();
    const nameParts = fullName.split(" ");
    const firstName = nameParts[0] || "";
    const lastName = nameParts.slice(1).join(" ") || "";

    setCheckoutForm((prev) => ({
      ...prev,
      name: prev.name || firstName,
      lastname: prev.lastname || lastName,
      phone: prev.phone || addr.phone || "",
    }));
  }, []);

  // Fetch Shipping Addresses (Store-scoped: GET /storefront/{storeSlug}/shipping-address)
  const loadShippingAddresses = useCallback(async (autoSelectAddressId?: string) => {
    setIsLoadingAddresses(true);
    setAddressError(null);
    try {
      const res = await shippingApi.getShippingAddresses(resolvedStoreSlug);
      if (res.status === 401) {
        handleUnauthorized(currentCheckoutUrl);
        return;
      }
      if (!res.ok) {
        setAddressError(res.error || "Unable to load your shipping addresses. Please try again.");
        return;
      }

      const list = res.addresses || [];
      setShippingAddresses(list);

      if (list.length > 0) {
        if (autoSelectAddressId) {
          const found = list.find((a) => (a.addressId || (a as any).contactMechId) === autoSelectAddressId);
          if (found) {
            handleSelectAddress(found);
            return;
          }
        }
        // Auto-select first or default
        const defaultAddr = list.find((a) => a.isDefault) || list[0];
        handleSelectAddress(defaultAddr);
      } else {
        setSelectedShippingAddress(null);
        setShowAddressForm(false); // Open address form immediately if no addresses exist
      }
    } catch (err: any) {
      console.error("loadShippingAddresses error:", err);
      setAddressError("Unable to load your shipping addresses. Please try again.");
    } finally {
      setIsLoadingAddresses(false);
    }
  }, [handleSelectAddress, currentCheckoutUrl, resolvedStoreSlug]);

  // The server cart is the source of truth; browser memory is empty in a new tab
  const [isCartReady, setIsCartReady] = useState(false);
  useEffect(() => {
    if (sessionStatus === "loading") return;
    let active = true;
    (async () => {
      const slug = resolvedStoreSlug && resolvedStoreSlug !== "default" ? resolvedStoreSlug : null;
      if (sessionStatus === "authenticated" || localStorage.getItem("access_token")) {
        const res = await cartApi.fetchCart(slug).catch(() => null);
        const items = res?.ok ? res.cart?.items : null;
        if (Array.isArray(items) && items.length > 0) {
          const mapped = await toCartItems(items, slug);
          if (active) useProductStore.getState().setCartItems(mapped, slug || undefined);
        }
      }
      if (active) setIsCartReady(true);
    })();
    return () => {
      active = false;
    };
  }, [sessionStatus, resolvedStoreSlug]);

  // On-mount checkout guard: Check authentication & cart items & load addresses
  useEffect(() => {
    if (sessionStatus === "loading") return;

    const token = typeof window !== "undefined" ? localStorage.getItem("access_token") : null;
    const isLoggedIn = sessionStatus === "authenticated" || !!token;

    if (!isLoggedIn) {
      toast.error("Please log in to proceed to checkout");
      // A guest never had a session, so do not report it as expired
      router.replace(`/login?redirect=${encodeURIComponent(currentCheckoutUrl)}`);
      return;
    }

    if (resolvedStoreSlug && resolvedStoreSlug !== "default") {
      useProductStore.getState().setActiveStoreSlug(resolvedStoreSlug);
      getStoreCheckout(resolvedStoreSlug).then((chkRes) => {
        if (chkRes.status === 401) {
          handleUnauthorized(currentCheckoutUrl);
        }
        setServerCart((chkRes.checkout as any)?.cart || null);
      });
    }

    loadShippingAddresses();
  }, [sessionStatus, currentCheckoutUrl, loadShippingAddresses, resolvedStoreSlug]);

  // Handle 401 Unauthorized / Expired Session
  const handle401Unauthorized = (customMessage?: string) => {
    const message =
      customMessage ||
      "Your session has expired or you are not authorized. Please log in again to complete your order.";
    console.warn("🔒 401 Unauthorized encountered at checkout:", message);
    setAuthError(message);
    toast.error(message, { id: "checkout-auth-401-toast", duration: 5000 });
    setIsSubmitting(false);

    handleUnauthorized(currentCheckoutUrl);
  };

  // Helper to retrieve authenticated customer email from existing sources of truth
  const getAuthenticatedCustomerEmail = useCallback(async (): Promise<string> => {
    // 1. NextAuth session email
    if (session?.user?.email && session.user.email.includes("@")) {
      return session.user.email.trim().toLowerCase();
    }

    // 2. Parsed customer user from localStorage
    const customerUser = getCustomerUser();
    if (customerUser) {
      if (typeof customerUser.email === "string" && customerUser.email.includes("@")) {
        return customerUser.email.trim().toLowerCase();
      }
      if (typeof customerUser.user?.email === "string" && customerUser.user.email.includes("@")) {
        return customerUser.user.email.trim().toLowerCase();
      }
      if (typeof customerUser.userLoginId === "string" && customerUser.userLoginId.includes("@")) {
        return customerUser.userLoginId.trim().toLowerCase();
      }
      if (typeof customerUser.username === "string" && customerUser.username.includes("@")) {
        return customerUser.username.trim().toLowerCase();
      }
    }

    // 3. UserLoginId from localStorage
    const loginId = getCustomerUserLoginId();
    if (loginId && loginId.includes("@")) {
      return loginId.trim().toLowerCase();
    }

    // 4. Stored email in storage
    if (typeof window !== "undefined") {
      const stored =
        localStorage.getItem("customer_email") ||
        localStorage.getItem("email") ||
        sessionStorage.getItem("customer_email") ||
        sessionStorage.getItem("email");
      if (stored && stored.includes("@")) {
        return stored.trim().toLowerCase();
      }
    }

    // 5. Query user details from backend using loginId if username was used to login
    const userIdentifier = loginId || customerUser?.userLoginId || customerUser?.username;
    if (userIdentifier) {
      try {
        const res = await apiClient.get(`/users/email/${encodeURIComponent(userIdentifier)}`);
        if (res.ok) {
          const userData = await res.json();
          const emailFound = userData?.email || userData?.data?.email;
          if (emailFound && typeof emailFound === "string" && emailFound.includes("@")) {
            const clean = emailFound.trim().toLowerCase();
            if (typeof window !== "undefined") {
              localStorage.setItem("customer_email", clean);
            }
            return clean;
          }
        }
      } catch (err) {
        console.warn("Could not lookup user email by identifier:", err);
      }
    }

    return "";
  }, [session]);

  // Sync customer email into contact form state
  useEffect(() => {
    // Guests are sent to login by the checkout guard; a profile call would 401 first
    if (sessionStatus !== "authenticated" && !localStorage.getItem("access_token")) return;
    getAuthenticatedCustomerEmail().then((email) => {
      if (email) {
        setCheckoutForm((prev) => ({ ...prev, email: prev.email || email }));
      }
    });
  }, [getAuthenticatedCustomerEmail]);

  // Validate New Shipping Address Form Fields
  const validateNewAddress = (): boolean => {
    const errors: Record<string, string> = {};

    if (!newAddressForm.name.trim() || newAddressForm.name.trim().length < 2) {
      errors.name = "Full name must be at least 2 characters";
    }

    if (!newAddressForm.toName.trim() || newAddressForm.toName.trim().length < 2) {
      errors.toName = "Recipient name must be at least 2 characters";
    }

    const phoneClean = newAddressForm.phone.trim();
    const phoneDigits = phoneClean.replace(/[^0-9]/g, "");
    if (!phoneClean) {
      errors.phone = "Phone number is required";
    } else if (/[a-zA-Z]/.test(phoneClean)) {
      errors.phone = "Phone number must not contain alphabetic characters";
    } else if (phoneDigits.length < 7 || phoneDigits.length > 15) {
      errors.phone = "Please enter a valid phone number (7-15 digits)";
    }

    if (!newAddressForm.address1.trim() || newAddressForm.address1.trim().length < 3) {
      errors.address1 = "Address Line 1 must be at least 3 characters";
    }

    if (!newAddressForm.city.trim() || newAddressForm.city.trim().length < 2) {
      errors.city = "City is required";
    }

    if (!newAddressForm.state.trim() || newAddressForm.state.trim().length < 2) {
      errors.state = "State / Province is required";
    }

    if (!newAddressForm.postalCode.trim() || newAddressForm.postalCode.trim().length < 3) {
      errors.postalCode = "Postal code must be at least 3 characters";
    }

    if (!newAddressForm.country.trim() || newAddressForm.country.trim().length < 2) {
      errors.country = "Country is required";
    }

    setNewAddressErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // Create Shipping Address via POST /CreateShippingAddress
  const handleCreateAddress = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (isCreatingAddress) return;

    if (!validateNewAddress()) {
      toast.error("Please fill in all required address fields correctly");
      return;
    }

    setIsCreatingAddress(true);
    setCreateAddressState("adding");

    try {
      const payload = {
        name: newAddressForm.name.trim(),
        toName: newAddressForm.toName.trim(),
        phone: newAddressForm.phone.trim(),
        address1: newAddressForm.address1.trim(),
        address2: newAddressForm.address2.trim(),
        city: newAddressForm.city.trim(),
        state: newAddressForm.state.trim(),
        stateProvinceGeoId:
          newAddressForm.stateProvinceGeoId.trim() || newAddressForm.state.trim().toUpperCase(),
        postalCode: newAddressForm.postalCode.trim(),
        country: newAddressForm.country.trim(),
        countryGeoId: newAddressForm.countryGeoId.trim() || "IND",
      };

      const res = await shippingApi.createShippingAddress(payload, resolvedStoreSlug);

      if (res.status === 401) {
        handleUnauthorized(currentCheckoutUrl);
        return;
      }

      if (!res.ok) {
        const errorMsg = res.error || "Unable to save this address. Please try again.";
        toast.error(errorMsg);
        return;
      }

      setCreateAddressState("added");
      toast.success(res.message || "Shipping address added successfully! 📍");

      const createdAddressId = res.address?.addressId || (res.address as any)?.contactMechId;

      setShowAddressForm(false);
      setNewAddressForm({
        name: "",
        toName: "",
        phone: "",
        address1: "",
        address2: "",
        city: "",
        state: "",
        stateProvinceGeoId: "",
        postalCode: "",
        country: "India",
        countryGeoId: "IND",
      });
      setNewAddressErrors({});

      setTimeout(() => {
        setCreateAddressState("idle");
      }, 1500);

      await loadShippingAddresses(createdAddressId);
    } catch (err: any) {
      console.error("handleCreateAddress error:", err);
      toast.error("Unable to save this address. Please try again.");
    } finally {
      setIsCreatingAddress(false);
    }
  };

  const handleCancelNewAddress = () => {
    setShowAddressForm(false);
    setNewAddressErrors({});
  };

  const makePurchase = async () => {
    if (isSubmitting) return;

    // Check authentication
    const token = typeof window !== "undefined" ? localStorage.getItem("access_token") : null;
    const isLoggedIn = sessionStatus === "authenticated" || !!token;
    if (!isLoggedIn) {
      handle401Unauthorized("Please log in to complete your order");
      return;
    }

    // 2. Check cart is not empty
    if (checkoutProducts.length === 0) {
      toast.error("Your cart is empty");
      return;
    }

    // 3. Validate cart items & quantities
    const invalidItem = checkoutProducts.find((p) => !p.id || p.amount <= 0 || isNaN(p.amount) || p.price < 0);
    if (invalidItem) {
      toast.error("Cart contains invalid items. Please review your cart.");
      return;
    }

    if (checkoutTotal <= 0) {
      toast.error("Invalid order total");
      return;
    }

    // 4. Validate selected shipping address
    const selectedAddressId = (
      selectedShippingAddress?.addressId ||
      (selectedShippingAddress as any)?.contactMechId ||
      (selectedShippingAddress as any)?.id ||
      ""
    ).trim();

    if (!selectedShippingAddress || !selectedAddressId) {
      toast.error("Please select a shipping address.");
      return;
    }

    // 5. Validate selected payment method
    if (!selectedPaymentMethod) {
      setPaymentError("Please select a payment method.");
      toast.error("Please select a payment method.");
      return;
    }

    // 6. Validate required customer information
    // If the customer typed an email, prioritize it if valid; otherwise check authenticated email
    const typedEmail = (checkoutForm.email || "").trim().toLowerCase();
    const authenticatedEmail = (await getAuthenticatedCustomerEmail()).trim().toLowerCase();

    const emailRegex = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*$/;
    
    let emailToUse = "";
    if (typedEmail && emailRegex.test(typedEmail)) {
      emailToUse = typedEmail;
    } else if (authenticatedEmail && emailRegex.test(authenticatedEmail)) {
      emailToUse = authenticatedEmail;
    }

    if (!emailToUse) {
      toast.error("Please enter a valid email address");
      return;
    }

    // Derive customer name & order name
    const customerUser = getCustomerUser();
    const resolvedCustomerName = (
      customerUser?.name ||
      (customerUser?.firstName ? `${customerUser.firstName} ${customerUser.lastName || ""}` : "") ||
      session?.user?.name ||
      checkoutForm.name ||
      selectedShippingAddress.toName ||
      selectedShippingAddress.name ||
      "Valued Customer"
    ).trim();

    const resolvedName = (
      selectedShippingAddress.name ||
      selectedShippingAddress.toName ||
      resolvedCustomerName ||
      customerUser?.username ||
      "Customer"
    ).trim();

    const resolvedNotes = checkoutForm.orderNotice ? checkoutForm.orderNotice.trim() : "";
    const resolvedOrderNote = checkoutForm.orderNotice ? checkoutForm.orderNotice.trim() : "";

    // Payload for order placement
    const placeOrderPayload = {
      notes: resolvedNotes,
      orderNote: resolvedOrderNote,
      name: resolvedName,
      email: emailToUse,
      customerName: resolvedCustomerName,
      addressId: selectedAddressId,
      paymentMethod: selectedPaymentMethod,
    };

    setIsSubmitting(true);

    // ── Primary Path: Store-Scoped POST /storefront/{storeSlug}/placedorder ──
    if (resolvedStoreSlug && resolvedStoreSlug !== "default") {
      try {
        console.log(`🚀 Calling POST /storefront/${resolvedStoreSlug}/placedorder with payload:`, placeOrderPayload);
        const res = await placeStoreOrder(resolvedStoreSlug, placeOrderPayload);

        if (res.status === 401) {
          handle401Unauthorized(res.error || "Session expired or login required");
          return;
        }

        if (!res.ok) {
          toast.error(res.error || "Failed to place order.");
          return;
        }

        const orderId = String(res.orderId || res.order?.orderId || "").trim();
        setIsOrderPlaced(true);

        // Success Handling: Clear form and store cart strictly after successful order
        setCheckoutForm({
          name: "",
          lastname: "",
          phone: "",
          email: "",
          company: "",
          orderNotice: "",
        });

        clearStoreCart(resolvedStoreSlug);
        cartApi.clearCart(resolvedStoreSlug).catch(() => { });

        try {
          window.dispatchEvent(new CustomEvent("orderCompleted"));
        } catch { }

        const successMessage =
          res.message ||
          (orderId ? `Order #${orderId} placed successfully!` : "Order placed successfully!");
        toast.success(successMessage);

        const successUrl = buildOrderSuccessUrl(resolvedStoreSlug, orderId || undefined);
        router.push(successUrl);
        return;
      } catch (error: any) {
        console.error("💥 Error in makePurchase (store-scoped):", error);
        toast.error(error?.message || "Order placement failed. Please try again.");
        return;
      } finally {
        setIsSubmitting(false);
      }
    }

    // ── Fallback Path: Legacy POST /placeorder for non-store context ──
    try {
      console.log("🚀 Calling POST /placeorder with payload:", placeOrderPayload);

      const response = await apiClient.post("/placeorder", placeOrderPayload, {
        redirectOn401: false,
      });

      console.log("📡 /placeorder response status:", response.status, response.statusText);

      if (response.status === 401) {
        let errMessage: string | undefined;
        try {
          const errData = await response.json();
          errMessage = errData?.errorMessage || errData?.message || errData?.error;
        } catch { }
        handle401Unauthorized(errMessage);
        return;
      }

      if (!response.ok) {
        const errorText = await response.text();
        console.error("❌ /placeorder error response:", response.status, errorText);

        try {
          const errorData = JSON.parse(errorText);

          if (errorData?.statusCode === 401 || errorData?.status === 401) {
            handle401Unauthorized(errorData?.errorMessage || errorData?.message || errorData?.error);
            return;
          }

          if (response.status === 409) {
            toast.error(errorData.details || errorData.error || errorData.message || "Duplicate order detected. Please wait a moment.");
            return;
          } else if (response.status === 403) {
            toast.error(errorData.errorMessage || errorData.error || errorData.message || "Forbidden: You do not have permission to place this order.");
            return;
          } else if (response.status === 404) {
            toast.error(errorData.errorMessage || errorData.error || errorData.message || "Could not place the order. Please try again.");
            return;
          } else if (response.status === 429) {
            toast.error(errorData.errorMessage || errorData.error || errorData.message || "Too many requests. Please wait a moment and try again.");
            return;
          } else if (response.status === 422 || response.status === 400) {
            if (errorData.details && Array.isArray(errorData.details)) {
              errorData.details.forEach((detail: any) => {
                toast.error(`${detail.field ? detail.field + ": " : ""}${detail.message || detail}`);
              });
            } else {
              toast.error(errorData.details || errorData.errorMessage || errorData.error || errorData.message || "Order validation failed. Please check your details.");
            }
            return;
          } else if (response.status >= 500) {
            toast.error(errorData.errorMessage || errorData.error || errorData.message || `Server error (${response.status}). Please try again shortly.`);
            return;
          } else {
            toast.error(errorData.errorMessage || errorData.error || errorData.message || "Failed to place order.");
            return;
          }
        } catch {
          toast.error(`Order failed (${response.status}). Please try again.`);
          return;
        }
      }

      const data = await response.json();
      console.log("✅ Parsed /placeorder response data:", data);

      if (data?.statusCode === 401 || data?.status === 401) {
        handle401Unauthorized(data?.errorMessage || data?.message || data?.error);
        return;
      }

      const orderId: string = String(
        data?.orderId ||
        data?.order?.orderId ||
        data?.id ||
        data?.data?.orderId ||
        data?.data?.order?.orderId ||
        data?.data?.id ||
        (data?.order && typeof data.order === "object" ? data.order.id : "") ||
        ""
      );
      console.log("🆔 Extracted order ID:", orderId);

      const isSuccess =
        response.ok &&
        (data?.statusCode === 200 ||
          data?.statusCode === 0 ||
          data?.statusDescription === "OK" ||
          data?.success === true ||
          !!data?.successMessage ||
          !!orderId);

      if (!isSuccess && !orderId) {
        console.error("❌ Place order was not successful in response body:", data);
        toast.error(data?.errorMessage || data?.error || data?.message || "Failed to place order.");
        return;
      }

      setIsOrderPlaced(true);

      // Success Handling: Clear form and store cart strictly after successful order
      setCheckoutForm({
        name: "",
        lastname: "",
        phone: "",
        email: "",
        company: "",
        orderNotice: "",
      });

      if (resolvedStoreSlug) {
        clearStoreCart(resolvedStoreSlug);
      }
      clearCart();
      cartApi.clearCart().catch(() => { });

      try {
        window.dispatchEvent(new CustomEvent("orderCompleted"));
      } catch { }

      const successMessage =
        data?.successMessage ||
        (orderId ? `Order #${orderId} placed successfully!` : "Order placed successfully!");
      toast.success(successMessage);

      // Route to store-scoped order success page
      const successUrl = buildOrderSuccessUrl(resolvedStoreSlug, orderId || undefined);
      router.push(successUrl);
    } catch (error: any) {
      console.error("💥 Error in makePurchase:", error);
      toast.error(error?.message || "Order placement failed. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isCartReady) {
    return (
      <div className="min-h-[70vh] bg-[var(--bg-primary)] flex items-center justify-center">
        <Loader />
      </div>
    );
  }

  // If order placement is in progress or completed, show clean processing state instead of empty cart
  if (isSubmitting || isOrderPlaced) {
    if (checkoutProducts.length === 0 || isOrderPlaced) {
      return (
        <div className="min-h-[70vh] bg-[var(--bg-primary)] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
          <div className="max-w-md w-full bg-[var(--bg-surface)] rounded-2xl border border-[var(--border-color)] p-8 text-center shadow-sm">
            <div className="w-16 h-16 rounded-full bg-[var(--hover-bg)] flex items-center justify-center mx-auto mb-4 text-[var(--text-primary)]">
              <FiLoader className="w-8 h-8 animate-spin text-[var(--text-primary)]" />
            </div>
            <h2 className="text-xl font-bold text-[var(--text-primary)] mb-2">
              {isOrderPlaced ? "Order Placed Successfully!" : "Processing Your Order..."}
            </h2>
            <p className="text-sm text-[var(--text-secondary)]">
              {isOrderPlaced
                ? "Redirecting to your order confirmation..."
                : "Please wait while we confirm your order details."}
            </p>
          </div>
        </div>
      );
    }
  }

  // If cart is empty, render clean store-scoped empty state (only when not placing order or navigating)
  if (!isSubmitting && !isOrderPlaced && checkoutProducts.length === 0) {
    const returnStoreHref = resolvedStoreSlug ? buildStoreUrl(resolvedStoreSlug) : "/shop";
    return (
      <div className="min-h-[70vh] bg-[var(--bg-primary)] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-md w-full bg-[var(--bg-surface)] rounded-2xl border border-[var(--border-color)] p-8 text-center shadow-sm">
          <div className="w-16 h-16 rounded-full bg-[var(--hover-bg)] flex items-center justify-center mx-auto mb-4 text-[var(--text-secondary)]">
            <FiShoppingBag className="w-8 h-8" />
          </div>
          <h1 className="text-xl font-bold text-[var(--text-primary)] mb-2">Your checkout cart is empty</h1>
          <p className="text-sm text-[var(--text-secondary)] mb-6">
            {resolvedStoreSlug
              ? `There are currently no items in your cart for ${resolvedStoreSlug}. Add some products to proceed to checkout.`
              : "There are currently no items in your cart. Start shopping to proceed to checkout."}
          </p>
          <Link
            href={returnStoreHref}
            className="inline-flex items-center justify-center px-6 py-3 rounded-xl bg-[var(--btn-primary)] hover:bg-[var(--btn-primary-hover)] text-[var(--btn-primary-text)] font-medium text-sm transition-colors w-full"
          >
            {resolvedStoreSlug ? `Return to ${resolvedStoreSlug}` : "Start Shopping"}
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--bg-primary)]">
      <SectionTitle
        title="Checkout"
        path={resolvedStoreSlug ? `${resolvedStoreSlug} / Checkout` : "Home / Cart / Checkout"}
      />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Form */}
          <div className="lg:col-span-7 bg-[var(--bg-surface)] rounded-2xl border border-[var(--border-color)] p-6 sm:p-8 shadow-sm">
            {authError && (
              <div
                role="alert"
                className="mb-6 p-4 rounded-xl bg-red-50 border border-red-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center shrink-0">
                    <span className="text-xl">🔒</span>
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-red-900">
                      Session Expired (401 Unauthorized)
                    </p>
                    <p className="text-xs text-red-700 mt-0.5">{authError}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => router.push(`/login?callbackUrl=${encodeURIComponent(currentCheckoutUrl)}&expired=true`)}
                  className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-xs font-semibold rounded-lg transition-colors shadow-sm whitespace-nowrap self-end sm:self-auto"
                >
                  Log In Again &rarr;
                </button>
              </div>
            )}
            <form onSubmit={(e) => { e.preventDefault(); makePurchase(); }}>
              {/* Contact Information Section */}
              <section aria-labelledby="contact-heading" className="mb-8">
                <div className="pb-3 border-b border-[var(--border-color)] flex items-center justify-between">
                  <h2 id="contact-heading" className="text-base font-bold text-[var(--text-primary)]">
                    Customer &amp; Contact Details
                  </h2>
                  <span className="text-xs text-[var(--text-secondary)]">Used for order invoice &amp; tracking</span>
                </div>
             
              </section>

              {/* Shipping Address Section */}
              <section aria-labelledby="shipping-heading" className="mt-8">
                <div className="flex items-center justify-between pb-3 border-b border-[var(--border-color)]">
                  <h2
                    id="shipping-heading"
                    className="text-base font-bold text-[var(--text-primary)] flex items-center gap-2"
                  >
                    <span>Shipping Address</span>
                    {shippingAddresses.length > 0 && (
                      <span className="text-xs font-normal text-[var(--text-secondary)]">
                        ({shippingAddresses.length} saved)
                      </span>
                    )}
                  </h2>
                  {!showAddressForm && shippingAddresses.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setShowAddressForm(true)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-[var(--btn-primary)] bg-[var(--bg-surface)] hover:bg-[var(--bg-primary)] text-[var(--text-primary)] text-xs font-bold rounded-xl transition-all shadow-2xs"
                    >
                      <FiPlus className="w-3.5 h-3.5" />
                      Add New Address
                    </button>
                  )}
                </div>

                {/* State: Loading Addresses */}
                {isLoadingAddresses ? (
                  <div className="mt-5 p-8 rounded-xl bg-[var(--bg-primary)] border border-[var(--border-color)] flex flex-col items-center justify-center text-center">
                    <FiLoader className="w-6 h-6 animate-spin text-[var(--text-primary)] mb-2" />
                    <p className="text-xs font-medium text-[var(--text-secondary)]">Loading your shipping addresses...</p>
                  </div>
                ) : addressError ? (
                  <div className="mt-5 p-4 rounded-xl bg-red-50 border border-red-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5 text-xs text-red-800">
                      <FiAlertCircle className="w-4 h-4 text-red-600 shrink-0" />
                      <span>{addressError}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => loadShippingAddresses()}
                      className="px-3 py-1.5 bg-red-600 hover:bg-red-700 text-white text-xs font-semibold rounded-lg transition-colors shadow-2xs whitespace-nowrap self-end sm:self-auto"
                    >
                      Retry
                    </button>
                  </div>
                ) : (
                  <>
                    {/* Existing Addresses Cards */}
                    {shippingAddresses.length > 0 ? (
                      <div className="mt-5 space-y-3">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                          {shippingAddresses.map((addr) => {
                            const isSelected =
                              selectedShippingAddress?.addressId === addr.addressId ||
                              (!selectedShippingAddress && addr.isDefault);

                            const displayName = addr.toName || addr.name || "Customer";
                            const fullStreet = [addr.address1, addr.address2].filter(Boolean).join(", ");
                            const locationLine = `${addr.city ? addr.city + ", " : ""}${addr.state || ""} ${addr.postalCode ? "- " + addr.postalCode : ""}`.trim();

                            return (
                              <div
                                key={addr.addressId || addr.postalCode}
                                onClick={() => handleSelectAddress(addr)}
                                role="radio"
                                aria-checked={isSelected}
                                tabIndex={0}
                                onKeyDown={(e) => {
                                  if (e.key === " " || e.key === "Enter") {
                                    e.preventDefault();
                                    handleSelectAddress(addr);
                                  }
                                }}
                                className={`relative text-left p-4 rounded-xl border transition-all cursor-pointer flex flex-col justify-between ${
                                  isSelected
                                    ? "border-[var(--btn-primary)] bg-[var(--bg-primary)] ring-2 ring-[color-mix(in_srgb,var(--btn-primary)_10%,transparent)] shadow-sm"
                                    : "border-[var(--border-color)] bg-[var(--bg-surface)] hover:border-[var(--border-input)] shadow-2xs"
                                }`}
                              >
                                <div>
                                  <div className="flex items-start justify-between gap-2 mb-1.5">
                                    <h4 className="font-bold text-sm text-[var(--text-primary)] line-clamp-1">
                                      {displayName}
                                    </h4>
                                    {addr.isDefault && (
                                      <span className="text-[10px] font-semibold uppercase px-2 py-0.5 rounded-full bg-[var(--btn-primary)] text-[var(--btn-primary-text)] shrink-0">
                                        Default
                                      </span>
                                    )}
                                  </div>
                                  <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                                    {fullStreet}
                                  </p>
                                  {locationLine && (
                                    <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                                      {locationLine}
                                    </p>
                                  )}
                                  <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                                    {addr.country}
                                  </p>
                                  {addr.phone && (
                                    <p className="text-xs text-[var(--text-secondary)] mt-2 flex items-center gap-1.5">
                                      <span className="font-medium text-[var(--text-secondary)]">Phone:</span> {addr.phone}
                                    </p>
                                  )}
                                </div>

                                <div className="mt-4 pt-3 border-t border-[var(--border-color)] flex items-center gap-2">
                                  {isSelected ? (
                                    <>
                                      <div className="w-4 h-4 rounded-full border-2 border-[var(--btn-primary)] flex items-center justify-center shrink-0">
                                        <div className="w-2 h-2 rounded-full bg-[var(--btn-primary)]" />
                                      </div>
                                      <span className="text-xs font-bold text-[var(--text-primary)]">
                                        ● Use this address
                                      </span>
                                    </>
                                  ) : (
                                    <>
                                      <div className="w-4 h-4 rounded-full border-2 border-[var(--border-input)] shrink-0" />
                                      <span className="text-xs font-medium text-[var(--text-secondary)]">
                                        ○ Use this address
                                      </span>
                                    </>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    ) : (
                      /* Zero Addresses State */
                      <div className="mt-5 p-8 text-center rounded-xl bg-[var(--bg-primary)] border border-dashed border-[var(--border-input)]">
                        <div className="w-12 h-12 rounded-full bg-[var(--bg-surface)] border border-[var(--border-color)] flex items-center justify-center mx-auto mb-3 shadow-2xs text-[var(--text-secondary)]">
                          <FiMapPin className="w-5 h-5" />
                        </div>
                        <h3 className="text-sm font-bold text-[var(--text-primary)]">No shipping address found</h3>
                        <p className="text-xs text-[var(--text-secondary)] mt-1 mb-4 max-w-sm mx-auto">
                          Please add a shipping address so we know where to deliver your order.
                        </p>
                        {!showAddressForm && (
                          <button
                            type="button"
                            onClick={() => setShowAddressForm(true)}
                            className="inline-flex items-center gap-2 px-4 py-2.5 bg-[var(--btn-primary)] hover:bg-[var(--btn-primary-hover)] text-[var(--btn-primary-text)] text-xs font-bold rounded-xl transition-all shadow-2xs"
                          >
                            <FiPlus className="w-4 h-4" />
                            Add New Address
                          </button>
                        )}
                      </div>
                    )}

                    {/* Add New Address Form Modal/Inline */}
                    {showAddressForm && (
                      <div className="mt-6 p-5 sm:p-6 rounded-2xl bg-[var(--bg-primary)] border border-[var(--btn-primary)] shadow-sm">
                        <div className="flex items-center justify-between pb-3 mb-5 border-b border-[var(--border-color)]">
                          <div>
                            <h3 className="text-sm font-bold text-[var(--text-primary)]">Add New Shipping Address</h3>
                            <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                              Enter your shipping details. Fields marked with * are required.
                            </p>
                          </div>
                          {shippingAddresses.length > 0 && (
                            <button
                              type="button"
                              onClick={handleCancelNewAddress}
                              disabled={isCreatingAddress}
                              className="w-8 h-8 rounded-full border border-[var(--border-color)] bg-[var(--bg-surface)] flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--btn-primary)] transition-all"
                              aria-label="Close address form"
                            >
                              <FiX className="w-4 h-4" />
                            </button>
                          )}
                        </div>

                        <div className="space-y-4">
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                              <label htmlFor="new-addr-name" className="text-xs font-bold text-[var(--text-primary)] mb-1.5 block">
                                Full Name *
                              </label>
                              <input
                                type="text"
                                id="new-addr-name"
                                name="name"
                                disabled={isCreatingAddress}
                                value={newAddressForm.name}
                                onChange={(e) => {
                                  setNewAddressForm((prev) => ({
                                    ...prev,
                                    name: e.target.value,
                                    toName: prev.toName || e.target.value,
                                  }));
                                  if (newAddressErrors.name) {
                                    setNewAddressErrors((prev) => ({ ...prev, name: "" }));
                                  }
                                }}
                                placeholder="John Doe"
                                className={`w-full px-3.5 py-2.5 h-10 text-sm rounded-xl border bg-[var(--bg-surface)] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--btn-primary)] transition-all shadow-2xs disabled:opacity-50 ${
                                  newAddressErrors.name ? "border-red-500" : "border-[var(--border-color)]"
                                }`}
                              />
                              {newAddressErrors.name && (
                                <p className="text-xs text-red-600 mt-1">{newAddressErrors.name}</p>
                              )}
                            </div>

                            <div>
                              <label htmlFor="new-addr-toname" className="text-xs font-bold text-[var(--text-primary)] mb-1.5 block">
                                Recipient Name *
                              </label>
                              <input
                                type="text"
                                id="new-addr-toname"
                                name="toName"
                                disabled={isCreatingAddress}
                                value={newAddressForm.toName}
                                onChange={(e) => {
                                  setNewAddressForm((prev) => ({ ...prev, toName: e.target.value }));
                                  if (newAddressErrors.toName) {
                                    setNewAddressErrors((prev) => ({ ...prev, toName: "" }));
                                  }
                                }}
                                placeholder="John Doe"
                                className={`w-full px-3.5 py-2.5 h-10 text-sm rounded-xl border bg-[var(--bg-surface)] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--btn-primary)] transition-all shadow-2xs disabled:opacity-50 ${
                                  newAddressErrors.toName ? "border-red-500" : "border-[var(--border-color)]"
                                }`}
                              />
                              {newAddressErrors.toName && (
                                <p className="text-xs text-red-600 mt-1">{newAddressErrors.toName}</p>
                              )}
                            </div>
                          </div>

                          <div>
                            <label htmlFor="new-addr-phone" className="text-xs font-bold text-[var(--text-primary)] mb-1.5 block">
                              Phone *
                            </label>
                            <input
                              type="tel"
                              id="new-addr-phone"
                              name="phone"
                              disabled={isCreatingAddress}
                              value={newAddressForm.phone}
                              onChange={(e) => {
                                setNewAddressForm((prev) => ({ ...prev, phone: e.target.value }));
                                if (newAddressErrors.phone) {
                                  setNewAddressErrors((prev) => ({ ...prev, phone: "" }));
                                }
                              }}
                              placeholder="9876543210"
                              className={`w-full px-3.5 py-2.5 h-10 text-sm rounded-xl border bg-[var(--bg-surface)] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--btn-primary)] transition-all shadow-2xs disabled:opacity-50 ${
                                newAddressErrors.phone ? "border-red-500" : "border-[var(--border-color)]"
                              }`}
                            />
                            {newAddressErrors.phone && (
                              <p className="text-xs text-red-600 mt-1">{newAddressErrors.phone}</p>
                            )}
                          </div>

                          <div>
                            <label htmlFor="new-addr-line1" className="text-xs font-bold text-[var(--text-primary)] mb-1.5 block">
                              Address Line 1 *
                            </label>
                            <input
                              type="text"
                              id="new-addr-line1"
                              name="address1"
                              disabled={isCreatingAddress}
                              value={newAddressForm.address1}
                              onChange={(e) => {
                                setNewAddressForm((prev) => ({ ...prev, address1: e.target.value }));
                                if (newAddressErrors.address1) {
                                  setNewAddressErrors((prev) => ({ ...prev, address1: "" }));
                                }
                              }}
                              placeholder="123 Main Street"
                              className={`w-full px-3.5 py-2.5 h-10 text-sm rounded-xl border bg-[var(--bg-surface)] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--btn-primary)] transition-all shadow-2xs disabled:opacity-50 ${
                                newAddressErrors.address1 ? "border-red-500" : "border-[var(--border-color)]"
                              }`}
                            />
                            {newAddressErrors.address1 && (
                              <p className="text-xs text-red-600 mt-1">{newAddressErrors.address1}</p>
                            )}
                          </div>

                          <div>
                            <label htmlFor="new-addr-line2" className="text-xs font-bold text-[var(--text-primary)] mb-1.5 block">
                              Address Line 2 (Optional)
                            </label>
                            <input
                              type="text"
                              id="new-addr-line2"
                              name="address2"
                              disabled={isCreatingAddress}
                              value={newAddressForm.address2}
                              onChange={(e) =>
                                setNewAddressForm((prev) => ({ ...prev, address2: e.target.value }))
                              }
                              placeholder="Apartment, suite, unit, etc."
                              className="w-full px-3.5 py-2.5 h-10 text-sm rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--btn-primary)] transition-all shadow-2xs disabled:opacity-50"
                            />
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                              <label htmlFor="new-addr-city" className="text-xs font-bold text-[var(--text-primary)] mb-1.5 block">
                                City *
                              </label>
                              <input
                                type="text"
                                id="new-addr-city"
                                name="city"
                                disabled={isCreatingAddress}
                                value={newAddressForm.city}
                                onChange={(e) => {
                                  setNewAddressForm((prev) => ({ ...prev, city: e.target.value }));
                                  if (newAddressErrors.city) {
                                    setNewAddressErrors((prev) => ({ ...prev, city: "" }));
                                  }
                                }}
                                placeholder="City"
                                className={`w-full px-3.5 py-2.5 h-10 text-sm rounded-xl border bg-[var(--bg-surface)] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--btn-primary)] transition-all shadow-2xs disabled:opacity-50 ${
                                  newAddressErrors.city ? "border-red-500" : "border-[var(--border-color)]"
                                }`}
                              />
                              {newAddressErrors.city && (
                                <p className="text-xs text-red-600 mt-1">{newAddressErrors.city}</p>
                              )}
                            </div>

                            <div>
                              <label htmlFor="new-addr-state" className="text-xs font-bold text-[var(--text-primary)] mb-1.5 block">
                                State / Province *
                              </label>
                              <input
                                type="text"
                                id="new-addr-state"
                                name="state"
                                disabled={isCreatingAddress}
                                value={newAddressForm.state}
                                onChange={(e) => {
                                  setNewAddressForm((prev) => ({
                                    ...prev,
                                    state: e.target.value,
                                    stateProvinceGeoId: prev.stateProvinceGeoId || e.target.value.toUpperCase(),
                                  }));
                                  if (newAddressErrors.state) {
                                    setNewAddressErrors((prev) => ({ ...prev, state: "" }));
                                  }
                                }}
                                placeholder="State"
                                className={`w-full px-3.5 py-2.5 h-10 text-sm rounded-xl border bg-[var(--bg-surface)] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--btn-primary)] transition-all shadow-2xs disabled:opacity-50 ${
                                  newAddressErrors.state ? "border-red-500" : "border-[var(--border-color)]"
                                }`}
                              />
                              {newAddressErrors.state && (
                                <p className="text-xs text-red-600 mt-1">{newAddressErrors.state}</p>
                              )}
                            </div>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                            <div>
                              <label htmlFor="new-addr-postal" className="text-xs font-bold text-[var(--text-primary)] mb-1.5 block">
                                Postal Code *
                              </label>
                              <input
                                type="text"
                                id="new-addr-postal"
                                name="postalCode"
                                disabled={isCreatingAddress}
                                value={newAddressForm.postalCode}
                                onChange={(e) => {
                                  setNewAddressForm((prev) => ({ ...prev, postalCode: e.target.value }));
                                  if (newAddressErrors.postalCode) {
                                    setNewAddressErrors((prev) => ({ ...prev, postalCode: "" }));
                                  }
                                }}
                                placeholder="Postal code"
                                className={`w-full px-3.5 py-2.5 h-10 text-sm rounded-xl border bg-[var(--bg-surface)] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--btn-primary)] transition-all shadow-2xs disabled:opacity-50 ${
                                  newAddressErrors.postalCode ? "border-red-500" : "border-[var(--border-color)]"
                                }`}
                              />
                              {newAddressErrors.postalCode && (
                                <p className="text-xs text-red-600 mt-1">{newAddressErrors.postalCode}</p>
                              )}
                            </div>

                            <div>
                              <label htmlFor="new-addr-country" className="text-xs font-bold text-[var(--text-primary)] mb-1.5 block">
                                Country *
                              </label>
                              <input
                                type="text"
                                id="new-addr-country"
                                name="country"
                                disabled={isCreatingAddress}
                                value={newAddressForm.country}
                                onChange={(e) => {
                                  setNewAddressForm((prev) => ({ ...prev, country: e.target.value }));
                                  if (newAddressErrors.country) {
                                    setNewAddressErrors((prev) => ({ ...prev, country: "" }));
                                  }
                                }}
                                placeholder="Country"
                                className={`w-full px-3.5 py-2.5 h-10 text-sm rounded-xl border bg-[var(--bg-surface)] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--btn-primary)] transition-all shadow-2xs disabled:opacity-50 ${
                                  newAddressErrors.country ? "border-red-500" : "border-[var(--border-color)]"
                                }`}
                              />
                              {newAddressErrors.country && (
                                <p className="text-xs text-red-600 mt-1">{newAddressErrors.country}</p>
                              )}
                            </div>

                            <div>
                              <label htmlFor="new-addr-country-geo" className="text-xs font-bold text-[var(--text-primary)] mb-1.5 block">
                                Country Geo ID
                              </label>
                              <input
                                type="text"
                                id="new-addr-country-geo"
                                name="countryGeoId"
                                disabled={isCreatingAddress}
                                value={newAddressForm.countryGeoId}
                                onChange={(e) =>
                                  setNewAddressForm((prev) => ({ ...prev, countryGeoId: e.target.value }))
                                }
                                placeholder="IND, USA"
                                className="w-full px-3.5 py-2.5 h-10 text-sm rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--btn-primary)] transition-all shadow-2xs disabled:opacity-50"
                              />
                            </div>
                          </div>

                          <div className="pt-4 flex items-center justify-end gap-3 border-t border-[var(--border-color)]">
                            <button
                              type="button"
                              onClick={handleCancelNewAddress}
                              disabled={isCreatingAddress}
                              className="px-4 py-2 border border-[var(--border-color)] bg-[var(--bg-surface)] hover:bg-[var(--hover-bg)] text-[var(--text-primary)] text-xs font-bold rounded-xl transition-all shadow-2xs disabled:opacity-50"
                            >
                              Cancel
                            </button>
                            <button
                              type="button"
                              onClick={handleCreateAddress}
                              disabled={isCreatingAddress}
                              className="px-5 py-2 bg-[var(--btn-primary)] hover:bg-[var(--btn-primary-hover)] text-[var(--btn-primary-text)] text-xs font-bold rounded-xl transition-all shadow-2xs flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                              {createAddressState === "adding" ? (
                                <>
                                  <FiLoader className="w-3.5 h-3.5 animate-spin" />
                                  <span>Adding Address...</span>
                                </>
                              ) : createAddressState === "added" ? (
                                <>
                                  <FiCheck className="w-3.5 h-3.5 text-emerald-400" />
                                  <span>Address Added</span>
                                </>
                              ) : (
                                <span>Add Address</span>
                              )}
                            </button>
                          </div>
                        </div>
                      </div>
                    )}
                  </>
                )}
              </section>

              {/* Payment Method Selection */}
              <section aria-labelledby="payment-heading" className="mt-8">
                <div className="pb-3 border-b border-[var(--border-color)]">
                  <h2 id="payment-heading" className="text-base font-bold text-[var(--text-primary)]">
                    Payment Method
                  </h2>
                </div>

                <div
                  role="radiogroup"
                  aria-labelledby="payment-heading"
                  className="mt-5 space-y-3"
                >
                  {PAYMENT_METHODS.map((method) => {
                    const isSelected = selectedPaymentMethod === method.id;
                    const Icon = method.icon;
                    return (
                      <div
                        key={method.id}
                        id={`payment-method-${method.id}`}
                        onClick={() => {
                          setSelectedPaymentMethod(method.id);
                          setPaymentError(null);
                        }}
                        role="radio"
                        aria-checked={isSelected}
                        aria-label={`${method.label} - ${method.description}`}
                        tabIndex={0}
                        onKeyDown={(e) => {
                          if (e.key === " " || e.key === "Enter") {
                            e.preventDefault();
                            setSelectedPaymentMethod(method.id);
                            setPaymentError(null);
                          }
                        }}
                        className={`relative text-left p-4 rounded-xl border transition-all cursor-pointer flex items-center justify-between gap-4 outline-none focus-visible:ring-2 focus-visible:ring-[var(--btn-primary)] ${
                          isSelected
                            ? "border-[var(--btn-primary)] bg-[var(--bg-primary)] ring-2 ring-[color-mix(in_srgb,var(--btn-primary)_10%,transparent)] shadow-sm"
                            : "border-[var(--border-color)] bg-[var(--bg-surface)] hover:border-[var(--border-input)] shadow-2xs"
                        }`}
                      >
                        <div className="flex items-center gap-3.5">
                          <div className="flex items-center justify-center shrink-0">
                            {isSelected ? (
                              <div className="w-4 h-4 rounded-full border-2 border-[var(--btn-primary)] flex items-center justify-center">
                                <div className="w-2 h-2 rounded-full bg-[var(--btn-primary)]" />
                              </div>
                            ) : (
                              <div className="w-4 h-4 rounded-full border-2 border-[var(--border-input)]" />
                            )}
                          </div>
                          <div>
                            <h4 className="font-bold text-sm text-[var(--text-primary)]">{method.label}</h4>
                            <p className="text-xs text-[var(--text-secondary)] mt-0.5">{method.description}</p>
                          </div>
                        </div>
                        <div
                          className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 transition-colors ${
                            isSelected ? "bg-[var(--btn-primary)] text-[var(--btn-primary-text)]" : "bg-[var(--hover-bg)] text-[var(--text-secondary)]"
                          }`}
                        >
                          <Icon className="w-4 h-4" />
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Transparent Payment Processing Disclaimer */}
                <div className="mt-3.5 p-3 rounded-xl bg-[var(--bg-primary)] border border-[var(--border-color)] text-[11px] text-[var(--text-secondary)] leading-relaxed">
                  <strong>Payment Notice:</strong> No payment is taken now. You pay when your order is delivered.
                </div>

                {paymentError && (
                  <p className="text-xs text-red-600 mt-2.5 flex items-center gap-1.5" role="alert">
                    <FiAlertCircle className="w-3.5 h-3.5 shrink-0" />
                    <span>{paymentError}</span>
                  </p>
                )}
              </section>

              <div className="mt-8 pt-6 border-t border-[var(--border-color)]">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full h-11 px-6 rounded-xl bg-[var(--btn-primary)] hover:bg-[var(--btn-primary-hover)] text-[var(--btn-primary-text)] font-bold text-sm transition-all shadow-2xs flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                >
                  {isSubmitting ? (
                    <>
                      <FiLoader className="w-4 h-4 animate-spin" />
                      <span>Processing Order...</span>
                    </>
                  ) : (
                    <span>Complete &amp; Place Order</span>
                  )}
                </button>
              </div>
            </form>
          </div>

          {/* Order Summary Sidebar */}
          <div className="lg:col-span-5 bg-[var(--bg-surface)] rounded-2xl border border-[var(--border-color)] p-6 sm:p-8 shadow-sm sticky top-24">
            <h2 id="summary-heading" className="text-lg font-bold text-[var(--text-primary)] pb-3 border-b border-[var(--border-color)] flex items-center justify-between">
              <span>Order Summary ({checkoutProducts.reduce((acc, p) => acc + p.amount, 0)} items)</span>
              {resolvedStoreSlug && (
                <span className="text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full">
                  Store: {resolvedStoreSlug}
                </span>
              )}
            </h2>

            <ul role="list" className="divide-y divide-[var(--border-color)] max-h-96 overflow-y-auto my-4">
              {checkoutProducts.map((product) => (
                <li key={product?.id} className="py-4 flex items-center gap-4">
                  <div className="w-16 h-16 rounded-lg bg-[var(--bg-primary)] border border-[var(--border-color)] p-1.5 flex-shrink-0 flex items-center justify-center overflow-hidden">
                    {product?.image && !product.image.includes("product_placeholder.jpg") ? (
                      <Image
                        src={
                          product.image.startsWith("http") || product.image.startsWith("blob:")
                            ? product.image
                            : `/${product.image.replace(/^\/+/, "")}`
                        }
                        alt={product?.title || "Product"}
                        width={64}
                        height={64}
                        className="w-full h-full object-contain"
                      />
                    ) : (
                      <FiPackage className="w-6 h-6 text-[var(--text-muted)]" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="text-sm font-semibold text-[var(--text-primary)] line-clamp-1">{product?.title}</h4>
                    {product?.attributes && (
                      <p className="text-xs text-[var(--text-secondary)] mt-0.5">{formatAttributes(product.attributes)}</p>
                    )}
                    <p className="text-xs text-[var(--text-secondary)] mt-0.5">Qty: {product?.amount}</p>
                  </div>
                  <p className="text-sm font-bold text-[var(--text-primary)] flex-shrink-0">
                    ₹{((Number(product?.price) || 0) * product?.amount).toLocaleString()}
                  </p>
                </li>
              ))}
            </ul>

            <dl className="border-t border-[var(--border-color)] pt-4 space-y-3 text-sm">
              <div className="flex items-center justify-between text-[var(--text-secondary)]">
                <dt>Subtotal</dt>
                <dd className="font-semibold text-[var(--text-primary)]">₹{Number(checkoutTotal).toLocaleString()}</dd>
              </div>
              {/* With no charge from the server, the order really is delivered free */}
              <div className="flex items-center justify-between text-[var(--text-secondary)]">
                <dt>Delivery</dt>
                <dd className="font-semibold text-[var(--text-primary)]">
                  {charges.shipping ? `₹${charges.shipping.toLocaleString()}` : "Free"}
                </dd>
              </div>
              <div className="flex items-center justify-between text-[var(--text-secondary)]">
                <dt>GST</dt>
                <dd className="font-semibold text-[var(--text-primary)]">
                  {charges.tax ? `₹${charges.tax.toLocaleString()} (included)` : "Included in price"}
                </dd>
              </div>
              <div className="flex items-center justify-between border-t border-[var(--border-color)] pt-3 text-base">
                <dt className="font-bold text-[var(--text-primary)]">Total</dt>
                <dd className="font-extrabold text-xl text-[var(--text-primary)]">
                  ₹{Number(payable).toLocaleString()}
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </main>
    </div>
  );
};

export default CheckoutModule;
