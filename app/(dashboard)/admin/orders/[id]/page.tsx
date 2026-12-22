"use client";
import { formatPrice } from "@/lib/money";

import { DashboardSidebar } from "@/components";
import apiClient from "@/lib/api";
import { apiError } from "@/lib/apiError";
import { formatAttributes } from "@/lib/variants";
import TrackingCard from "@/components/TrackingCard";
import ChargeLines from "@/components/ChargeLines";
import { EMPTY_TRACKING, readTracking, safeTrackingUrl, type Tracking } from "@/lib/tracking";
import { isValidEmailAddressFormat, isValidNameOrLastname } from "@/lib/utils";
import Image from "next/image";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import React, { useEffect, useState } from "react";
import toast from "react-hot-toast";
import {
  FiArrowLeft,
  FiShoppingBag,
  FiInfo,
  FiSave,
  
  FiTruck,
  FiMapPin,
  FiPackage,
  FiCheckCircle,
} from "react-icons/fi";

interface OrderProduct {
  id: string;
  customerOrderId: string;
  productId: string;
  quantity: number;
  product: {
    id: string;
    slug: string;
    title: string;
    mainImage: string;
    price: number;
    rating?: number;
    description?: string;
    manufacturer?: string;
    inStock?: number;
    categoryId?: string;
  };
}

interface OrderData {
  id: string;
  adress: string;
  apartment: string;
  company: string;
  dateTime: string;
  email: string;
  lastname: string;
  name: string;
  phone: string;
  postalCode: string;
  city: string;
  country: string;
  orderNotice: string;
  status: string;
  paymentMethod?: string;
  total: number;
}

