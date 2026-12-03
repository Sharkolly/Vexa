import React, { useEffect, useMemo, useState } from "react";
import axios from "axios";
import {
  CheckCircle2,
  Package,
  MapPin,
  Search,
  ChevronDown,
  ChevronUp,
  ShoppingBag,
  Receipt,
} from "lucide-react";
import { Link } from "react-router-dom";

export interface OrderItemRecord {
  product?: string;
  vendor?: string;
  category?: string;
  subCategory?: string;
  name: string;
  price: number;
  quantity: number;
}

export interface DeliveryDetailsRecord {
  fullName: string;
  email: string;
  phone: number | string;
  address: string;
  city: string;
  state: string;
  country?: string;
}

export interface OrderRecord {
  _id: string;
  customer: string;
  deliveryDetails: DeliveryDetailsRecord;
  items: OrderItemRecord[];
  total: number;
  paymentReference?: string;
  paymentStatus: "pending" | "paid" | "failed" | "abandoned";
  orderStatus:
    | "pending"
    | "processing"
    | "abandoned"
    | "failed"
    | "shipped"
    | "delivered"
    | "cancelled";
  createdAt: string;
  updatedAt?: string;
}

const DUMMY_SUCCESSFUL_ORDERS: OrderRecord[] = [
  {
    _id: "ord_fexa_1001",
    customer: "usr_mofe_01",
    deliveryDetails: {
      fullName: "Mofeoluwa Adesanya",
      email: "mofeoluwa@example.com",
      phone: 8035439642,
      address: "14 Admiralty Way, Lekki Phase 1",
      city: "Lagos",
      state: "Lagos",
      country: "Nigeria",
    },
    items: [
      {
        product: "prod_anc_01",
        vendor: "vnd_tech_01",
        category: "Electronics",
        subCategory: "Audio",
        name: "Oraimo SpaceBuds Wireless Earbuds",
        price: 28500,
        quantity: 1,
      },
      {
        product: "prod_pwr_02",
        vendor: "vnd_tech_01",
        category: "Electronics",
        subCategory: "Power",
        name: "20,000mAh Fast Charge Power Bank",
        price: 24000,
        quantity: 1,
      },
    ],
    total: 52500,
    paymentReference: "PS_FEXA_98472101",
    paymentStatus: "paid",
    orderStatus: "delivered",
    createdAt: "2026-11-28T14:22:00.000Z",
  },
  {
    _id: "ord_fexa_1002",
    customer: "usr_mofe_01",
    deliveryDetails: {
      fullName: "Mofeoluwa Adesanya",
      email: "mofeoluwa@example.com",
      phone: 8035439642,
      address: "14 Admiralty Way, Lekki Phase 1",
      city: "Lagos",
      state: "Lagos",
      country: "Nigeria",
    },
    items: [
      {
        product: "prod_acc_09",
        vendor: "vnd_auto_02",
        category: "Auto & Tech",
        subCategory: "Car Accessories",
        name: "Magnetic Dashboard Car Mount & Charger",
        price: 18500,
        quantity: 2,
      },
    ],
    total: 37000,
    paymentReference: "PS_FEXA_98472154",
    paymentStatus: "paid",
    orderStatus: "shipped",
    createdAt: "2026-12-01T09:15:00.000Z",
  },
  {
    _id: "ord_fexa_1003",
    customer: "usr_mofe_01",
    deliveryDetails: {
      fullName: "Mofeoluwa Adesanya",
      email: "mofeoluwa@example.com",
      phone: 8035439642,
      address: "14 Admiralty Way, Lekki Phase 1",
      city: "Lagos",
      state: "Lagos",
      country: "Nigeria",
    },
    items: [
      {
        product: "prod_fsh_14",
        vendor: "vnd_style_03",
        category: "Fashion",
        subCategory: "Footwear",
        name: "Classic Suede Loafers (Size 43)",
        price: 45000,
        quantity: 1,
      },
      {
        product: "prod_fsh_22",
        vendor: "vnd_style_03",
        category: "Fashion",
        subCategory: "Accessories",
        name: "Woven Leather Belt",
        price: 12000,
        quantity: 1,
      },
    ],
    total: 57000,
    paymentReference: "PS_FEXA_98472289",
    paymentStatus: "paid",
    orderStatus: "processing",
    createdAt: "2026-12-02T17:45:00.000Z",
  },
  {
    _id: "ord_fexa_1004",
    customer: "usr_mofe_01",
    deliveryDetails: {
      fullName: "Mofeoluwa Adesanya",
      email: "mofeoluwa@example.com",
      phone: 8035439642,
      address: "14 Admiralty Way, Lekki Phase 1",
      city: "Lagos",
      state: "Lagos",
      country: "Nigeria",
    },
    items: [
      {
        product: "prod_dsk_07",
        vendor: "vnd_tech_01",
        category: "Workspace",
        subCategory: "Peripherals",
        name: "Mechanical Compact Wireless Keyboard",
        price: 64000,
        quantity: 1,
      },
    ],
    total: 64000,
    paymentReference: "PS_FEXA_98472410",
    paymentStatus: "paid",
    orderStatus: "processing",
    createdAt: "2026-12-03T07:50:00.000Z",
  },
];

