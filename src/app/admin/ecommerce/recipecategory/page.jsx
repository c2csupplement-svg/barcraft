
"use client";

import { useEffect, useState } from "react";

import {
    createParent,
    updateParentCategory,
    updateParentCategoryStatus,
    deleteParentCategory,
    getCategory,
} from "@/apiService/recipeParentCategory.js";

const PAGE_SIZE = 20;

const EMPTY_PARENT = {
    name: "",
    slug: "",
    shortdes: "",
    point: [""],
    status: true,
};

const getId = (item) => item?._id || item?.id || "";

const getResponseData = (response) =>
    response?.data?.data ?? response?.data ?? response?.result ?? response;

const toBoolean = (value) => value === true || value === "true";

const makeSlug = (value) =>
    value
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9\s-]/g, "")
        .replace(/\s+/g, "-")
        .replace(/-+/g, "-");

const normalizePoints = (point) => {
    if (Array.isArray(point)) {
        return point.length ? point.map(String) : [""];
    }

    if (typeof point === "string" && point.trim()) {
        return [point];
    }

    return [""];
};

const normalizeCategory = (category) => ({
    ...category,
    status: toBoolean(category?.status),
    point: normalizePoints(category?.point),
});

const errorMessage = (error, fallback) =>
    error?.response?.data?.message || error?.message || fallback;

const inputClass =
    "w-full rounded-lg border border-stone-300 bg-white px-3 py-2.5 text-sm text-stone-800 placeholder:text-stone-400 outline-none transition focus:border-emerald-600 focus:ring-4 focus:ring-emerald-600/10";

const primaryButton =
    "inline-flex items-center justify-center gap-2 rounded-lg bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-800 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-600/30 disabled:cursor-not-allowed disabled:opacity-50";

const secondaryButton =
    "inline-flex items-center justify-center gap-2 rounded-lg border border-stone-300 bg-white px-3.5 py-2 text-sm font-medium text-stone-700 transition hover:bg-stone-50 disabled:cursor-not-allowed disabled:opacity-50";

const dangerButton =
    "inline-flex items-center justify-center gap-2 rounded-lg bg-red-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700 disabled:opacity-50";

const iconButton =
    "inline-flex h-8 w-8 items-center justify-center rounded-md text-stone-500 transition hover:bg-stone-100 hover:text-stone-900";

const Icon = ({ path, className = "h-4 w-4" }) => (
    <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={className}
        aria-hidden="true"
    >
        {path}
    </svg>
);

