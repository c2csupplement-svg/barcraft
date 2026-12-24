"use client";

import AddBannerModal from "@/components/dashboard/AddBannerModel";
import { useEffect, useState } from "react";
import { getBanner, deleteBanner } from "@/apiService/bannerApi";

const getId = (b) => b.id || b._id;

const formatDate = (value) =>
    value
        ? new Date(value).toLocaleDateString(undefined, {
              year: "numeric",
              month: "short",
              day: "numeric",
          })
        : "Not available";

const SORTS = {
    order: (a, b) => (a.order ?? 0) - (b.order ?? 0),
    recent: (a, b) => new Date(b.updatedAt || 0) - new Date(a.updatedAt || 0),
    title: (a, b) => (a.title || "").localeCompare(b.title || ""),
};

const control =
    "rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500";

const button =
    "cursor-pointer rounded-lg px-3 py-2 text-sm font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 disabled:opacity-50";

function Status({ active }) {
    return (
        <span
            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${
                active ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-600"
            }`}
        >
            <span className={`h-1.5 w-1.5 rounded-full ${active ? "bg-emerald-500" : "bg-slate-400"}`} />
            {active ? "Active" : "Inactive"}
        </span>
    );
}

function Thumb({ src, alt, className }) {
    return src ? (
        <img src={src} alt={alt} className={`object-cover ${className}`} />
    ) : (
        <div className={`flex items-center justify-center bg-slate-100 text-xs text-slate-400 ${className}`}>
            No image
        </div>
    );
}

function Dialog({ label, onClose, children }) {
    useEffect(() => {
        const onKey = (e) => e.key === "Escape" && onClose();
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, [onClose]);

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4"
            onClick={onClose}
        >
            <div
                role="dialog"
                aria-modal="true"
                aria-label={label}
                onClick={(e) => e.stopPropagation()}
                className="max-h-full w-full max-w-3xl overflow-auto rounded-2xl bg-white p-5 shadow-xl"
            >
                {children}
            </div>
        </div>
    );
}

export default function Banners() {
    const [banners, setBanners] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingBanner, setEditingBanner] = useState(null);

    const [preview, setPreview] = useState(null);
    const [toDelete, setToDelete] = useState(null);
    const [deleting, setDeleting] = useState(false);
    const [deleteError, setDeleteError] = useState("");

    const [query, setQuery] = useState("");
    const [status, setStatus] = useState("all");
    const [sort, setSort] = useState("order");

    const fetchBanners = async () => {
        setLoading(true);
        setError("");

        try {
            const response = await getBanner();

            if (response?.success === false) {
                throw new Error(response.message || "Failed to fetch banners");
            }

            const list =
                response?.banners || response?.data?.banners || response?.data || response || [];

            setBanners(Array.isArray(list) ? list : []);
        } catch (err) {
            console.error("Failed to fetch banners:", err);
            setError(err.message || "Couldn't load banners.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchBanners();
    }, []);

    const openModal = (banner = null) => {
        setEditingBanner(banner);
        setIsModalOpen(true);
    };

    const closeModal = () => {
        setIsModalOpen(false);
        setEditingBanner(null);
    };

    const closeDelete = () => {
        if (deleting) return;
        setToDelete(null);
        setDeleteError("");
    };

    const confirmDelete = async () => {
        const id = getId(toDelete);
        setDeleting(true);
        setDeleteError("");

        try {
            const response = await deleteBanner(id);

            if (response?.success === false) {
                throw new Error(response.message || "Failed to delete banner");
            }

            setBanners((prev) => prev.filter((item) => getId(item) !== id));
            setToDelete(null);
        } catch (err) {
            console.error("Failed to delete banner:", err);
            setDeleteError(err.message || "Couldn't delete the banner. Try again.");
        } finally {
            setDeleting(false);
        }
    };

    const activeCount = banners.filter((b) => b.isActive).length;

    const tabs = [
        ["all", "All", banners.length],
        ["active", "Active", activeCount],
        ["inactive", "Inactive", banners.length - activeCount],
    ];

    const search = query.trim().toLowerCase();

    const visible = banners
        .filter((b) => status === "all" || (status === "active") === Boolean(b.isActive))
        .filter((b) => `${b.title} ${b.link} ${b.linkType}`.toLowerCase().includes(search))
        .sort(SORTS[sort]);

    return (
        <div className="space-y-4">
            <header className="rounded-3xl bg-gradient-to-br from-indigo-950 via-indigo-800 to-violet-600 p-6 text-white sm:p-8">
                <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Banners</h1>
                        <p className="mt-1 text-sm text-indigo-200">
                            {loading || error
                                ? "Manage your storefront creatives."
                                : `${activeCount} of ${banners.length} banners live on your storefront`}
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={() => openModal()}
                        className={`${button} bg-white px-5 py-3 text-indigo-800 shadow-lg hover:bg-indigo-50`}
                    >
                        + Add banner
                    </button>
                </div>
            </header>

            <section className="space-y-5">
                <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm lg:flex-row lg:items-center lg:justify-between">
                    <div className="flex gap-1">
                        {tabs.map(([key, label, count]) => (
                            <button
                                key={key}
                                type="button"
                                aria-pressed={status === key}
                                onClick={() => setStatus(key)}
                                className={`${button} ${
                                    status === key
                                        ? "bg-indigo-600 text-white shadow-md shadow-indigo-200"
                                        : "text-slate-600 hover:bg-slate-50"
                                }`}
                            >
                                {label} <span className="ml-1 tabular-nums opacity-70">{count}</span>
                            </button>
                        ))}
                    </div>

                    <div className="flex flex-col gap-2 sm:flex-row">
                        <input
                            type="search"
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                            placeholder="Search title or link"
                            aria-label="Search banners"
                            className={`${control} sm:w-64`}
                        />
                        <select
                            value={sort}
                            onChange={(e) => setSort(e.target.value)}
                            aria-label="Sort banners"
                            className={control}
                        >
                            <option value="order">Display order</option>
                            <option value="recent">Recently updated</option>
                            <option value="title">Title A to Z</option>
                        </select>
                    </div>
                </div>

                {loading ? (
                    <div className="space-y-3 p-4" aria-label="Loading banners">
                        {[1, 2, 3].map((n) => (
                            <div key={n} className="h-24 animate-pulse rounded-lg bg-slate-100" />
                        ))}
                    </div>
                ) : error ? (
                    <div className="p-10 text-center">
                        <p className="text-sm text-red-600">{error}</p>
                        <button type="button" onClick={fetchBanners} className={`${button} text-indigo-600`}>
                            Try again
                        </button>
                    </div>
                ) : visible.length === 0 ? (
                    <p className="p-10 text-center text-sm text-slate-500">
                        {banners.length === 0
                            ? "No banners yet. Add one to get started."
                            : "No banners match. Change the search or filter."}
                    </p>
                ) : (
                    <ul className="grid grid-cols-1 gap-6 xl:grid-cols-2">
                        {visible.map((banner) => (
                            <li
                                key={getId(banner)}
                                className="overflow-hidden rounded-3xl border border-slate-200 bg-white transition hover:border-indigo-300 hover:shadow-xl hover:shadow-indigo-100"
                            >
                                <button
                                    type="button"
                                    onClick={() => setPreview(banner)}
                                    aria-label={`Preview ${banner.title}`}
                                    className="relative block w-full cursor-zoom-in bg-gradient-to-br from-indigo-50 to-violet-100 p-4 pb-8 pr-16"
                                >
                                    <Thumb
                                        src={banner.desktopImage}
                                        alt="Desktop version"
                                        className={`aspect-video w-full rounded-xl shadow-md ${banner.isActive ? "" : "grayscale"}`}
                                    />
                                    <Thumb
                                        src={banner.mobileImage}
                                        alt="Mobile version"
                                        className={`absolute bottom-3 right-4 aspect-[9/16] w-24 rounded-2xl border-4 border-slate-900 bg-white shadow-2xl ${banner.isActive ? "" : "grayscale"}`}
                                    />
                                </button>

                                <div className="space-y-2 p-5">
                                    <div className="flex items-center justify-between gap-3">
                                        <p className="truncate text-lg font-semibold text-slate-900">{banner.title}</p>
                                        <Status active={banner.isActive} />
                                    </div>
                                    <p className="truncate text-sm text-slate-500">
                                        {banner.linkType}: {banner.link}
                                    </p>
                                    <div className="flex items-center justify-between gap-3 pt-2">
                                        <p className="text-xs text-slate-400">
                                            Position {banner.order ?? "not set"}, updated {formatDate(banner.updatedAt)}
                                        </p>
                                        <div className="flex gap-2">
                                            <button
                                                type="button"
                                                onClick={() => openModal(banner)}
                                                className={`${button} bg-indigo-50 text-indigo-700 hover:bg-indigo-100`}
                                            >
                                                Edit
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => setToDelete(banner)}
                                                className={`${button} text-red-600 hover:bg-red-50`}
                                            >
                                                Delete
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </li>
                        ))}
                    </ul>
                )}
            </section>

            {preview && (
                <Dialog label="Banner preview" onClose={() => setPreview(null)}>
                    <div className="mb-4 flex items-center justify-between">
                        <h2 className="font-semibold text-slate-900">{preview.title}</h2>
                        <button type="button" onClick={() => setPreview(null)} className={`${button} text-slate-600`}>
                            Close
                        </button>
                    </div>
                    <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-start">
                        <figure className="w-full flex-1">
                            <Thumb src={preview.desktopImage} alt="Desktop version" className="min-h-32 w-full rounded-lg" />
                            <figcaption className="mt-2 text-xs text-slate-500">Desktop</figcaption>
                        </figure>
                        <figure className="w-48 shrink-0">
                            <Thumb
                                src={preview.mobileImage}
                                alt="Mobile version"
                                className="min-h-64 w-full rounded-3xl border-4 border-slate-900"
                            />
                            <figcaption className="mt-2 text-center text-xs text-slate-500">Mobile</figcaption>
                        </figure>
                    </div>
                </Dialog>
            )}

            {toDelete && (
                <Dialog label="Delete banner" onClose={closeDelete}>
                    <h2 className="font-semibold text-slate-900">Delete “{toDelete.title}”?</h2>
                    <p className="mt-1 text-sm text-slate-500">This can’t be undone.</p>
                    {deleteError && <p className="mt-2 text-sm text-red-600">{deleteError}</p>}
                    <div className="mt-5 flex justify-end gap-2">
                        <button type="button" onClick={closeDelete} disabled={deleting} className={`${button} text-slate-600`}>
                            Cancel
                        </button>
                        <button
                            type="button"
                            onClick={confirmDelete}
                            disabled={deleting}
                            className={`${button} bg-red-600 text-white hover:bg-red-700`}
                        >
                            {deleting ? "Deleting..." : "Delete banner"}
                        </button>
                    </div>
                </Dialog>
            )}

            <AddBannerModal
                open={isModalOpen}
                onClose={closeModal}
                onSaved={() => {
                    closeModal();
                    fetchBanners();
                }}
                banner={editingBanner}
            />
        </div>
    );
}