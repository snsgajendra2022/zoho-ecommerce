"use client";
import React, { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import SectionTitle from "@/components/SectionTitle";
import { FiPackage, FiClock, FiShoppingBag, FiAlertCircle, FiMessageSquare } from "react-icons/fi";
import apiClient, { getAuthToken, handleUnauthorized } from "@/lib/api";
import toast from "react-hot-toast";
import { formatPrice } from "@/lib/money";
import { formatAttributes } from "@/lib/variants";
import TrackButton from "@/components/TrackButton";

interface OrderItem {
  productId?: string;
  quantity?: number;
  price?: number;
  name?: string;
  itemDescription?: string;
  attributes?: Record<string, string>;
}

interface OrderRecord {
  orderId?: string;
  id?: string;
  orderDate?: string;
  createdAt?: string;
  status?: string;
  total?: number;
  orderTotal?: number;
  items?: OrderItem[];
  orderItems?: OrderItem[];
  city?: string;
  country?: string;
  canReview?: boolean;
}

const OrdersPage = () => {
  const { data: session, status: sessionStatus } = useSession();
  const router = useRouter();
  const params = useParams<{ storeSlug?: string }>();
  const storeSlug = params?.storeSlug ? String(params.storeSlug) : "";
  const ordersPath = storeSlug ? `/${storeSlug}/orders` : "/orders";
  const shopPath = storeSlug ? `/${storeSlug}` : "/shop";
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (sessionStatus === "loading") return;

    const token = getAuthToken();
    const isAuthenticated = sessionStatus === "authenticated" || !!token;

    if (!isAuthenticated) {
      toast.error("Please sign in to view your orders");
      router.replace(`${storeSlug ? `/${storeSlug}/login` : "/login"}?redirect=${encodeURIComponent(ordersPath)}`);
      return;
    }

    const loadOrders = async () => {
      setIsLoading(true);
      setErrorMessage(null);
      try {
        const customerEmail = session?.user?.email || (typeof window !== "undefined" ? localStorage.getItem("customer_email") : null);
        const query = customerEmail ? `?email=${encodeURIComponent(customerEmail)}` : "";
        const res = await apiClient.get(`/orders${query}`);
        if (res.status === 401) {
          handleUnauthorized(ordersPath);
          return;
        }

        if (!res.ok) {
          setErrorMessage("Unable to load orders. Please try again.");
          return;
        }

        const data = await res.json().catch(() => null);
        const list = Array.isArray(data?.orders)
          ? data.orders
          : Array.isArray(data?.data?.orders)
          ? data.data.orders
          : Array.isArray(data?.data)
          ? data.data
          : Array.isArray(data)
          ? data
          : [];

        setOrders(list);
      } catch (err) {
        console.error("Orders load error:", err);
        setErrorMessage("Unable to load orders. Please try again.");
      } finally {
        setIsLoading(false);
      }
    };

    loadOrders();
  }, [sessionStatus, router, session?.user?.email, storeSlug, ordersPath]);

  return (
    <div className="min-h-screen bg-[var(--bg-primary)]">
      <SectionTitle title="My Orders" path="Home / Account / Orders" />

      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full">
        {isLoading ? (
          <div aria-busy="true" aria-label="Loading orders" className="space-y-4">
            {[0, 1, 2].map((idx) => (
              <div
                key={idx}
                className="bg-[var(--bg-surface)] rounded-2xl border border-[var(--border-color)] p-5 sm:p-6 shadow-xs space-y-4 animate-pulse motion-reduce:animate-none"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[var(--border-color)]">
                  <div className="space-y-2">
                    <div className="h-4 w-44 rounded bg-[var(--border-color)]" />
                    <div className="h-3 w-28 rounded bg-[var(--border-color)]" />
                  </div>
                  <div className="space-y-2">
                    <div className="h-3 w-20 rounded bg-[var(--border-color)]" />
                    <div className="h-5 w-24 rounded bg-[var(--border-color)]" />
                  </div>
                </div>
                <div className="h-4 w-32 rounded bg-[var(--border-color)]" />
              </div>
            ))}
          </div>
        ) : errorMessage ? (
          <div className="p-6 bg-red-50 border border-red-200 rounded-2xl flex items-center justify-between gap-4">
            <div className="flex items-center gap-2.5 text-xs text-red-800">
              <FiAlertCircle className="w-4 h-4 text-red-600 shrink-0" />
              <span>{errorMessage}</span>
            </div>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-3 py-1.5 bg-red-600 hover:bg-red-700 text-white text-xs font-bold rounded-xl transition-colors shadow-2xs"
            >
              Retry
            </button>
          </div>
        ) : orders.length === 0 ? (
          <div className="p-10 text-center bg-[var(--bg-surface)] rounded-2xl border border-[var(--border-color)] shadow-xs">
            <div className="w-14 h-14 rounded-full bg-[var(--bg-primary)] border border-[var(--border-color)] flex items-center justify-center mx-auto mb-4 text-[var(--text-secondary)]">
              <FiPackage className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-[var(--text-primary)]">No orders found</h3>
            <p className="text-xs text-[var(--text-secondary)] mt-1 mb-6 max-w-sm mx-auto">
              You haven&apos;t placed any orders yet. Explore our product catalog and start shopping!
            </p>
            <Link
              href={shopPath}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-[var(--btn-primary)] hover:bg-[var(--btn-primary-hover)] text-[var(--btn-primary-text)] text-xs font-bold rounded-xl transition-all shadow-2xs"
            >
              <FiShoppingBag className="w-4 h-4" />
              <span>Browse Catalog</span>
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex items-center justify-between pb-2">
              <h2 className="text-base font-bold text-[var(--text-primary)]">
                Order History ({orders.length})
              </h2>
              <Link href={shopPath} className="text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] font-semibold underline">
                Continue Shopping &rarr;
              </Link>
            </div>

            {orders.map((order, idx) => {
              const orderId = order.orderId || order.id || `Order #${idx + 1}`;
              const orderTotal = Number(order.total || order.orderTotal || 0);
              const orderDate = order.orderDate || order.createdAt;
              const items = order.items || order.orderItems || [];
              const status = order.status || "Completed";

              return (
                <div
                  key={orderId}
                  className="bg-[var(--bg-surface)] rounded-2xl border border-[var(--border-color)] p-5 sm:p-6 shadow-xs hover:border-[var(--border-input)] transition-all"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[var(--border-color)]">
                    <div>
                      <div className="flex items-center gap-2">
                        <FiPackage className="w-4 h-4 text-[var(--text-primary)]" />
                        <span className="font-bold text-sm text-[var(--text-primary)]">Order #{orderId}</span>
                        <span className="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[var(--bg-primary)] border border-[var(--border-color)] text-[var(--text-secondary)] uppercase">
                          {status}
                        </span>
                      </div>
                      {orderDate && (
                        <p className="text-[11px] text-[var(--text-secondary)] mt-1 flex items-center gap-1">
                          <FiClock className="w-3 h-3" />
                          <span>{new Date(orderDate).toLocaleDateString()}</span>
                        </p>
                      )}
                    </div>

                    <div className="text-left sm:text-right">
                      <p className="text-[11px] text-[var(--text-secondary)]">Total Amount</p>
                      <p className="text-base font-black text-[var(--text-primary)]">{formatPrice(orderTotal)}</p>
                    </div>
                  </div>

                  <div className="mt-3 flex flex-wrap items-center gap-3">
                    <Link
                      href={storeSlug ? `/${storeSlug}/orders/details/${orderId}` : `/orders/details/${orderId}`}
                      className="text-xs font-bold text-[var(--text-primary)] underline"
                    >
                      View details
                    </Link>
                    <TrackButton order={order} />
                    {order.canReview === true && (
                      <Link
                        href={
                          storeSlug
                            ? `/${storeSlug}/orders/details/${orderId}#feedback`
                            : `/orders/details/${orderId}#feedback`
                        }
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--btn-primary)] hover:bg-[var(--btn-primary-hover)] text-[var(--btn-primary-text)] text-xs font-bold transition-colors"
                      >
                        <FiMessageSquare className="w-3.5 h-3.5" />
                        <span>Give Feedback</span>
                      </Link>
                    )}
                  </div>

                  {/* Items summary */}
                  {items.length > 0 && (
                    <div className="mt-4 space-y-2">
                      <p className="text-[11px] font-bold text-[var(--text-secondary)] uppercase tracking-wider">
                        Items ({items.length})
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                        {items.map((item, itemIdx) => (
                          <div
                            key={item.productId || itemIdx}
                            className="p-2.5 rounded-xl bg-[var(--bg-primary)] border border-[var(--border-color)] flex items-center justify-between"
                          >
                            <span className="font-medium text-[var(--text-primary)] line-clamp-1">
                              {item.name || item.itemDescription || `Item #${itemIdx + 1}`}
                              {formatAttributes(item.attributes) && ` (${formatAttributes(item.attributes)})`}
                            </span>
                            <span className="text-[var(--text-secondary)] shrink-0 ml-2">Qty: {item.quantity || 1}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
};

export default OrdersPage;