const icons = {
    plus: <Icon path={<path d="M12 5v14M5 12h14" />} />,
    edit: <Icon path={<path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" />} />,
    trash: <Icon path={<path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6M10 11v6M14 11v6" />} />,
    refresh: <Icon path={<path d="M20 11a8 8 0 0 0-14.9-3M4 4v4h4M4 13a8 8 0 0 0 14.9 3M20 20v-4h-4" />} />,
    close: <Icon path={<path d="M6 6l12 12M18 6 6 18" />} />,
    folder: <Icon path={<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z" />} />,
};

function Switch({ checked, onChange, label, disabled }) {
    return (
        <button
            type="button"
            role="switch"
            aria-checked={checked}
            aria-label={label}
            disabled={disabled}
            onClick={onChange}
            className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-600/30 disabled:opacity-50 ${
                checked ? "bg-emerald-600" : "bg-stone-300"
            }`}
        >
            <span
                className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition ${
                    checked ? "translate-x-5" : "translate-x-0.5"
                }`}
            />
        </button>
    );
}

function Modal({ title, description, onClose, children, footer }) {
    useEffect(() => {
        const onKey = (event) => {
            if (event.key === "Escape") onClose();
        };

        document.addEventListener("keydown", onKey);

        const previous = document.body.style.overflow;
        document.body.style.overflow = "hidden";

        return () => {
            document.removeEventListener("keydown", onKey);
            document.body.style.overflow = previous;
        };
    }, [onClose]);

    return (
        <div
            className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-stone-900/50 p-4 backdrop-blur-[2px] sm:items-center"
            onMouseDown={(event) =>
                event.target === event.currentTarget && onClose()
            }
            role="dialog"
            aria-modal="true"
            aria-label={title}
        >
            <div className="my-4 flex max-h-[calc(100vh-2rem)] w-full max-w-2xl flex-col rounded-2xl bg-white shadow-2xl">
                <header className="flex items-start justify-between gap-4 border-b border-stone-200 px-6 py-4">
                    <div>
                        <h2 className="text-lg font-semibold text-stone-900">
                            {title}
                        </h2>

                        {description && (
                            <p className="mt-0.5 text-sm text-stone-500">
                                {description}
                            </p>
                        )}
                    </div>

                    <button
                        type="button"
                        className={iconButton}
                        onClick={onClose}
                        aria-label="Close"
                    >
                        {icons.close}
                    </button>
                </header>

                <div className="flex-1 overflow-y-auto px-6 py-5">
                    {children}
                </div>

                {footer && (
                    <footer className="flex justify-end gap-3 rounded-b-2xl border-t border-stone-200 bg-stone-50 px-6 py-4">
                        {footer}
                    </footer>
                )}
            </div>
        </div>
    );
}

function Field({ label, children, hint }) {
    return (
        <div>
            <label className="mb-1.5 block text-sm font-medium text-stone-700">
                {label}
            </label>

            {children}

            {hint && (
                <p className="mt-1.5 text-xs text-stone-500">{hint}</p>
            )}
        </div>
    );
}

function StatusBadge({ active }) {
    return (
        <span
            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ${
                active
                    ? "bg-emerald-50 text-emerald-700"
                    : "bg-stone-100 text-stone-600"
            }`}
        >
            <span
                className={`h-1.5 w-1.5 rounded-full ${
                    active ? "bg-emerald-500" : "bg-stone-400"
                }`}
            />
            {active ? "Active" : "Inactive"}
        </span>
    );
}

function Toasts({ toasts, dismiss }) {
    return (
        <div className="pointer-events-none fixed bottom-4 right-4 z-[60] flex w-full max-w-sm flex-col gap-2">
            {toasts.map((toast) => (
                <div
                    key={toast.id}
                    role="status"
                    className={`pointer-events-auto flex items-start gap-3 rounded-xl border px-4 py-3 text-sm shadow-lg ${
                        toast.type === "error"
                            ? "border-red-200 bg-red-50 text-red-800"
                            : "border-emerald-200 bg-white text-stone-800"
                    }`}
                >
                    <span
                        className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${
                            toast.type === "error"
                                ? "bg-red-500"
                                : "bg-emerald-500"
                        }`}
                    />

                    <p className="flex-1">{toast.message}</p>

                    <button
                        type="button"
                        onClick={() => dismiss(toast.id)}
                        className="text-stone-400 hover:text-stone-700"
                        aria-label="Dismiss"
                    >
                        {icons.close}
                    </button>
                </div>
            ))}
        </div>
    );
}