const AdminSingleOrder = () => {
  const [orderProducts, setOrderProducts] = useState<OrderProduct[]>([]);
  const [tracking, setTracking] = useState<Tracking>(EMPTY_TRACKING);
  const [charges, setCharges] = useState<any>(null);
  const [order, setOrder] = useState<OrderData>({
    id: "",
    adress: "",
    apartment: "",
    company: "",
    dateTime: "",
    email: "",
    lastname: "",
    name: "",
    phone: "",
    postalCode: "",
    city: "",
    country: "",
    orderNotice: "",
    status: "processing",
    total: 0,
  });

  const [isLoading, setIsLoading] = useState(true);
  const [isUpdating, setIsUpdating] = useState(false);
  const params = useParams<{ id: string }>();
  const router = useRouter();

  useEffect(() => {
    const fetchOrderData = async () => {
      setIsLoading(true);
      try {
        const response = await apiClient.get(`/orders/${params?.id}`);
        if (response.ok) {
          const resJson = await response.json();
          const raw: any = resJson?.order || resJson?.data?.order || resJson?.data || resJson;
          if (raw && typeof raw === "object") {
            const rawId = String(raw.id || raw.orderId || params?.id || "");
            const fullName = String(raw.shipToName || raw.name || raw.customerName || raw.partyName || "").trim();
            const [firstName = "", ...restName] = fullName.split(" ");
            const lastName = raw.lastname || raw.lastName || restName.join(" ") || "";

            setTracking(readTracking(raw));
            setOrder({
              id: rawId,
              name: raw.firstName || firstName || "Customer",
              lastname: lastName,
              email: raw.email || raw.customerEmail || "",
              phone: raw.phone || raw.contactNumber || "",
              company: raw.company || raw.organizationName || "",
              adress: raw.adress || raw.shipAddress1 || raw.address1 || raw.shippingAddress?.address1 || "",
              apartment: raw.apartment || raw.shipAddress2 || raw.address2 || raw.shippingAddress?.address2 || "",
              city: raw.shipCity || raw.city || raw.shippingAddress?.city || "",
              country: raw.shipCountry || raw.country || raw.countryGeoId || raw.shippingAddress?.country || "",
              postalCode: raw.shipPostalCode || raw.postalCode || raw.postalAddress?.postalCode || raw.shippingAddress?.postalCode || "",
              orderNotice: raw.orderNotice || raw.specialInstructions || raw.notes || "",
              status: raw.status || raw.statusId || raw.currentStatusId || "processing",
              paymentMethod: raw.paymentMethod || "",
              total: Number(raw.total ?? raw.grandTotal ?? raw.orderTotal ?? 0),
              dateTime: raw.dateTime || raw.orderDate || raw.entryDate || new Date().toISOString(),
            });

            setCharges(raw);

            // Extract items if directly included in order details response
            const items = raw.products || raw.orderItems || raw.items || [];
            if (Array.isArray(items) && items.length > 0) {
              setOrderProducts(
                items.map((it: any, idx: number) => ({
                  id: String(it.id || it.orderItemSeqId || idx),
                  customerOrderId: rawId,
                  productId: String(it.productId || it.item_id || it.product?.id || ""),
                  quantity: Number(it.quantity || 1),
                  product: {
                    id: String(it.productId || it.item_id || it.product?.id || ""),
                    slug: it.product?.slug || it.slug || String(it.productId || idx),
                    variant: formatAttributes(it.attributes),
                    title:
                      it.name ||
                      it.itemDescription ||
                      it.product?.title ||
                      it.title ||
                      it.productName ||
                      `Item #${it.productId || idx}`,
                    mainImage: it.product?.mainImage || it.mainImage || "",
                    price: Number(it.unitPrice ?? it.price ?? it.product?.price ?? 0),
                  },
                }))
              );
              return;
            }
          }
        } else {
          const errData = await response.json().catch(() => null);
          const msg =
            errData?.errorDescription ||
            errData?.errorMessage ||
            errData?.message ||
            errData?.error ||
            `Order #${params?.id} could not be loaded`;
          toast.error(msg);
        }
      } catch (e: any) {
        console.error("Error fetching order:", e);
        toast.error("Could not fetch order details from server");
      } finally {
        setIsLoading(false);
      }
    };

    const fetchOrderProducts = async () => {
      try {
        const response = await apiClient.get(`/order-product/${params?.id}`);
        if (response.ok) {
          const data = await response.json().catch(() => null);
          const list = data?.data || data;
          if (Array.isArray(list) && list.length > 0) {
            setOrderProducts(list);
          }
        }
      } catch (e) {
        // Fallback already handled
      }
    };

    if (params?.id) {
      fetchOrderData();
      fetchOrderProducts();
    }
  }, [params?.id]);

  // Courier details are saved on their own, and only when a link is given
  const saveTracking = async () => {
    const trackingUrl = safeTrackingUrl(tracking.trackingUrl);
    if (!trackingUrl) {
      toast.error("Enter the full tracking link, starting with https://");
      return;
    }
    setIsUpdating(true);
    try {
      const orderId = order?.id || params?.id;
      const response = await apiClient.put(`/orders/${orderId}`, { status: current, ...tracking, trackingUrl });
      if (!response.ok) {
        toast.error(await apiError(response, "Could not save the tracking link"));
        return;
      }
      // Read it back: the customer only gets the button if the server kept the link
      const check = await apiClient.get(`/orders/${orderId}`);
      const data = await check.json().catch(() => null);
      const kept = readTracking(data?.data?.order || data?.data || data).trackingUrl;
      if (kept) toast.success("Tracking link saved. The customer can now track the order.");
      else toast.error("The server does not save tracking links yet, so the customer will not see it.", { duration: 8000 });
    } finally {
      setIsUpdating(false);
    }
  };

  const updateOrder = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();

    if (!order?.name.trim() || !order?.lastname.trim()) {
      toast.error("Please enter first and last name");
      return;
    }

    if (!order?.email.trim() || !isValidEmailAddressFormat(order.email.trim())) {
      toast.error("Please enter a valid email address");
      return;
    }

    setIsUpdating(true);

    try {
      const response = await apiClient.put(`/orders/${order?.id || params?.id}`, order);

      if (response.ok || response.status === 200) {
        toast.success("Order updated successfully! 🎉");
      } else {
        toast.error(await apiError(response, "Failed to update order"));
      }
    } catch (error) {
      console.error("Error updating order:", error);
      toast.error("There was an error while updating order");
    } finally {
      setIsUpdating(false);
    }
  };

  // Accept, ship, deliver or cancel: only the status is sent
  const changeStatus = async (status: string, label: string) => {
    if (status === "cancelled" && !confirm("Cancel this order? Its stock goes back to the product.")) return;
    setIsUpdating(true);
    try {
      const response = await apiClient.put(`/orders/${order?.id || params?.id}`, { status });
      if (response.ok) {
        setOrder((prev: any) => ({ ...prev, status }));
        toast.success(label);
      } else {
        toast.error(await apiError(response, "Failed to update order"));
      }
    } finally {
      setIsUpdating(false);
    }
  };

  const current = String(order?.status || "").toLowerCase();
  const nextStep = ["created", "pending"].includes(current)
    ? { status: "processing", button: "Accept Order", done: "Order accepted" }
    : current === "processing"
    ? { status: "shipped", button: "Mark Shipped", done: "Order marked as shipped" }
    : current === "shipped"
    ? { status: "delivered", button: "Mark Delivered", done: "Order marked as delivered" }
    : null;

  if (isLoading) {
    return (
      <div className="bg-[#F6F8FC] flex justify-start max-w-screen-2xl mx-auto min-h-screen font-sans">
        <DashboardSidebar />
        <div className="flex-1 min-w-0 p-10 flex items-center justify-center">
          <div className="flex flex-col items-center gap-3">
            <span className="w-8 h-8 border-3 border-[#111B3C] border-t-transparent rounded-full animate-spin" />
            <p className="text-xs font-semibold text-[#737B8C]">Loading order details...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#F6F8FC] flex justify-start max-w-screen-2xl mx-auto min-h-screen font-sans">
      <DashboardSidebar />
      <div className="flex-1 min-w-0 p-6 lg:p-10 overflow-y-auto">
        {/* Header Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8 pb-6 border-b border-[#E5E8EF]">
          <div>
            <div className="flex items-center gap-2 mb-1.5 text-xs text-[#737B8C]">
              <Link
                href="/admin/orders"
                className="hover:text-[#111B3C] flex items-center gap-1 transition-colors"
              >
                <FiArrowLeft className="text-xs" />
                <span>Orders</span>
              </Link>
              <span>/</span>
              <span className="font-semibold text-[#111B3C]">Order Details</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-6 h-6 rounded-lg bg-[#111B3C] text-white flex items-center justify-center text-xs">
                <FiShoppingBag />
              </span>
              <h1 className="text-2xl lg:text-3xl font-extrabold text-[#111B3C] tracking-tight">
                Order #{order?.id || params?.id}
              </h1>
            </div>
            <p className="text-xs sm:text-sm text-[#737B8C] mt-1">
              Placed on: {order?.dateTime ? new Date(order.dateTime).toLocaleString() : "Recent"}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              href={`/invoice/${order?.id || params?.id}?as=seller`}
              className="px-4 py-2.5 h-10 text-xs font-bold rounded-xl border border-[#E5E8EF] bg-white text-[#111B3C] flex items-center"
            >
              Invoice
            </Link>
            {nextStep && (
              <button
                type="button"
                disabled={isUpdating}
                onClick={() => changeStatus(nextStep.status, nextStep.done)}
                className="px-5 py-2.5 h-10 text-xs font-bold rounded-xl bg-[#111B3C] text-white disabled:opacity-50 cursor-pointer"
              >
                {nextStep.button}
              </button>
            )}
            {!["shipped", "delivered", "cancelled"].includes(current) && (
              <button
                type="button"
                disabled={isUpdating}
                onClick={() => changeStatus("cancelled", "Order cancelled")}
                className="px-4 py-2.5 h-10 text-xs font-bold rounded-xl border border-red-200 bg-white text-red-600 disabled:opacity-50 cursor-pointer"
              >
                Cancel Order
              </button>
            )}
            <button
              onClick={() => updateOrder()}
              disabled={isUpdating}
              type="button"
              className="px-5 py-2.5 h-10 text-xs font-bold rounded-xl bg-[#FF6B35] text-white hover:bg-[#E85A26] transition-all shadow-xs flex items-center gap-2 disabled:opacity-50 cursor-pointer"
            >
              {isUpdating ? (
                <>
                  <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>Saving...</span>
                </>
              ) : (
                <>
                  <FiSave className="text-sm" />
                  <span>Save Order</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Main 2-Column Responsive Layout */}
        <form onSubmit={updateOrder} className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* LEFT 2 COLUMNS: Customer & Shipping Details */}
          <div className="lg:col-span-2 space-y-6">
            {/* Section 1: Customer Contact */}
            <div className="bg-white rounded-2xl border border-[#E5E8EF] p-6 shadow-2xs">
              <div className="flex items-center gap-2 pb-3 mb-5 border-b border-[#F5F5F5]">
                <span className="p-1.5 rounded-lg bg-[#F5F5F5] text-[#111B3C]">
                  <FiInfo className="text-sm" />
                </span>
                <h2 className="text-sm font-bold text-[#111B3C]">Customer Contact</h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-[#111B3C] mb-1.5">
                    First Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={order?.name || ""}
                    onChange={(e) => setOrder({ ...order, name: e.target.value })}
                    className="w-full px-3.5 py-2.5 h-10 text-sm rounded-xl border border-[#E5E8EF] bg-[#F6F8FC] text-[#111B3C] focus:outline-none focus:border-[#FF6B35] focus:bg-white transition-all shadow-2xs"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#111B3C] mb-1.5">
                    Last Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={order?.lastname || ""}
                    onChange={(e) => setOrder({ ...order, lastname: e.target.value })}
                    className="w-full px-3.5 py-2.5 h-10 text-sm rounded-xl border border-[#E5E8EF] bg-[#F6F8FC] text-[#111B3C] focus:outline-none focus:border-[#FF6B35] focus:bg-white transition-all shadow-2xs"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#111B3C] mb-1.5">
                    Email Address <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="email"
                    required
                    value={order?.email || ""}
                    onChange={(e) => setOrder({ ...order, email: e.target.value })}
                    className="w-full px-3.5 py-2.5 h-10 text-sm rounded-xl border border-[#E5E8EF] bg-[#F6F8FC] text-[#111B3C] focus:outline-none focus:border-[#FF6B35] focus:bg-white transition-all shadow-2xs"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#111B3C] mb-1.5">
                    Phone Number
                  </label>
                  <input
                    type="text"
                    value={order?.phone || ""}
                    onChange={(e) => setOrder({ ...order, phone: e.target.value })}
                    className="w-full px-3.5 py-2.5 h-10 text-sm rounded-xl border border-[#E5E8EF] bg-[#F6F8FC] text-[#111B3C] focus:outline-none focus:border-[#FF6B35] focus:bg-white transition-all shadow-2xs"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-xs font-bold text-[#111B3C] mb-1.5">
                    Company / Organization (Optional)
                  </label>
                  <input
                    type="text"
                    value={order?.company || ""}
                    onChange={(e) => setOrder({ ...order, company: e.target.value })}
                    className="w-full px-3.5 py-2.5 h-10 text-sm rounded-xl border border-[#E5E8EF] bg-[#F6F8FC] text-[#111B3C] focus:outline-none focus:border-[#FF6B35] focus:bg-white transition-all shadow-2xs"
                  />
                </div>
              </div>
            </div>

            {/* Section 2: Shipping Destination */}
            <div className="bg-white rounded-2xl border border-[#E5E8EF] p-6 shadow-2xs">
              <div className="flex items-center gap-2 pb-3 mb-5 border-b border-[#F5F5F5]">
                <span className="p-1.5 rounded-lg bg-[#F5F5F5] text-[#111B3C]">
                  <FiMapPin className="text-sm" />
                </span>
                <h2 className="text-sm font-bold text-[#111B3C]">Shipping & Delivery Address</h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="md:col-span-2">
                  <label className="block text-xs font-bold text-[#111B3C] mb-1.5">
                    Street Address
                  </label>
                  <input
                    type="text"
                    value={order?.adress || ""}
                    onChange={(e) => setOrder({ ...order, adress: e.target.value })}
                    className="w-full px-3.5 py-2.5 h-10 text-sm rounded-xl border border-[#E5E8EF] bg-[#F6F8FC] text-[#111B3C] focus:outline-none focus:border-[#FF6B35] focus:bg-white transition-all shadow-2xs"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#111B3C] mb-1.5">
                    Apartment, Suite, Unit
                  </label>
                  <input
                    type="text"
                    value={order?.apartment || ""}
                    onChange={(e) => setOrder({ ...order, apartment: e.target.value })}
                    className="w-full px-3.5 py-2.5 h-10 text-sm rounded-xl border border-[#E5E8EF] bg-[#F6F8FC] text-[#111B3C] focus:outline-none focus:border-[#FF6B35] focus:bg-white transition-all shadow-2xs"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#111B3C] mb-1.5">
                    City
                  </label>
                  <input
                    type="text"
                    value={order?.city || ""}
                    onChange={(e) => setOrder({ ...order, city: e.target.value })}
                    className="w-full px-3.5 py-2.5 h-10 text-sm rounded-xl border border-[#E5E8EF] bg-[#F6F8FC] text-[#111B3C] focus:outline-none focus:border-[#FF6B35] focus:bg-white transition-all shadow-2xs"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#111B3C] mb-1.5">
                    Country / Region
                  </label>
                  <input
                    type="text"
                    value={order?.country || ""}
                    onChange={(e) => setOrder({ ...order, country: e.target.value })}
                    className="w-full px-3.5 py-2.5 h-10 text-sm rounded-xl border border-[#E5E8EF] bg-[#F6F8FC] text-[#111B3C] focus:outline-none focus:border-[#FF6B35] focus:bg-white transition-all shadow-2xs"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#111B3C] mb-1.5">
                    Postal Code
                  </label>
                  <input
                    type="text"
                    value={order?.postalCode || ""}
                    onChange={(e) => setOrder({ ...order, postalCode: e.target.value })}
                    className="w-full px-3.5 py-2.5 h-10 text-sm rounded-xl border border-[#E5E8EF] bg-[#F6F8FC] text-[#111B3C] focus:outline-none focus:border-[#FF6B35] focus:bg-white transition-all shadow-2xs"
                  />
                </div>
              </div>
            </div>

            {/* Section 3: Order Instructions & Notes */}
            <div className="bg-white rounded-2xl border border-[#E5E8EF] p-6 shadow-2xs">
              <label className="block text-xs font-bold text-[#111B3C] mb-1.5">
                Customer Delivery Instructions / Order Notice
              </label>
              <textarea
                rows={3}
                value={order?.orderNotice || ""}
                onChange={(e) => setOrder({ ...order, orderNotice: e.target.value })}
                placeholder="No special instructions provided..."
                className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-[#E5E8EF] bg-[#F6F8FC] text-[#111B3C] focus:outline-none focus:border-[#FF6B35] focus:bg-white transition-all shadow-2xs resize-none"
              />
            </div>
          </div>

          {/* RIGHT 1 COLUMN: Order Status & Financial Summary */}
          <div className="lg:col-span-1 space-y-6">
            {/* Status Card */}
            <div className="bg-white rounded-2xl border border-[#E5E8EF] p-6 shadow-2xs">
              <div className="flex items-center gap-2 pb-3 mb-4 border-b border-[#F5F5F5]">
                <span className="p-1.5 rounded-lg bg-[#F5F5F5] text-[#111B3C]">
                  <FiTruck className="text-sm" />
                </span>
                <h3 className="text-sm font-bold text-[#111B3C]">Fulfillment Status</h3>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#111B3C] mb-1.5">
                  Current Status
                </label>
                <select
                  value={order?.status || "processing"}
                  onChange={(e) => setOrder({ ...order, status: e.target.value })}
                  className="w-full px-3.5 py-2.5 h-10 text-sm rounded-xl border border-[#E5E8EF] bg-[#F6F8FC] text-[#111B3C] focus:outline-none focus:border-[#FF6B35] focus:bg-white transition-all shadow-2xs capitalize"
                >
                  {/* Show the status the backend actually holds, e.g. "created" */}
                  {order?.status && !["pending", "processing", "shipped", "delivered", "cancelled"].includes(order.status) && (
                    <option value={order.status}>{order.status}</option>
                  )}
                  <option value="pending">Pending Review</option>
                  <option value="processing">Processing</option>
                  <option value="shipped">Shipped & In Transit</option>
                  <option value="delivered">Delivered</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </div>

              <div className="mt-4 pt-4 border-t border-[#F5F5F5] space-y-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-[#737B8C]">Payment Method</span>
                  <span className="font-semibold text-[#111B3C]">{order?.paymentMethod || "Not recorded"}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#737B8C]">Total Amount</span>
                  <span className="font-bold text-[#111B3C] text-sm font-display">
                    {formatPrice(order?.total)}
                  </span>
                </div>
                <ChargeLines source={charges} always />
              </div>
            </div>

            {["shipped", "delivered"].includes(current) && (
              <TrackingCard value={tracking} onChange={setTracking} onSave={saveTracking} saving={isUpdating} />
            )}

            {/* Order Items List */}
            <div className="bg-white rounded-2xl border border-[#E5E8EF] p-6 shadow-2xs space-y-3">
              <div className="flex items-center justify-between pb-3 border-b border-[#F5F5F5]">
                <div className="flex items-center gap-2">
                  <span className="p-1.5 rounded-lg bg-[#F5F5F5] text-[#111B3C]">
                    <FiPackage className="text-sm" />
                  </span>
                  <h3 className="text-sm font-bold text-[#111B3C]">Order Items</h3>
                </div>
                <span className="text-xs font-bold text-[#737B8C] bg-[#F6F8FC] border border-[#E5E8EF] px-2 py-0.5 rounded-md">
                  {orderProducts.length}
                </span>
              </div>

              {orderProducts.length > 0 ? (
                <div className="space-y-3 max-h-[380px] overflow-y-auto pr-1">
                  {orderProducts.map((op) => (
                    <div
                      key={op.id}
                      className="p-3 rounded-xl border border-[#E5E8EF] bg-[#F6F8FC] flex items-center gap-3"
                    >
                      <div className="w-12 h-12 rounded-lg bg-white border border-[#E5E8EF] p-1 flex items-center justify-center flex-shrink-0">
                        {op.product?.mainImage ? (
                          <Image
                            src={
                              op.product.mainImage.startsWith("/") || op.product.mainImage.startsWith("http")
                                ? op.product.mainImage
                                : `/${op.product.mainImage}`
                            }
                            alt={op.product.title}
                            width={40}
                            height={40}
                            className="object-contain max-h-full"
                          />
                        ) : (
                          <span className="text-lg">🛍️</span>
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-bold text-[#111B3C] truncate">
                          {op.product?.title || "Product Item"}
                        </p>
                        {(op.product as any)?.variant && (
                          <p className="text-[11px] font-semibold text-[#111B3C]">{(op.product as any).variant}</p>
                        )}
                        <p className="text-[11px] text-[#737B8C]">
                          Qty: {op.quantity} • {formatPrice(op.product?.price)}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-6">
                  <p className="text-xs text-[#737B8C]">Order item details captured at checkout</p>
                </div>
              )}
            </div>

            {/* Bottom Primary Submit button */}
            <div className="pt-2">
              <button
                type="submit"
                disabled={isUpdating}
                className="w-full py-3.5 text-xs font-bold rounded-xl bg-[#FF6B35] text-white hover:bg-[#E85A26] transition-all shadow-md flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
              >
                {isUpdating ? (
                  <>
                    <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>Saving Changes...</span>
                  </>
                ) : (
                  <>
                    <FiSave className="text-base" />
                    <span>Save Order Changes</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AdminSingleOrder;
