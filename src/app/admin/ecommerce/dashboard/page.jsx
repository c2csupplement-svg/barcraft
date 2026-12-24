"use client";

import { useEffect, useState } from "react";
import {
    AlertTriangle,
    Clock,
    Package,
    ShoppingCart,
    Users,
} from "lucide-react";

import StockReport from "@/components/dashboard/StockReport";
import TopProducts from "@/components/dashboard/TopProducts";

import {
    getDashboardDetails,
    getTopSellingProducts,
} from "@/apiService/dashboardApi.js";

import { periodOptions } from "@/data/dashboardData";

const formatNumber = (value) => Number(value || 0).toLocaleString("en-IN");

const formatMoney = (value) =>
    new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        minimumFractionDigits: 2,
    }).format(Number(value || 0));

export default function DashboardPage() {
    const [period, setPeriod] = useState("year");

    const [dashboardData, setDashboardData] = useState(null);
    const [products, setProducts] = useState([]);

    const [loading, setLoading] = useState(true);
    const [productLoading, setProductLoading] = useState(true);

    useEffect(() => {
        let isMounted = true;

        const fetchDashboard = async () => {
            try {
                const response = await getDashboardDetails();

                if (!isMounted) return;

                if (!response || response.success === false) {
                    throw new Error(
                        response?.message || "Failed to fetch dashboard"
                    );
                }

                setDashboardData(response);
            } catch (error) {
                console.error("Failed to fetch dashboard:", error);
            } finally {
                if (isMounted) setLoading(false);
            }
        };

        fetchDashboard();

        return () => {
            isMounted = false;
        };
    }, []);

    useEffect(() => {
        let isMounted = true;

        const fetchTopProducts = async () => {
            try {
                const response = await getTopSellingProducts();

                if (!isMounted) return;

                if (!response || response.success === false) {
                    throw new Error(
                        response?.message || "Failed to fetch top products"
                    );
                }

                setProducts(
                    Array.isArray(response.topSellingProducts)
                        ? response.topSellingProducts
                        : []
                );
            } catch (error) {
                console.error("Failed to fetch top products:", error);
            } finally {
                if (isMounted) setProductLoading(false);
            }
        };

        fetchTopProducts();

        return () => {
            isMounted = false;
        };
    }, []);

    if (loading) return <DashboardSkeleton />;

    if (!dashboardData) {
        return (
            <div
                role="alert"
                className="flex min-h-[300px] w-full flex-col items-center justify-center gap-4 rounded-2xl border border-dashed border-slate-300 p-6 text-center"
            >
                <p className="text-slate-700">
                    We couldn’t load your dashboard. Check your connection and try again.
                </p>
                <button
                    type="button"
                    onClick={() => window.location.reload()}
                    className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600"
                >
                    Reload dashboard
                </button>
            </div>
        );
    }

    const stats = dashboardData.stats || {};

    const totals = [
        { label: "Total orders", value: stats.totalOrders, Icon: ShoppingCart },
        { label: "Total products", value: stats.totalProducts, Icon: Package },
        { label: "Total users", value: stats.totalUsers, Icon: Users },
    ];

    const attention = [
        { label: "Pending orders", value: stats.pendingOrders, Icon: Clock },
        { label: "Low stock variants", value: stats.lowStockVariants, Icon: AlertTriangle },
    ];

    return (
        <div className="w-full space-y-6">
            <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h1 className="text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
                        Dashboard
                    </h1>
                    <p className="mt-1 text-sm text-slate-500">
                        Sales, orders and stock for your store
                    </p>
                </div>

                <div
                    role="group"
                    aria-label="Period"
                    className="flex w-full overflow-x-auto rounded-xl bg-slate-100 p-1 sm:w-auto"
                >
                    {periodOptions.map((option) => {
                        const value = option.value ?? option.id ?? option;
                        const label = option.label ?? value;
                        const active = period === value;

                        return (
                            <button
                                key={value}
                                type="button"
                                aria-pressed={active}
                                onClick={() => setPeriod(value)}
                                className={`flex-1 whitespace-nowrap rounded-lg px-3 py-1.5 text-sm font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-600 ${
                                    active
                                        ? "bg-white text-slate-900 shadow-sm"
                                        : "text-slate-500 hover:text-slate-900"
                                }`}
                            >
                                {label}
                            </button>
                        );
                    })}
                </div>
            </header>

            <section className="grid grid-cols-1 gap-4 lg:grid-cols-3">
                <div className="flex flex-col justify-between gap-8 rounded-2xl bg-emerald-950 p-6 text-white lg:col-span-2">
                    <div>
                        <p className="text-sm text-emerald-200">Total payment received</p>
                        <p className="mt-2 break-words text-4xl font-semibold tabular-nums tracking-tight sm:text-5xl">
                            {formatMoney(stats.totalPaymentReceived)}
                        </p>
                    </div>

                    <dl className="grid grid-cols-1 gap-4 border-t border-white/15 pt-5 sm:grid-cols-3">
                        {totals.map(({ label, value, Icon }) => (
                            <div key={label}>
                                <dt className="flex items-center gap-2 text-sm text-emerald-200">
                                    <Icon className="h-4 w-4" aria-hidden="true" />
                                    {label}
                                </dt>
                                <dd className="mt-1 text-2xl font-semibold tabular-nums">
                                    {formatNumber(value)}
                                </dd>
                            </div>
                        ))}
                    </dl>
                </div>

                <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-1">
                    {attention.map(({ label, value, Icon }) => {
                        const needsAction = Number(value) > 0;

                        return (
                            <div
                                key={label}
                                className={`flex items-center justify-between rounded-2xl border p-5 ${
                                    needsAction
                                        ? "border-amber-200 bg-amber-50"
                                        : "border-slate-200 bg-white"
                                }`}
                            >
                                <div>
                                    <dt className="text-sm text-slate-600">{label}</dt>
                                    <dd className="mt-1 text-3xl font-semibold tabular-nums text-slate-900">
                                        {formatNumber(value)}
                                    </dd>
                                </div>
                                <Icon
                                    className={`h-6 w-6 ${needsAction ? "text-amber-600" : "text-slate-400"}`}
                                    aria-hidden="true"
                                />
                            </div>
                        );
                    })}
                </dl>
            </section>

            <div className="grid grid-cols-1 items-start gap-4 xl:grid-cols-2">
                <StockReport items={dashboardData.recentOrders || []} />
                <TopProducts products={products} loading={productLoading} />
            </div>
        </div>
    );
}

function DashboardSkeleton() {
    return (
        <div
            role="status"
            aria-label="Loading dashboard"
            className="w-full space-y-6 motion-safe:animate-pulse"
        >
            <div className="h-10 w-48 rounded-lg bg-slate-200" />
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
                <div className="h-56 rounded-2xl bg-slate-200 lg:col-span-2" />
                <div className="h-56 rounded-2xl bg-slate-100" />
            </div>
            <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
                <div className="h-72 rounded-2xl bg-slate-100" />
                <div className="h-72 rounded-2xl bg-slate-100" />
            </div>
        </div>
    );
}