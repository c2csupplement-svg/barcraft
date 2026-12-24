
"use client";

import { useEffect, useState } from "react";
import OrderTable from "@/app/components/ui/order/OrderTable";
import OrderEditForm from "@/app/components/ui/order/OrderEditForm";
import TableSkeleton from "@/app/components/ui/TableSkeleton";
import OrderDetailModal from "../OrderDetailModal/page";
import {
  RefreshCw,
  X,
  Search,
  ChevronLeft,
  ChevronRight,
  ShoppingBag,
  CheckCircle2,
  Clock3,
  PackageCheck,
  Filter,
  Truck,
  CreditCard,
  RotateCcw,
} from "lucide-react";
import axios from "axios";
import { toast } from "sonner";

export default function OrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  const [formOpen, setFormOpen] = useState(false);
  const [editingOrder, setEditingOrder] = useState(null);

  const [paymentFilter, setPaymentFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");

  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");

  const [page, setPage] = useState(1);
  const [limit] = useState(20);
  const [totalPages, setTotalPages] = useState(1);
  const [totalOrders, setTotalOrders] = useState(0);

  const [detailOpen, setDetailOpen] = useState(false);
  const [viewingOrder, setViewingOrder] = useState(null);

  const [syncStatus, setSyncStatus] = useState(false);
  const [awbcode, setawbCode] = useState("");
  const [orderId, setOrderId] = useState("");
  const [syncLoading, setSyncLoading] = useState(false);
  const [syncAllLoading, setSyncAllLoading] = useState(false);
  const [syncPaymentLoading, setSyncPaymentLoading] = useState(false);

  function Token() {
    return sessionStorage.getItem("pm_admin_token");
  }

  function handleOrderClick(order) {
    setViewingOrder(order);
    setDetailOpen(true);
  }

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search.trim());
      setPage(1);
    }, 500);

    return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    async function fetchOrders() {
      try {
        setLoading(true);

        const baseUrl = process.env.NEXT_PUBLIC_BASE_URL;
        const params = new URLSearchParams({
          page: page.toString(),
          limit: limit.toString(),
        });

        const url = debouncedSearch
          ? `${baseUrl}/api/orders/dashboard/search?${new URLSearchParams({
              q: debouncedSearch,
              page: page.toString(),
              limit: limit.toString(),
            })}`
          : `${baseUrl}/api/orders/dashboard/all?${params}`;

        const res = await fetch(url, {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${Token()}`,
          },
        });

        if (!res.ok) {
          throw new Error(`Failed to fetch orders: ${res.status}`);
        }

        const data = await res.json();

        setOrders(data.orders || []);
        setTotalPages(data.totalPages || 1);
        setTotalOrders(data.totalOrders || 0);

        if (data.page) setPage(data.page);
      } catch (err) {
        console.error("Failed to fetch orders:", err);
        toast.error("Unable to fetch orders");
        setOrders([]);
        setTotalPages(1);
        setTotalOrders(0);
      } finally {
        setLoading(false);
      }
    }

    fetchOrders();
  }, [page, limit, debouncedSearch]);

  function handleEditClick(order) {
    setEditingOrder(order);
    setFormOpen(true);
  }

  function handleDelete(id) {
    setOrders((prev) => prev.filter((order) => order.id !== id));
  }

  function handleSave(updatedOrder) {
    setOrders((prev) =>
      prev.map((order) =>
        order.id === updatedOrder.id ? updatedOrder : order
      )
    );
  }

  function handlePageChange(newPage) {
    if (newPage < 1 || newPage > totalPages) return;
    setPage(newPage);
  }

  function getPageNumbers() {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }

  function handleClearFilters() {
    setSearch("");
    setDebouncedSearch("");
    setPaymentFilter("all");
    setStatusFilter("all");
    setPage(1);
  }

  const filteredOrders = orders.filter((order) => {
    const paymentMatches =
      paymentFilter === "all" ||
      order.paymentStatus?.toLowerCase() === paymentFilter;

    const statusMatches =
      statusFilter === "all" ||
      order.displayStage?.toLowerCase() === statusFilter;

    return paymentMatches && statusMatches;
  });

  const handleSyncStatus = () => {
    setSyncStatus(true);
  };

  const closeSyncModal = () => {
    if (syncLoading) return;

    setSyncStatus(false);
    setOrderId("");
    setawbCode("");
  };

  const handleSync = async (e) => {
    e.preventDefault();

    if (!orderId.trim() || !awbcode.trim()) {
      toast.error("Please enter Order ID and AWB Code");
      return;
    }

    try {
      setSyncLoading(true);

      const baseUrl = process.env.NEXT_PUBLIC_BASE_URL;

      const response = await axios.post(
        `${baseUrl}/api/velocity/sync-awb/${orderId}`,
        { awbCode: awbcode },
        {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${Token()}`,
          },
        }
      );

      if (response.data.success) {
        toast.success("AWB synced successfully");
        setSyncStatus(false);
        setOrderId("");
        setawbCode("");
        window.location.reload();
        return;
      }

      toast.error("Failed to Sync");
    } catch (err) {
      toast.error(err.response?.data?.message || "AWB sync failed");
    } finally {
      setSyncLoading(false);
    }
  };

  const handleSyncAll = async () => {
    try {
      setSyncAllLoading(true);

      const baseUrl = process.env.NEXT_PUBLIC_BASE_URL;

      const response = await axios.post(
        `${baseUrl}/api/velocity/sync-all`,
        {},
        {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${Token()}`,
          },
        }
      );

      if (response.data.success) {
        toast.success("Orders synced successfully");
        window.location.reload();
        return;
      }

      toast.error("Failed to Sync");
    } catch (err) {
      toast.error(err.response?.data?.message || "Sync failed");
    } finally {
      setSyncAllLoading(false);
    }
  };

  const handleSyncPayment = async () => {
    try {
      setSyncPaymentLoading(true);

      const baseUrl = process.env.NEXT_PUBLIC_BASE_URL;

      const response = await axios.post(
        `${baseUrl}/api/payment/sync-all-pending`,
        {},
        {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${Token()}`,
          },
        }
      );

      if (response.data.success) {
        toast.success("Payments synced successfully");
        window.location.reload();
        return;
      }

      toast.error("Failed to Sync");
    } catch (err) {
      toast.error(err.response?.data?.message || "Payment sync failed");
    } finally {
      setSyncPaymentLoading(false);
    }
  };

  const summaryCards = [
    {
      title: "Total Orders",
      value: totalOrders,
      icon: ShoppingBag,
      iconStyle: "bg-blue-50 text-blue-600",
      description: "Orders received",
    },
    {
      title: "Current Page",
      value: page,
      icon: PackageCheck,
      iconStyle: "bg-violet-50 text-violet-600",
      description: `${filteredOrders.length} orders displayed`,
    },
    {
      title: "Paid Orders",
      value: orders.filter(
        (order) => order.paymentStatus?.toLowerCase() === "paid"
      ).length,
      icon: CheckCircle2,
      iconStyle: "bg-emerald-50 text-emerald-600",
      description: "On this page",
    },
    {
      title: "Pending Payments",
      value: orders.filter(
        (order) => order.paymentStatus?.toLowerCase() === "pending"
      ).length,
      icon: Clock3,
      iconStyle: "bg-amber-50 text-amber-600",
      description: "On this page",
    },
  ];

  return (
    <div className="min-h-screen w-full space-y-6 bg-slate-50/50 pb-8">

      {/* Header */}
      <div className="flex flex-col gap-5 xl:flex-row xl:items-center xl:justify-between">

        <div>
          <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-blue-600">
            <span className="h-2 w-2 rounded-full bg-blue-600" />
            Order Management
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Orders
          </h1>

          <p className="mt-1.5 text-sm text-slate-500">
            Manage orders, track payments and monitor shipments.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">

          <button
            type="button"
            onClick={handleSyncPayment}
            disabled={syncPaymentLoading}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700 disabled:opacity-50"
          >
            <CreditCard size={16} />
            {syncPaymentLoading ? "Syncing..." : "Sync Payment"}
          </button>

          <button
            type="button"
            onClick={handleSyncStatus}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700"
          >
            <Truck size={16} />
            Sync AWB
          </button>

          <button
            type="button"
            onClick={handleSyncAll}
            disabled={syncAllLoading}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 text-sm font-semibold text-white shadow-lg shadow-slate-900/10 transition hover:bg-blue-700 disabled:opacity-50"
          >
            <RefreshCw
              size={16}
              className={syncAllLoading ? "animate-spin" : ""}
            />
            {syncAllLoading ? "Syncing..." : "Sync All"}
          </button>

        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {summaryCards.map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.title}
              className="group rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-blue-200 hover:shadow-lg hover:shadow-slate-200/50"
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-500">
                    {item.title}
                  </p>

                  <h3 className="mt-3 text-3xl font-bold tracking-tight text-slate-900">
                    {item.value}
                  </h3>

                  <p className="mt-2 text-xs text-slate-400">
                    {item.description}
                  </p>
                </div>

                <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${item.iconStyle}`}>
                  <Icon size={22} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Search and Filters */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

        <div className="flex flex-col gap-4 p-4 sm:p-5">

          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">

            <div className="flex items-center gap-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                <Filter size={18} />
              </div>

              <div>
                <h3 className="text-sm font-bold text-slate-900">
                  Orders Overview
                </h3>
                <p className="text-xs text-slate-400">
                  Search and filter your orders
                </p>
              </div>
            </div>

            <div className="relative w-full lg:max-w-sm">
              <Search
                size={18}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by order ID, customer..."
                className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 pl-11 pr-10 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-blue-400 focus:bg-white focus:ring-4 focus:ring-blue-50"
              />

              {search && (
                <button
                  type="button"
                  onClick={() => {
                    setSearch("");
                    setDebouncedSearch("");
                    setPage(1);
                  }}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                >
                  <X size={17} />
                </button>
              )}
            </div>
          </div>

          <div className="h-px bg-slate-100" />

          <div className="flex flex-col gap-3 xl:flex-row xl:items-center">

            <div className="flex flex-1 flex-col gap-3 sm:flex-row">

              <div className="flex flex-1 items-center gap-2">
                <label
                  htmlFor="payment-filter"
                  className="shrink-0 text-xs font-semibold text-slate-500"
                >
                  Payment
                </label>

                <select
                  id="payment-filter"
                  value={paymentFilter}
                  onChange={(e) => {
                    setPaymentFilter(e.target.value);
                    setPage(1);
                  }}
                  className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm font-medium text-slate-700 outline-none transition focus:border-blue-400 focus:ring-4 focus:ring-blue-50 sm:max-w-[180px]"
                >
                  <option value="all">All Payments</option>
                  <option value="partial_paid">Partial Paid</option>
                  <option value="paid">Paid</option>
                  <option value="pending">Pending</option>
                  <option value="failed">Failed</option>
                </select>
              </div>

              <div className="flex flex-1 items-center gap-2">
                <label
                  htmlFor="status-filter"
                  className="shrink-0 text-xs font-semibold text-slate-500"
                >
                  Status
                </label>

                <select
                  id="status-filter"
                  value={statusFilter}
                  onChange={(e) => {
                    setStatusFilter(e.target.value);
                    setPage(1);
                  }}
                  className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm font-medium text-slate-700 outline-none transition focus:border-blue-400 focus:ring-4 focus:ring-blue-50 sm:max-w-[200px]"
                >
                  <option value="all">All Statuses</option>
                  <option value="pending">Pending</option>
                  <option value="placed">Placed</option>
                  <option value="confirmed">Confirmed</option>
                  <option value="ready_to_ship">Ready To Ship</option>
                  <option value="on_the_way">On the Way</option>
                  <option value="delivered">Delivered</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </div>

            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 xl:justify-end">

              {(paymentFilter !== "all" ||
                statusFilter !== "all" ||
                search) && (
                <button
                  type="button"
                  onClick={handleClearFilters}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 transition hover:text-blue-800"
                >
                  <RotateCcw size={14} />
                  Reset Filters
                </button>
              )}

              <div className="rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-500">
                Showing{" "}
                <span className="font-bold text-slate-900">
                  {filteredOrders.length}
                </span>{" "}
                of{" "}
                <span className="font-bold text-slate-900">
                  {totalOrders}
                </span>{" "}
                orders
              </div>

            </div>
          </div>
        </div>
      </div>

      {/* Orders Table */}
      {loading ? (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white p-3 shadow-sm">
          <TableSkeleton rows={8} columns={7} />
        </div>
      ) : (
        <>
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

            <div className="flex flex-col gap-2 border-b border-slate-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h3 className="text-sm font-bold text-slate-900">
                  All Orders
                </h3>
                <p className="mt-1 text-xs text-slate-400">
                  View and manage customer orders
                </p>
              </div>

              <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
                <span className="h-2 w-2 rounded-full bg-emerald-500" />
                Order records
              </div>
            </div>

            <div className="w-full overflow-x-auto">
              <OrderTable
                orders={filteredOrders}
                onEdit={handleEditClick}
                onDelete={handleDelete}
                onOrderClick={handleOrderClick}
              />

              {filteredOrders.length === 0 && (
                <div className="flex min-h-[240px] flex-col items-center justify-center px-4 text-center">
                  <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
                    <ShoppingBag size={25} />
                  </div>

                  <h3 className="text-sm font-bold text-slate-800">
                    No orders found
                  </h3>

                  <p className="mt-1 text-xs text-slate-400">
                    Try adjusting your search or filters.
                  </p>

                  <button
                    onClick={handleClearFilters}
                    className="mt-4 rounded-lg bg-blue-50 px-4 py-2 text-xs font-semibold text-blue-600 transition hover:bg-blue-100"
                  >
                    Clear all filters
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between">

              <div className="text-sm text-slate-500">
                Page{" "}
                <span className="font-bold text-slate-900">{page}</span>
                {" "}of{" "}
                <span className="font-bold text-slate-900">{totalPages}</span>
              </div>

              <div className="flex items-center justify-between gap-2 sm:justify-end">

                <button
                  type="button"
                  disabled={page === 1}
                  onClick={() => handlePageChange(page - 1)}
                  className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-slate-200 px-3 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronLeft size={15} />
                  Previous
                </button>

                <div className="hidden items-center gap-1 sm:flex">
                  {getPageNumbers().map((pageNumber) => (
                    <button
                      key={pageNumber}
                      type="button"
                      onClick={() => handlePageChange(pageNumber)}
                      className={`h-9 min-w-9 rounded-xl px-3 text-xs font-bold transition ${
                        page === pageNumber
                          ? "bg-slate-900 text-white shadow-md"
                          : "border border-slate-200 text-slate-600 hover:bg-slate-50"
                      }`}
                    >
                      {pageNumber}
                    </button>
                  ))}
                </div>

                <span className="text-xs font-bold text-slate-600 sm:hidden">
                  {page} / {totalPages}
                </span>

                <button
                  type="button"
                  disabled={page === totalPages}
                  onClick={() => handlePageChange(page + 1)}
                  className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-slate-200 px-3 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Next
                  <ChevronRight size={15} />
                </button>

              </div>
            </div>
          )}
        </>
      )}

      {/* Existing Modals */}
      <OrderEditForm
        open={formOpen}
        onOpenChange={setFormOpen}
        order={editingOrder}
        onSave={handleSave}
      />

      <OrderDetailModal
        open={detailOpen}
        onOpenChange={setDetailOpen}
        order={viewingOrder}
      />

      {/* AWB Sync Modal */}
      {syncStatus && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) closeSyncModal();
          }}
        >
          <div className="w-full max-w-md overflow-hidden rounded-2xl border border-white/20 bg-white shadow-2xl">

            <div className="relative overflow-hidden bg-slate-900 px-6 py-6">
              <div className="absolute -right-8 -top-12 h-36 w-36 rounded-full bg-blue-500/20 blur-2xl" />

              <div className="relative flex items-start justify-between">

                <div>
                  <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-white/10 text-blue-300">
                    <Truck size={23} />
                  </div>

                  <h2 className="text-xl font-bold text-white">
                    Sync AWB
                  </h2>

                  <p className="mt-1 text-sm text-slate-400">
                    Update shipment tracking information.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={closeSyncModal}
                  disabled={syncLoading}
                  className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/10 text-slate-300 transition hover:bg-white/20 hover:text-white disabled:opacity-50"
                >
                  <X size={19} />
                </button>

              </div>
            </div>

            <form onSubmit={handleSync} className="p-6">

              <div className="space-y-5">

                <div>
                  <label
                    htmlFor="sync-order-id"
                    className="mb-2 block text-sm font-semibold text-slate-700"
                  >
                    Order ID
                  </label>

                  <input
                    id="sync-order-id"
                    type="text"
                    value={orderId}
                    onChange={(e) => setOrderId(e.target.value)}
                    placeholder="Enter order ID"
                    disabled={syncLoading}
                    className="h-12 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-50 disabled:opacity-60"
                  />
                </div>

                <div>
                  <label
                    htmlFor="sync-awb"
                    className="mb-2 block text-sm font-semibold text-slate-700"
                  >
                    AWB Code
                  </label>

                  <input
                    id="sync-awb"
                    type="text"
                    value={awbcode}
                    onChange={(e) => setawbCode(e.target.value)}
                    placeholder="Enter AWB tracking code"
                    disabled={syncLoading}
                    className="h-12 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-50 disabled:opacity-60"
                  />
                </div>

              </div>

              <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">

                <button
                  type="button"
                  onClick={closeSyncModal}
                  disabled={syncLoading}
                  className="h-11 rounded-xl border border-slate-200 px-5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={
                    syncLoading ||
                    !orderId.trim() ||
                    !awbcode.trim()
                  }
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 text-sm font-bold text-white shadow-lg shadow-blue-600/20 transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {syncLoading ? (
                    <>
                      <RefreshCw size={16} className="animate-spin" />
                      Syncing...
                    </>
                  ) : (
                    <>
                      <RefreshCw size={16} />
                      Sync AWB
                    </>
                  )}
                </button>

              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
}