export default function RecipeCategory() {
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [busyId, setBusyId] = useState("");

    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [total, setTotal] = useState(0);

    const [parentModal, setParentModal] = useState(false);
    const [parentEditId, setParentEditId] = useState("");
    const [parentForm, setParentForm] = useState(EMPTY_PARENT);

    const [confirm, setConfirm] = useState(null);
    const [confirming, setConfirming] = useState(false);
    const [toasts, setToasts] = useState([]);

    const dismissToast = (id) => {
        setToasts((previous) =>
            previous.filter((toast) => toast.id !== id)
        );
    };

    const notify = (message, type = "success") => {
        const id = `${Date.now()}-${Math.random()}`;

        setToasts((previous) => [
            ...previous,
            { id, message, type },
        ]);

        setTimeout(() => dismissToast(id), 4000);
    };

    const loadCategories = async () => {
        setLoading(true);

        try {
            const response = await getCategory(page, PAGE_SIZE);
            const result = getResponseData(response);

            const list = Array.isArray(result)
                ? result
                : result?.categories ??
                  result?.category ??
                  result?.data ??
                  result?.results ??
                  [];

            const safeList = Array.isArray(list) ? list : [];

            const count = Number(
                result?.total ?? result?.count ?? safeList.length
            );

            setCategories(safeList.map(normalizeCategory));
            setTotal(count);

            setTotalPages(
                Math.max(
                    1,
                    Number(
                        result?.totalPages ??
                        Math.ceil(count / PAGE_SIZE)
                    )
                )
            );
        } catch (error) {
            console.error("Failed to load categories:", error);

            notify(
                errorMessage(error, "Failed to load categories"),
                "error"
            );

            setCategories([]);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadCategories();
    }, [page]);

    const activeParents = categories.filter(
        (category) => toBoolean(category.status)
    ).length;

    const inactiveParents = categories.length - activeParents;

    const statCards = [
        {
            label: "Total categories",
            value: total,
            note: "All parent categories",
        },
        {
            label: "Active categories",
            value: activeParents,
            note: "Active on this page",
        },
        {
            label: "Inactive categories",
            value: inactiveParents,
            note: "Inactive on this page",
        },
    ];

    const updateParentField = (field, value) => {
        setParentForm((previous) => ({
            ...previous,
            [field]: value,
            ...(field === "name" && !parentEditId
                ? { slug: makeSlug(value) }
                : {}),
        }));
    };

    const updatePoint = (index, value) => {
        setParentForm((previous) => ({
            ...previous,
            point: previous.point.map((item, i) =>
                i === index ? value : item
            ),
        }));
    };

    const addPoint = () => {
        setParentForm((previous) => ({
            ...previous,
            point: [...previous.point, ""],
        }));
    };

    const removePoint = (index) => {
        setParentForm((previous) => ({
            ...previous,
            point:
                previous.point.length > 1
                    ? previous.point.filter((_, i) => i !== index)
                    : [""],
        }));
    };

    const openCreateParent = () => {
        setParentEditId("");
        setParentForm({
            ...EMPTY_PARENT,
            point: [""],
        });

        setParentModal(true);
    };

    const openEditParent = (category) => {
        setParentEditId(getId(category));

        setParentForm({
            name: category?.name || "",
            slug: category?.slug || "",
            shortdes: category?.shortdes || "",
            point: normalizePoints(category?.point),
            status: toBoolean(category?.status),
        });

        setParentModal(true);
    };

    const closeParentModal = () => {
        setParentModal(false);
        setParentEditId("");

        setParentForm({
            ...EMPTY_PARENT,
            point: [""],
        });
    };

    const saveParent = async (event) => {
        event.preventDefault();

        if (!parentForm.name.trim()) {
            return notify("Enter the category name", "error");
        }

        if (!parentForm.slug.trim()) {
            return notify("Enter the slug", "error");
        }

        const payload = {
            name: parentForm.name.trim(),
            slug: parentForm.slug.trim(),
            shortdes: parentForm.shortdes.trim(),
            point: parentForm.point
                .map((item) => item.trim())
                .filter(Boolean),
            status: Boolean(parentForm.status),
        };

        setSaving(true);

        try {
            if (parentEditId) {
                await updateParentCategory(parentEditId, payload);
            } else {
                await createParent(payload);
            }

            const wasEditing = Boolean(parentEditId);

            closeParentModal();

            await loadCategories();

            notify(
                wasEditing
                    ? "Category updated"
                    : "Category created"
            );
        } catch (error) {
            console.error("Save category failed:", error);

            notify(
                errorMessage(error, "Failed to save category"),
                "error"
            );
        } finally {
            setSaving(false);
        }
    };

    const toggleParentStatus = async (category) => {
        const id = getId(category);

        if (!id) {
            return notify("Category ID is missing", "error");
        }

        setBusyId(id);

        try {
            await updateParentCategoryStatus(id, {
                status: !toBoolean(category.status),
            });

            await loadCategories();

            notify("Category status updated");
        } catch (error) {
            console.error("Update category status failed:", error);

            notify(
                errorMessage(error, "Failed to update status"),
                "error"
            );
        } finally {
            setBusyId("");
        }
    };

    const removeParent = (category) => {
        const id = getId(category);

        if (!id) {
            return notify("Category ID is missing", "error");
        }

        setConfirm({
            title: `Delete "${category.name}"?`,
            message: "This category will be removed permanently. This action cannot be undone.",
            action: async () => {
                await deleteParentCategory(id);

                if (categories.length === 1 && page > 1) {
                    setPage((previous) => previous - 1);
                } else {
                    await loadCategories();
                }

                notify("Category deleted");
            },
        });
    };

    const closeConfirm = () => setConfirm(null);

    const runConfirm = async () => {
        if (!confirm) return;

        setConfirming(true);

        try {
            await confirm.action();
            setConfirm(null);
        } catch (error) {
            console.error("Delete failed:", error);

            notify(
                errorMessage(error, "Something went wrong"),
                "error"
            );
        } finally {
            setConfirming(false);
        }
    };

    return (
        <div className="min-h-screen bg-stone-100/70">
            <div className="sticky top-0 z-30 border-b border-stone-200 bg-white/90 backdrop-blur">
                <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
                    <div>
                        <h1 className="text-xl font-semibold tracking-tight text-stone-900">
                            Recipe categories
                        </h1>

                        <p className="text-sm text-stone-500">
                            Manage your recipe parent categories.
                        </p>
                    </div>

                    <button
                        type="button"
                        className={primaryButton}
                        onClick={openCreateParent}
                    >
                        {icons.plus}
                        Add category
                    </button>
                </div>
            </div>

            <main className="mx-auto max-w-6xl space-y-5 px-4 py-6 sm:px-6">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    {statCards.map((card) => (
                        <div
                            key={card.label}
                            className="rounded-xl border border-stone-200 bg-white px-5 py-4"
                        >
                            <p className="text-sm text-stone-500">
                                {card.label}
                            </p>

                            <p className="mt-1 text-3xl font-semibold tabular-nums text-stone-900">
                                {loading ? "–" : card.value}
                            </p>

                            <p className="mt-1 text-xs text-stone-400">
                                {card.note}
                            </p>
                        </div>
                    ))}
                </div>

                <div className="flex justify-end">
                    <button
                        type="button"
                        className={secondaryButton}
                        onClick={loadCategories}
                        disabled={loading}
                    >
                        <span className={loading ? "animate-spin" : ""}>
                            {icons.refresh}
                        </span>
                        Refresh
                    </button>
                </div>

                {loading ? (
                    <div className="space-y-3" aria-busy="true">
                        {[0, 1, 2].map((i) => (
                            <div
                                key={i}
                                className="animate-pulse rounded-xl border border-stone-200 bg-white p-5"
                            >
                                <div className="h-4 w-48 rounded bg-stone-200" />
                                <div className="mt-3 h-3 w-72 max-w-full rounded bg-stone-100" />
                            </div>
                        ))}
                    </div>
                ) : categories.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-stone-300 bg-white px-6 py-14 text-center">
                        <span className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-stone-100 text-stone-500">
                            {icons.folder}
                        </span>

                        <p className="mt-3 font-semibold text-stone-800">
                            No categories found
                        </p>

                        <p className="mt-1 text-sm text-stone-500">
                            Add your first category to start organising recipes.
                        </p>

                        <button
                            type="button"
                            className={`${primaryButton} mt-4`}
                            onClick={openCreateParent}
                        >
                            {icons.plus}
                            Add category
                        </button>
                    </div>
                ) : (
                    <div className="space-y-3">
                        {categories.map((category) => {
                            const categoryId = getId(category);
                            const isActive = toBoolean(category.status);

                            const points = normalizePoints(
                                category.point
                            ).filter(Boolean);

                            return (
                                <section
                                    key={categoryId || category.slug || category.name}
                                    className="rounded-xl border border-stone-200 bg-white p-4 sm:p-5"
                                >
                                    <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                                        <div className="min-w-0 flex-1">
                                            <div className="flex flex-wrap items-center gap-2">
                                                <h2 className="break-words text-base font-semibold text-stone-900">
                                                    {category.name}
                                                </h2>

                                                <StatusBadge active={isActive} />
                                            </div>

                                            <p className="mt-1 break-all font-mono text-xs text-stone-400">
                                                /{category.slug || "-"}
                                            </p>

                                            {category.shortdes && (
                                                <p className="mt-2 text-sm text-stone-600">
                                                    {category.shortdes}
                                                </p>
                                            )}

                                            {points.length > 0 && (
                                                <div className="mt-3 flex flex-wrap gap-1.5">
                                                    {points.map((point, i) => (
                                                        <span
                                                            key={i}
                                                            className="rounded-md bg-emerald-50 px-2 py-1 text-xs text-emerald-800"
                                                        >
                                                            {point}
                                                        </span>
                                                    ))}
                                                </div>
                                            )}
                                        </div>

                                        <div className="flex shrink-0 items-center gap-2">
                                            <Switch
                                                checked={isActive}
                                                onChange={() =>
                                                    toggleParentStatus(category)
                                                }
                                                disabled={busyId === categoryId}
                                                label={`Toggle ${category.name}`}
                                            />

                                            <span className="mx-1 h-5 w-px bg-stone-200" />

                                            <button
                                                type="button"
                                                className={iconButton}
                                                onClick={() =>
                                                    openEditParent(category)
                                                }
                                                aria-label={`Edit ${category.name}`}
                                                title="Edit"
                                            >
                                                {icons.edit}
                                            </button>

                                            <button
                                                type="button"
                                                className={`${iconButton} hover:!bg-red-50 hover:!text-red-600`}
                                                onClick={() =>
                                                    removeParent(category)
                                                }
                                                aria-label={`Delete ${category.name}`}
                                                title="Delete"
                                            >
                                                {icons.trash}
                                            </button>
                                        </div>
                                    </div>
                                </section>
                            );
                        })}
                    </div>
                )}

                {totalPages > 1 && (
                    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-stone-200 bg-white px-4 py-3">
                        <p className="text-sm text-stone-500">
                            Page {page} of {totalPages}
                        </p>

                        <div className="flex gap-2">
                            <button
                                type="button"
                                className={secondaryButton}
                                disabled={page <= 1 || loading}
                                onClick={() =>
                                    setPage((previous) =>
                                        Math.max(1, previous - 1)
                                    )
                                }
                            >
                                Previous
                            </button>

                            <button
                                type="button"
                                className={secondaryButton}
                                disabled={page >= totalPages || loading}
                                onClick={() =>
                                    setPage((previous) =>
                                        Math.min(totalPages, previous + 1)
                                    )
                                }
                            >
                                Next
                            </button>
                        </div>
                    </div>
                )}
            </main>

            {parentModal && (
                <Modal
                    title={parentEditId ? "Edit category" : "New category"}
                    description="Manage your recipe parent category."
                    onClose={closeParentModal}
                    footer={
                        <>
                            <button
                                type="button"
                                className={secondaryButton}
                                onClick={closeParentModal}
                                disabled={saving}
                            >
                                Cancel
                            </button>

                            <button
                                type="submit"
                                form="parent-form"
                                className={primaryButton}
                                disabled={saving}
                            >
                                {saving
                                    ? "Saving…"
                                    : parentEditId
                                      ? "Save changes"
                                      : "Create category"}
                            </button>
                        </>
                    }
                >
                    <form
                        id="parent-form"
                        onSubmit={saveParent}
                        className="space-y-5"
                    >
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            <Field label="Name *">
                                <input
                                    className={inputClass}
                                    value={parentForm.name}
                                    onChange={(event) =>
                                        updateParentField(
                                            "name",
                                            event.target.value
                                        )
                                    }
                                    placeholder="e.g. Breakfast"
                                    autoFocus
                                    required
                                />
                            </Field>

                            <Field
                                label="Slug *"
                                hint={
                                    !parentEditId
                                        ? "Generated from the name. You can edit it."
                                        : undefined
                                }
                            >
                                <input
                                    className={`${inputClass} font-mono`}
                                    value={parentForm.slug}
                                    onChange={(event) =>
                                        updateParentField(
                                            "slug",
                                            event.target.value
                                        )
                                    }
                                    placeholder="breakfast"
                                    required
                                />
                            </Field>
                        </div>

                        <Field label="Short description">
                            <textarea
                                className={inputClass}
                                rows={3}
                                value={parentForm.shortdes}
                                onChange={(event) =>
                                    updateParentField(
                                        "shortdes",
                                        event.target.value
                                    )
                                }
                                placeholder="A line or two shown on the category page"
                            />
                        </Field>

                        <div>
                            <div className="mb-2 flex items-center justify-between">
                                <label className="text-sm font-medium text-stone-700">
                                    Key points
                                </label>

                                <button
                                    type="button"
                                    onClick={addPoint}
                                    className="inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-sm font-medium text-emerald-700 hover:bg-emerald-50"
                                >
                                    {icons.plus}
                                    Add point
                                </button>
                            </div>

                            <div className="space-y-2">
                                {parentForm.point.map((point, index) => (
                                    <div
                                        key={index}
                                        className="flex items-center gap-2"
                                    >
                                        <input
                                            type="text"
                                            className={inputClass}
                                            value={point}
                                            onChange={(event) =>
                                                updatePoint(
                                                    index,
                                                    event.target.value
                                                )
                                            }
                                            placeholder={`Point ${index + 1}`}
                                        />

                                        <button
                                            type="button"
                                            onClick={() =>
                                                removePoint(index)
                                            }
                                            className={`${iconButton} h-10 w-10 shrink-0 hover:!bg-red-50 hover:!text-red-600`}
                                            aria-label={`Remove point ${index + 1}`}
                                        >
                                            {icons.close}
                                        </button>
                                    </div>
                                ))}
                            </div>

                            <p className="mt-2 text-xs text-stone-500">
                                Each point is saved separately. Empty points are skipped.
                            </p>
                        </div>

                        <div className="flex items-center justify-between rounded-lg border border-stone-200 px-4 py-3">
                            <div>
                                <p className="text-sm font-medium text-stone-800">
                                    Active
                                </p>

                                <p className="text-xs text-stone-500">
                                    Inactive categories are hidden from visitors.
                                </p>
                            </div>

                            <Switch
                                checked={Boolean(parentForm.status)}
                                onChange={() =>
                                    updateParentField(
                                        "status",
                                        !parentForm.status
                                    )
                                }
                                label="Active category"
                            />
                        </div>
                    </form>
                </Modal>
            )}

            {confirm && (
                <Modal
                    title={confirm.title}
                    onClose={confirming ? () => {} : closeConfirm}
                    footer={
                        <>
                            <button
                                type="button"
                                className={secondaryButton}
                                onClick={closeConfirm}
                                disabled={confirming}
                            >
                                Cancel
                            </button>

                            <button
                                type="button"
                                className={dangerButton}
                                onClick={runConfirm}
                                disabled={confirming}
                            >
                                {confirming ? "Deleting…" : "Delete"}
                            </button>
                        </>
                    }
                >
                    <p className="text-sm text-stone-600">
                        {confirm.message}
                    </p>
                </Modal>
            )}

            <Toasts
                toasts={toasts}
                dismiss={dismissToast}
            />
        </div>
    );
}
