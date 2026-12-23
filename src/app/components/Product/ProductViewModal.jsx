
"use client";

import { useEffect } from "react";
import {
    Pencil,
    Image as ImageIcon,
    X,
    BookOpen,
    Package,
    Tag,
    Ruler,
    CheckCircle2,
    XCircle
} from "lucide-react";

const getCategoryName = (product) => {
    return product?.category?.name ||
        (typeof product?.categoryId === "object"
            ? product.categoryId?.name
            : product?.categoryId) ||
        "—";
};

const isActive = (status) => {
    return status === true || status === "active";
};

const formatValue = (value) => {
    if (value === null || value === undefined || value === "") {
        return "—";
    }

    return value;
};

function DetailSection({ title, children }) {
    return (
        <section className="rounded-xl bg-slate-50 p-4">
            <h4 className="mb-2 text-sm font-semibold text-slate-900">
                {title}
            </h4>
            <div className="text-sm text-slate-600">
                {children}
            </div>
        </section>
    );
}

function InfoRow({ label, value }) {
    return (
        <div className="flex justify-between gap-4 border-b border-slate-200/70 py-2 last:border-0">
            <span className="text-slate-500">{label}</span>
            <span className="break-all text-right font-medium text-slate-800">
                {formatValue(value)}
            </span>
        </div>
    );
}

function Chips({ items }) {
    if (!Array.isArray(items) || !items.length) return "—";

    return (
        <div className="flex flex-wrap gap-1.5">
            {items.map((item, i) => {
                const label =
                    typeof item === "string"
                        ? item
                        : item?.name ||
                        item?.title ||
                        item?._id ||
                        item?.id ||
                        String(item ?? "");

                return (
                    <span
                        key={`${label}-${i}`}
                        className="rounded-lg bg-white px-2.5 py-1 text-xs font-medium text-slate-700 ring-1 ring-slate-200"
                    >
                        {label}
                    </span>
                );
            })}
        </div>
    );
}

function ImageTile({ src, alt, label, className = "" }) {
    if (!src) return null;

    return (
        <figure className={className}>
            <div className="aspect-square overflow-hidden rounded-xl border border-slate-100 bg-white">
                <img
                    src={src}
                    alt={alt}
                    className="h-full w-full object-cover"
                />
            </div>

            {label && (
                <figcaption className="mt-1 text-center text-xs text-slate-500">
                    {label}
                </figcaption>
            )}
        </figure>
    );
}

function PairRows({ rows }) {
    if (!Array.isArray(rows) || !rows.length) return "—";

    return (
        <div className="space-y-1.5">
            {rows.map((row, i) => (
                <div
                    key={`${row?.name || "item"}-${i}`}
                    className="flex justify-between gap-4 border-b border-slate-200/70 pb-1.5 last:border-0 last:pb-0"
                >
                    <span className="text-slate-600">
                        {row?.name || "—"}
                    </span>

                    <span className="text-right font-medium text-slate-800">
                        {row?.value ?? "—"}
                    </span>
                </div>
            ))}
        </div>
    );
}

function ColorsList({ colors }) {
    if (!Array.isArray(colors) || !colors.length) return "—";

    return (
        <div className="flex flex-wrap gap-3">
            {colors.map((color, index) => {
                const name =
                    typeof color === "string"
                        ? color
                        : color?.name || "Unnamed color";

                const hex =
                    typeof color === "object" && color !== null
                        ? color.hex || color.value || ""
                        : "";

                const validHex =
                    /^#([0-9A-Fa-f]{3}|[0-9A-Fa-f]{6})$/.test(hex);

                return (
                    <div
                        key={`${name}-${index}`}
                        className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2"
                    >
                        <span
                            className="h-6 w-6 shrink-0 rounded-full border border-slate-300"
                            style={{
                                backgroundColor: validHex ? hex : "#FFFFFF"
                            }}
                        />

                        <div className="min-w-0">
                            <p className="font-medium text-slate-800">
                                {name}
                            </p>
                            <p className="text-xs text-slate-500">
                                {hex || "No hex value"}
                            </p>
                        </div>
                    </div>
                );
            })}
        </div>
    );
}

function VariantImage({ src, alt, label, contain = false }) {
    if (!src) return null;

    return (
        <div className="mt-3">
            <p className="mb-1 text-xs font-medium text-slate-500">
                {label}
            </p>

            <img
                src={src}
                alt={alt}
                className={`max-h-40 w-full rounded-lg border border-slate-200 ${
                    contain ? "object-contain" : "object-cover"
                }`}
            />
        </div>
    );
}