export interface SuccessfulOrdersPageProps {
  /** Pass an array (including [] for empty state). When undefined, falls back to dummy orders unless `apiEndpoint` is provided. */
  orders?: OrderRecord[] | null;
  apiEndpoint?: string;
  onContinueShopping?: () => void;
  continueShoppingHref?: string;
}

function formatNaira(amount: number): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  return `₦${safe.toLocaleString("en-NG", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function formatOrderStatusLabel(status: OrderRecord["orderStatus"]): string {
  switch (status) {
    case "delivered":
      return "Delivered";
    case "shipped":
      return "Shipped";
    case "processing":
      return "Processing";
    case "cancelled":
      return "Cancelled";
    default:
      return "Processing";
  }
}

function getOrderStatusBadgeClasses(status: OrderRecord["orderStatus"]): string {
  switch (status) {
    case "delivered":
      return "bg-emerald-100 text-emerald-800 border-emerald-200";
    case "shipped":
      return "bg-teal-100 text-teal-800 border-teal-200";
    case "cancelled":
      return "bg-red-100 text-red-700 border-red-200";
    default:
      return "bg-emerald-50 text-emerald-700 border-emerald-200";
  }
}

export const SuccessfulOrdersPage: React.FC<SuccessfulOrdersPageProps> = ({
  orders: propOrders,
  apiEndpoint,
//   onContinueShopping,
//   continueShoppingHref = "/",
}) => {
  const hasExplicitOrdersProp = propOrders !== undefined;

  const [fetchResult, setFetchResult] = useState<{
    endpoint: string | null;
    orders: OrderRecord[];
    error: string | null;
  }>({ endpoint: null, orders: [], error: null });
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [expandedOrderIds, setExpandedOrderIds] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (hasExplicitOrdersProp || !apiEndpoint) return;

    let active = true;

    axios
      .get<OrderRecord[] | { orders: OrderRecord[] }>(apiEndpoint, {
        withCredentials: true,
      })
      .then((res) => {
        if (!active) return;
        const list = Array.isArray(res.data)
          ? res.data
          : Array.isArray(res.data?.orders)
            ? res.data.orders
            : [];
        setFetchResult({ endpoint: apiEndpoint, orders: list, error: null });
      })
      .catch((err) => {
        if (!active) return;
        setFetchResult({
          endpoint: apiEndpoint,
          orders: [],
          error:
            err?.response?.data?.message ||
            "Could not load your orders right now. Please try again.",
        });
      });

    return () => {
      active = false;
    };
  }, [propOrders, hasExplicitOrdersProp, apiEndpoint]);

  const loading =
    !hasExplicitOrdersProp && Boolean(apiEndpoint) && fetchResult.endpoint !== apiEndpoint;
  const error =
    !hasExplicitOrdersProp && fetchResult.endpoint === apiEndpoint
      ? fetchResult.error
      : null;
  const orders = hasExplicitOrdersProp
    ? Array.isArray(propOrders)
      ? propOrders
      : []
    : apiEndpoint
      ? fetchResult.endpoint === apiEndpoint
        ? fetchResult.orders
        : []
      : DUMMY_SUCCESSFUL_ORDERS;
  const safeOrders = Array.isArray(orders) ? orders : [];

  const successfulOrders = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    return safeOrders
      .filter((order) => order && order.paymentStatus === "paid")
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      )
      .filter((order) => {
        if (!q) return true;
        const items = Array.isArray(order.items) ? order.items : [];
        const refMatch = (order.paymentReference ?? order._id ?? "")
          .toLowerCase()
          .includes(q);
        const itemMatch = items.some((item) =>
          (item?.name ?? "").toLowerCase().includes(q),
        );
        const cityMatch = (order.deliveryDetails?.city ?? "")
          .toLowerCase()
          .includes(q);
        return refMatch || itemMatch || cityMatch;
      });
  }, [safeOrders, searchQuery]);

  const totalSpent = useMemo(
    () =>
      successfulOrders.reduce(
        (sum, order) => sum + (Number(order.total) || 0),
        0,
      ),
    [successfulOrders],
  );

  const toggleExpanded = (id: string) => {
    setExpandedOrderIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-8 mt-20 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl space-y-6">
        {/* Header & Summary */}
        <div className="overflow-hidden rounded-2xl border border-emerald-100 bg-white shadow-sm">
          <div className="bg-gradient-to-r from-emerald-600 to-emerald-700 px-6 py-6 text-white sm:px-8">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-xs font-bold tracking-widest text-emerald-100 uppercase">
                  FEXA Marketplace
                </p>
                <h1 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">
                  My Successful Orders
                </h1>
                <p className="mt-1 text-sm text-emerald-50">
                  All orders with confirmed payment and their live fulfillment status.
                </p>
              </div>

              {/* {onContinueShopping ? (
                <button
                  type="button"
                  onClick={onContinueShopping}
                  className="inline-flex items-center justify-center gap-2 self-start rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-emerald-700 shadow-xs transition hover:bg-emerald-50 cursor-pointer"
                >
                  <ShoppingBag className="h-4 w-4" />
                  Continue Shopping
                </button>
              ) : ( */}
                <Link
                  to='/shop'
                  className="inline-flex items-center justify-center gap-2 self-start rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-emerald-700 shadow-xs transition hover:bg-emerald-50"
                >
                  <ShoppingBag className="h-4 w-4" />
                  Continue Shopping
                </Link>
              {/* )} */}
            </div>
          </div>

          {/* Stats & Search Bar */}
          <div className="flex flex-col gap-4 border-t border-emerald-100 bg-emerald-50/60 px-6 py-4 sm:px-8 md:flex-row md:items-center md:justify-between">
            <div className="flex flex-wrap items-center gap-6">
              <div>
                <p className="text-[11px] font-bold tracking-wider text-emerald-700 uppercase">
                  Paid Orders
                </p>
                <p className="text-lg font-bold text-slate-900">
                  {successfulOrders.length}
                </p>
              </div>
              <div className="h-8 w-px bg-emerald-200" />
              <div>
                <p className="text-[11px] font-bold tracking-wider text-emerald-700 uppercase">
                  Total Paid
                </p>
                <p className="text-lg font-bold text-emerald-700">
                  {formatNaira(totalSpent)}
                </p>
              </div>
            </div>

            <div className="relative w-full md:w-72">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                disabled={successfulOrders.length === 0 && !searchQuery}
                placeholder="Search reference, item, or city..."
                className="w-full rounded-xl border border-slate-200 bg-white py-2 pr-3 pl-9 text-sm text-slate-900 placeholder-slate-400 focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/20 focus:outline-none disabled:cursor-not-allowed disabled:bg-slate-100"
              />
            </div>
          </div>
        </div>

        {/* Loading State */}
        {loading && (
          <div className="space-y-4">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="h-36 animate-pulse rounded-2xl border border-slate-200 bg-white p-6"
              />
            ))}
          </div>
        )}

        {/* Error State */}
        {!loading && error && (
          <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center">
            <p className="text-sm font-semibold text-red-700">{error}</p>
          </div>
        )}

        {/* Empty State (handles empty array or no search matches) */}
        {!loading && !error && successfulOrders.length === 0 && (
          <div className="rounded-2xl border border-dashed border-emerald-200 bg-white px-6 py-14 text-center shadow-sm">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
              <Package className="h-7 w-7" />
            </div>
            <h2 className="mt-4 text-lg font-bold text-slate-900">
              {searchQuery ? "No matching paid orders" : "No successful orders yet"}
            </h2>
            <p className="mx-auto mt-1.5 max-w-md text-sm text-slate-500">
              {searchQuery
                ? `No paid orders matched "${searchQuery}". Try another reference, item name, or city.`
                : "You don't have any paid orders yet. Once a payment is confirmed, your order history will show up right here."}
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              {searchQuery ? (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  className="rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 cursor-pointer"
                >
                  Clear Search
                </button>
              )
            //    : onContinueShopping ? (
            //     <button
            //       type="button"
            //       onClick={onContinueShopping}
            //       className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-700 cursor-pointer"
            //     >
            //       <ShoppingBag className="h-4 w-4" />
            //       Start Shopping
            //     </button>
            //   )
               : (
                <Link
                  to='/shop'
                  className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-700"
                >
                  <ShoppingBag className="h-4 w-4" />
                  Start Shopping
                </Link>
              )}
            </div>
          </div>
        )}

        {/* Orders List */}
        {!loading && !error && successfulOrders.length > 0 && (
          <div className="space-y-4">
            {successfulOrders.map((order) => {
              const items = Array.isArray(order.items) ? order.items : [];
              const isExpanded = Boolean(expandedOrderIds[order._id]);
              const orderRef = order.paymentReference || order._id;
              const dateObj = new Date(order.createdAt);
              const formattedDate = Number.isNaN(dateObj.getTime())
                ? ""
                : dateObj.toLocaleDateString("en-NG", {
                    year: "numeric",
                    month: "short",
                    day: "numeric",
                  });
              const formattedTime = Number.isNaN(dateObj.getTime())
                ? ""
                : dateObj.toLocaleTimeString("en-NG", {
                    hour: "2-digit",
                    minute: "2-digit",
                  });

              return (
                <div
                  key={order._id}
                  className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs transition hover:border-emerald-200"
                >
                  {/* Order Top Summary Row */}
                  <div className="flex flex-col gap-4 border-b border-slate-100 px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-sm font-bold text-slate-900">
                          #{orderRef}
                        </span>
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-800">
                          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                          Paid
                        </span>
                        <span
                          className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${getOrderStatusBadgeClasses(
                            order.orderStatus,
                          )}`}
                        >
                          {formatOrderStatusLabel(order.orderStatus)}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500">
                        {formattedDate}
                        {formattedTime ? ` • ${formattedTime}` : ""} •{" "}
                        {items.length}{" "}
                        {items.length === 1 ? "item" : "items"}
                      </p>
                    </div>

                    <div className="flex items-center justify-between gap-4 sm:justify-end">
                      <div className="text-left sm:text-right">
                        <p className="text-[11px] font-medium text-slate-400 uppercase">
                          Total Paid
                        </p>
                        <p className="text-base font-bold text-emerald-700">
                          {formatNaira(order.total)}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => toggleExpanded(order._id)}
                        className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 transition hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-700 cursor-pointer"
                      >
                        {isExpanded ? "Hide Details" : "View Details"}
                        {isExpanded ? (
                          <ChevronUp className="h-4 w-4" />
                        ) : (
                          <ChevronDown className="h-4 w-4" />
                        )}
                      </button>
                    </div>
                  </div>

                  {/* Preview of Items */}
                  <div className="px-6 py-3.5">
                    {items.length === 0 ? (
                      <p className="text-xs text-slate-400">No items recorded on this order.</p>
                    ) : (
                      <div className="flex flex-wrap gap-2">
                        {items.map((item, idx) => (
                          <span
                            key={item.product ?? `${item.name}-${idx}`}
                            className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-800"
                          >
                            <span className="font-semibold text-emerald-700">
                              {item.quantity ?? 1}×
                            </span>
                            <span>{item.name}</span>
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Expandable Line-Item & Delivery Breakdown */}
                  {isExpanded && (
                    <div className="grid grid-cols-1 gap-6 border-t border-slate-100 bg-slate-50/70 px-6 py-5 lg:grid-cols-12">
                      <div className="space-y-2.5 lg:col-span-7">
                        <h3 className="flex items-center gap-1.5 text-xs font-bold tracking-wider text-slate-700 uppercase">
                          <Receipt className="h-4 w-4 text-emerald-600" />
                          Itemized Breakdown
                        </h3>
                        <div className="divide-y divide-slate-200/80 rounded-xl border border-slate-200 bg-white">
                          {items.map((item, idx) => {
                            const qty = Number(item.quantity) || 1;
                            const unitPrice = Number(item.price) || 0;
                            return (
                              <div
                                key={item.product ?? `${item.name}-row-${idx}`}
                                className="flex items-center justify-between gap-3 px-4 py-3 text-sm"
                              >
                                <div className="min-w-0">
                                  <p className="truncate font-semibold text-slate-900">
                                    {item.name}
                                  </p>
                                  <p className="text-xs text-slate-500">
                                    {qty} × {formatNaira(unitPrice)}
                                    {item.category ? ` • ${item.category}` : ""}
                                  </p>
                                </div>
                                <p className="shrink-0 font-bold text-slate-900">
                                  {formatNaira(qty * unitPrice)}
                                </p>
                              </div>
                            );
                          })}
                        </div>
                      </div>

                      <div className="space-y-2.5 lg:col-span-5">
                        <h3 className="flex items-center gap-1.5 text-xs font-bold tracking-wider text-slate-700 uppercase">
                          <MapPin className="h-4 w-4 text-emerald-600" />
                          Delivery Information
                        </h3>
                        <div className="space-y-1.5 rounded-xl border border-slate-200 bg-white p-4 text-sm text-slate-700">
                          <p className="font-semibold text-slate-900">
                            {order.deliveryDetails?.fullName || "Customer"}
                          </p>
                          <p className="leading-relaxed">
                            {order.deliveryDetails?.address || "No address provided"}
                            <br />
                            {order.deliveryDetails?.city}
                            {order.deliveryDetails?.city &&
                            order.deliveryDetails?.state
                              ? ", "
                              : ""}
                            {order.deliveryDetails?.state}
                            {order.deliveryDetails?.country
                              ? `, ${order.deliveryDetails.country}`
                              : ""}
                          </p>
                          <p className="pt-1 text-xs text-slate-500">
                            {order.deliveryDetails?.email}
                            {order.deliveryDetails?.email && order.deliveryDetails?.phone
                              ? " • "
                              : ""}
                            {order.deliveryDetails?.phone}
                          </p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default SuccessfulOrdersPage;