export default function ProductViewModal({
    product,
    onClose,
    onEdit
}) {
    useEffect(() => {
        const onKeyDown = (event) => {
            if (event.key === "Escape") {
                onClose?.();
            }
        };

        const previousOverflow = document.body.style.overflow;

        document.addEventListener("keydown", onKeyDown);
        document.body.style.overflow = "hidden";

        return () => {
            document.removeEventListener("keydown", onKeyDown);
            document.body.style.overflow = previousOverflow;
        };
    }, [onClose]);

    if (!product) return null;

    const gallery = [
        {
            label: "Featured image",
            src: product.featuredimg || product.featureImage
        },
        ...(Array.isArray(product.images)
            ? product.images.map((image, index) => ({
                label: `Product image ${index + 1}`,
                src: typeof image === "string" ? image : image?.url
            }))
            : []),
    ].filter((image) => image.src);

    const making = product.making || {};
    const makingSteps = Array.isArray(making.steps) ? making.steps : [];
    const variants = Array.isArray(product.variants) ? product.variants : [];
    const colors = Array.isArray(product.colors) ? product.colors : [];
    const recipes = Array.isArray(product.recipes) ? product.recipes : [];
    const faqs = Array.isArray(product.faqs) ? product.faqs : [];
    const seo = product.seo || {};
    const active = isActive(product.status);

    return (
        <div
            className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/60 backdrop-blur-sm sm:items-center sm:p-4"
            onMouseDown={(event) => {
                if (event.target === event.currentTarget) {
                    onClose?.();
                }
            }}
        >
            <div
                role="dialog"
                aria-modal="true"
                aria-label="Product details"
                className="flex max-h-[95vh] w-full max-w-3xl flex-col overflow-hidden rounded-t-3xl bg-white shadow-2xl sm:rounded-3xl"
            >
                <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 sm:px-6">
                    <div className="min-w-0">
                        <h2 className="text-lg font-bold text-slate-900">
                            Product details
                        </h2>
                        <p className="truncate text-sm text-slate-500">
                            {product.slug || "—"}
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Close details"
                        className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
                    >
                        <X size={20} />
                    </button>
                </div>

                <div className="flex-1 space-y-4 overflow-y-auto p-5 sm:p-6">
                    <section className="space-y-2">
                        <div className="flex flex-wrap items-center gap-2">
                            <h3 className="text-xl font-bold text-slate-900">
                                {product.name || "Untitled product"}
                            </h3>

                            <span
                                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ${
                                    active
                                        ? "bg-emerald-50 text-emerald-700"
                                        : "bg-slate-100 text-slate-500"
                                }`}
                            >
                                {active
                                    ? <CheckCircle2 size={13} />
                                    : <XCircle size={13} />}
                                {active ? "Active" : "Inactive"}
                            </span>
                        </div>

                        <p className="text-xs font-medium text-slate-400">
                            {getCategoryName(product)}
                        </p>

                        {product.title && (
                            <p className="text-sm font-semibold text-slate-700">
                                {product.title}
                            </p>
                        )}

                        {product.description && (
                            <p className="whitespace-pre-wrap text-sm text-slate-500">
                                {product.description}
                            </p>
                        )}
                    </section>

                    {gallery.length > 0 ? (
                        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                            {gallery.map((image, index) => (
                                <ImageTile
                                    key={`${image.label}-${index}`}
                                    src={image.src}
                                    alt={`${product.name || "Product"} ${image.label}`}
                                    label={image.label}
                                />
                            ))}
                        </div>
                    ) : (
                        <div className="flex h-28 items-center justify-center rounded-xl bg-slate-50 text-slate-300">
                            <ImageIcon size={30} />
                        </div>
                    )}

                    <DetailSection title="Basic information">
                        <InfoRow label="Product ID" value={product.id || product._id} />
                        <InfoRow label="Name" value={product.name} />
                        <InfoRow label="Title" value={product.title} />
                        <InfoRow label="Slug" value={product.slug} />
                        <InfoRow label="SKU" value={product.sku} />
                        <InfoRow label="Category" value={getCategoryName(product)} />
                        <InfoRow label="Category ID" value={product.categoryId} />
                        <InfoRow label="Brand" value={product.brand?.name || "—"} />
                        <InfoRow label="Brand ID" value={product.brandId} />
                    </DetailSection>

                    <DetailSection title="Dimensions and tax">
                        <InfoRow label="Weight" value={product.weight} />
                        <InfoRow label="Length" value={product.length} />
                        <InfoRow label="Breadth" value={product.breadth} />
                        <InfoRow label="Height" value={product.height} />
                        <InfoRow label="HSN code" value={product.hsnCode} />
                        <InfoRow label="Tax rate" value={product.taxRate} />
                    </DetailSection>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <DetailSection title="Flavour">
                            {product.flavour?.name || product.flavour?.des ? (
                                <>
                                    <p className="font-medium text-slate-800">
                                        {product.flavour.name || "—"}
                                    </p>
                                    <p className="mt-1 text-slate-500">
                                        {product.flavour.des || "—"}
                                    </p>
                                </>
                            ) : "—"}
                        </DetailSection>

                        <DetailSection title="Serving instructions">
                            {product.serve || "—"}
                        </DetailSection>

                        <DetailSection title="Spirits">
                            <Chips items={product.spirits} />
                        </DetailSection>

                        <DetailSection title="Pairs well with">
                            <Chips items={product.pairs} />
                        </DetailSection>

                        <DetailSection title="Colors">
                            <ColorsList colors={colors} />
                        </DetailSection>

                        <DetailSection title="Nutrition">
                            <PairRows rows={product.nutrition} />
                        </DetailSection>
                    </div>

                    <DetailSection title="Product benefits and information">
                        <p className="mb-2 font-medium text-slate-800">Key benefits</p>
                        <Chips items={product.keyBenefits} />

                        <p className="mb-2 mt-4 font-medium text-slate-800">Why choose us</p>
                        <Chips items={product.whychooseus} />

                        <p className="mb-2 mt-4 font-medium text-slate-800">Who should use</p>
                        <Chips items={product.whoShouldUse} />

                        <p className="mb-2 mt-4 font-medium text-slate-800">How to use</p>
                        <Chips items={product.howToUse} />

                        <p className="mb-2 mt-4 font-medium text-slate-800">What to avoid</p>
                        <Chips items={product.whatToAvoid} />

                        <p className="mb-2 mt-4 font-medium text-slate-800">Safety information</p>
                        <Chips items={product.safetyInformation} />
                    </DetailSection>

                    <DetailSection title="Product flags">
                        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                            {[
                                ["Featured", product.isFeatured],
                                ["Trending", product.isTrending],
                                ["Popular", product.isPopular],
                                ["Top rated", product.isTopRated],
                                ["Recent", product.isRecent],
                                ["Combo", product.isCombo]
                            ].map(([label, value]) => (
                                <div
                                    key={label}
                                    className="flex items-center gap-2 rounded-lg bg-white p-2 ring-1 ring-slate-200"
                                >
                                    {value
                                        ? <CheckCircle2 size={15} className="text-emerald-600" />
                                        : <XCircle size={15} className="text-slate-400" />}
                                    <span className="text-xs font-medium text-slate-700">
                                        {label}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </DetailSection>

                    <DetailSection title="Variants">
                        {variants.length ? (
                            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                {variants.map((variant, index) => (
                                    <div
                                        key={`${variant.name || "variant"}-${index}`}
                                        className="rounded-xl bg-white p-3 ring-1 ring-slate-200"
                                    >
                                        <div className="flex gap-3">
                                            <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-slate-100">
                                                {variant.image ? (
                                                    <img
                                                        src={variant.image}
                                                        alt={variant.flavour || "Variant"}
                                                        className="h-full w-full object-cover"
                                                    />
                                                ) : (
                                                    <ImageIcon size={18} className="text-slate-400" />
                                                )}
                                            </div>

                                            <div className="min-w-0 flex-1">
                                                <p className="font-medium text-slate-800">
                                                    {variant.flavour || `Variant ${index + 1}`}
                                                </p>
                                                <p className="mt-1 text-xs text-slate-500">
                                                    Size: {variant.size || "—"}
                                                </p>
                                                <div className="mt-2 grid grid-cols-2 gap-x-3 gap-y-1 text-xs text-slate-600">
                                                    <span>Price: {variant.price ?? "—"}</span>
                                                    <span>Discounted price: {variant.discountedPrice ?? "—"}</span>
                                                    <span>Stock: {variant.stockQuantity ?? "—"}</span>
                                                </div>
                                            </div>
                                        </div>

                                        <VariantImage
                                            src={variant.banners}
                                            alt={`${variant.name || "Variant"} banner`}
                                            label="Banner"
                                        />

                                        <VariantImage
                                            src={variant.label}
                                            alt={`${variant.name || "Variant"} label`}
                                            label="Label"
                                            contain
                                        />
                                    </div>
                                ))}
                            </div>
                        ) : "—"}
                    </DetailSection>

                    <DetailSection title="Making instructions">
                        {making.description && (
                            <p className="mb-3 whitespace-pre-wrap text-slate-700">
                                {making.description}
                            </p>
                        )}

                        {makingSteps.length ? (
                            <div className="space-y-3">
                                {makingSteps.map((step, index) => (
                                    <div
                                        key={`${step.step ?? index}-${index}`}
                                        className="flex flex-col gap-3 rounded-xl bg-white p-3 ring-1 ring-slate-200 sm:flex-row"
                                    >
                                        {step.image && (
                                            <img
                                                src={step.image}
                                                alt={`Making step ${step.step || index + 1}`}
                                                className="h-28 w-full rounded-lg object-cover sm:w-28"
                                            />
                                        )}

                                        <div className="flex-1">
                                            <p className="font-semibold text-slate-800">
                                                Step {step.step || index + 1}
                                            </p>
                                            <p className="mt-1 whitespace-pre-wrap text-slate-600">
                                                {step.description || "No description provided."}
                                            </p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : !making.description ? "No making instructions added." : null}
                    </DetailSection>

                    <DetailSection title="FAQs">
                        {faqs.length ? (
                            <div className="space-y-3">
                                {faqs.map((faq, index) => (
                                    <div key={faq.id || faq._id || index}>
                                        <p className="font-medium text-slate-800">
                                            {faq.question || faq.questions || "Question"}
                                        </p>
                                        <p className="mt-0.5 whitespace-pre-wrap text-slate-600">
                                            {faq.answer || "—"}
                                        </p>
                                    </div>
                                ))}
                            </div>
                        ) : "No FAQs yet."}
                    </DetailSection>

                    {recipes.length > 0 && (
                        <DetailSection title="Recipes">
                            <div className="space-y-2">
                                {recipes.map((recipe, index) => {
                                    const label =
                                        typeof recipe === "string"
                                            ? recipe
                                            : recipe?.name ||
                                            recipe?.title ||
                                            recipe?._id ||
                                            recipe?.id;

                                    return (
                                        <div
                                            key={`${label || "recipe"}-${index}`}
                                            className="flex items-start gap-2"
                                        >
                                            <BookOpen size={16} className="mt-0.5 shrink-0 text-slate-400" />
                                            <span className="break-all text-slate-700">
                                                {label || "Recipe"}
                                            </span>
                                        </div>
                                    );
                                })}
                            </div>
                        </DetailSection>
                    )}

                    <DetailSection title="SEO">
                        <InfoRow label="Meta title" value={seo.metaTitle} />
                        <InfoRow label="Meta description" value={seo.metaDescription} />
                        <InfoRow label="Canonical URL" value={seo.canonicalUrl} />
                        <InfoRow label="OG title" value={seo.ogTitle} />
                        <InfoRow label="OG description" value={seo.ogDescription} />
                        <InfoRow label="OG image" value={seo.ogImage} />
                        <InfoRow label="Twitter title" value={seo.twitterTitle} />
                        <InfoRow label="Twitter description" value={seo.twitterDescription} />
                        <InfoRow label="Twitter image" value={seo.twitterImage} />
                        <InfoRow label="Facebook title" value={seo.facebookTitle} />
                        <InfoRow label="Facebook description" value={seo.facebookDescription} />
                        <InfoRow label="Facebook image" value={seo.facebookImage} />

                        <div className="mt-3">
                            <p className="mb-2 font-medium text-slate-800">Keywords</p>
                            <Chips items={seo.keywords} />
                        </div>
                    </DetailSection>

                    <DetailSection title="Other information">
                        <InfoRow label="Created at" value={product.createdAt ? new Date(product.createdAt).toLocaleString("en-IN") : "—"} />
                        <InfoRow label="View count" value={product.viewCount} />
                        <InfoRow label="Tags" value={Array.isArray(product.tags) ? product.tags.join(", ") : "—"} />
                    </DetailSection>
                </div>

                <div className="border-t border-slate-100 bg-slate-50 px-5 py-4 sm:px-6">
                    <button
                        type="button"
                        onClick={onEdit}
                        className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-700"
                    >
                        <Pencil size={16} />
                        Edit product
                    </button>
                </div>
            </div>
        </div>
    );
}
