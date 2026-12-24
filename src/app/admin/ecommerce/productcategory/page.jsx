"use client";

import React, { useEffect, useState } from "react";
import { Plus, Pencil, Trash2, Image as ImageIcon, X, Loader2, FolderTree, Save, Upload, Search, Share2, Code2 } from "lucide-react";
import { toast } from "sonner";
import { ceateProductCategory, updateProductCategory, deleteProductCategory, getProductCategory } from "@/apiService/productCategory";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const CARD = "summary_large_image";
const ACCENT = "bg-teal-700 text-white hover:bg-teal-800";
const CONTROL = "w-full rounded-xl border bg-background px-3 text-sm outline-none transition focus:border-teal-600 focus:ring-4 focus:ring-teal-600/15 disabled:opacity-60";
const STEPS = [["Basic", FolderTree], ["SEO", Search], ["Social", Share2], ["Schema", Code2]];
const ROBOTS = ["index, follow", "index, nofollow", "noindex, follow", "noindex, nofollow"];
const TYPES = ["CollectionPage", "ItemList", "WebPage", "Product", "BreadcrumbList", "Custom"];

const createSeo = () => ({
  title: "", description: "", keywords: [], keywordsInput: "", canonical: "", author: "", robots: "index, follow",
  facebook: { title: "", description: "", card: CARD, url: "", image_path: "" },
  twitter: { title: "", description: "", card: CARD, redirect_url: "", image_path: "" },
  schema: { enabled: true, type: "CollectionPage", customJson: "" },
});

const createForm = () => ({ name: "", slug: "", description: "", seo: createSeo() });

const splitKeywords = (value) => (Array.isArray(value) ? value : String(value || "").split(",")).map((k) => String(k).trim()).filter(Boolean);

const normalizeSeo = (raw) => {
  let data = raw;
  if (typeof data === "string") {
    try { data = JSON.parse(data); } catch { data = {}; }
  }
  if (!data || typeof data !== "object" || Array.isArray(data)) data = {};
  const base = createSeo();
  return {
    ...base, ...data, keywordsInput: "", keywords: splitKeywords(data.keywords),
    facebook: { ...base.facebook, ...data.facebook },
    twitter: { ...base.twitter, ...data.twitter },
    schema: { ...base.schema, ...data.schema },
  };
};

const trimAll = (obj) => Object.fromEntries(Object.entries(obj).map(([k, v]) => [k, typeof v === "string" ? v.trim() : v || ""]));

const slugify = (value) => value.toLowerCase().trim().replace(/[^a-z0-9\s-]/g, "").replace(/\s+/g, "-").replace(/-+/g, "-");

const errorMessage = (error, fallback) => error?.response?.data?.message || error?.response?.data?.error || error?.response?.data?.details || error?.message || fallback;

function Field({ label, value, onChange, area, options, max, className = "", ...props }) {
  const shared = { value: value || "", onChange: (e) => onChange(e.target.value), maxLength: max, ...props };
  return (
    <div className={`space-y-2 ${className}`}>
      <div className="flex justify-between">
        <Label>{label}</Label>
        {max && <span className="text-xs text-muted-foreground">{(value || "").length}/{max}</span>}
      </div>
      {options ? (
        <select {...shared} className={`${CONTROL} h-11`}>
          {options.map((o) => <option key={o} value={o}>{o}</option>)}
        </select>
      ) : area ? (
        <textarea {...shared} className={`${CONTROL} min-h-[110px] py-3`} />
      ) : (
        <Input {...shared} className={`${CONTROL} h-11`} />
      )}
    </div>
  );
}

function Overlay({ children, z = "z-50" }) {
  return <div className={`fixed inset-0 ${z} flex items-center justify-center bg-slate-950/60 p-3 backdrop-blur-sm`}>{children}</div>;
}

export default function CategoriesPage() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [query, setQuery] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(createForm);
  const [imageFile, setImageFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [step, setStep] = useState(1);
  const [toDelete, setToDelete] = useState(null);

  const fetchCategories = async () => {
    try {
      setLoading(true);
      const response = await getProductCategory();
      const result = response?.data ?? response;
      if (result?.success === false) throw new Error(result?.message || "Failed to load categories");
      const list = Array.isArray(result?.categories) ? result.categories : [];
      setCategories(list.filter(Boolean).map((c) => ({ ...c, id: Number.isFinite(Number(c.id)) ? Number(c.id) : c.id, seo: normalizeSeo(c.seo) })));
    } catch (error) {
      console.error("Fetch categories failed:", error);
      toast.error(errorMessage(error, "Failed to load categories"));
      setCategories([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchCategories(); }, []);

  useEffect(() => () => {
    if (preview?.startsWith("blob:")) URL.revokeObjectURL(preview);
  }, [preview]);

  const set = (key, value) => setForm((p) => ({ ...p, [key]: value }));
  const setSeo = (key, value) => setForm((p) => ({ ...p, seo: { ...p.seo, [key]: value } }));
  const setNested = (group, key, value) => setForm((p) => ({ ...p, seo: { ...p.seo, [group]: { ...p.seo[group], [key]: value } } }));

  const openForm = (category = null) => {
    if (category && !category.id) return toast.error("Invalid category");
    setEditing(category);
    setForm(category ? { name: category.name || "", slug: category.slug || "", description: category.description || "", seo: normalizeSeo(category.seo) } : createForm());
    setImageFile(null);
    setPreview(category?.image || null);
    setStep(1);
    setFormOpen(true);
  };

  const closeForm = () => { if (!saving) setFormOpen(false); };

  const pickImage = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const problem = !file.type.startsWith("image/") ? "Please select a valid image" : file.size > 5 * 1024 * 1024 ? "Image must be less than 5MB" : "";
    if (problem) {
      event.target.value = "";
      return toast.error(problem);
    }
    setImageFile(file);
    setPreview(URL.createObjectURL(file));
  };

  const addKeyword = () => setForm((p) => {
    const merged = [...p.seo.keywords];
    splitKeywords(p.seo.keywordsInput).forEach((k) => {
      if (!merged.some((m) => m.toLowerCase() === k.toLowerCase())) merged.push(k);
    });
    return { ...p, seo: { ...p.seo, keywords: merged, keywordsInput: "" } };
  });

  const save = async () => {
    if (saving) return;
    const name = form.name.trim();
    const slug = form.slug.trim();
    if (!name) return toast.error("Category name is required");
    if (!slug) return toast.error("Slug is required");
    const { keywordsInput, facebook, twitter, schema, keywords, ...rest } = form.seo;
    const basic = trimAll({ title: rest.title, description: rest.description, canonical: rest.canonical, author: rest.author });
    const seo = {
      ...basic,
      keywords: splitKeywords(keywords),
      robots: rest.robots || "index, follow",
      facebook: { ...trimAll(facebook), card: facebook.card || CARD },
      twitter: { ...trimAll(twitter), card: twitter.card || CARD },
      schema: { enabled: Boolean(schema.enabled), type: schema.type || "CollectionPage", customJson: schema.customJson?.trim() || "" },
    };
    if (seo.schema.customJson) {
      try { JSON.parse(seo.schema.customJson); } catch {
        setStep(4);
        return toast.error("Please enter valid JSON-LD JSON");
      }
    }
    const fallback = editing ? "Failed to update category" : "Failed to create category";
    try {
      setSaving(true);
      const body = new FormData();
      body.append("name", name);
      body.append("slug", slug);
      body.append("description", form.description.trim());
      body.append("seo", JSON.stringify(seo));
      if (imageFile) body.append("image", imageFile);
      const response = editing ? await updateProductCategory(Number(editing.id), body) : await ceateProductCategory(body);
      const result = response?.data ?? response;
      if (result?.success === false) throw new Error(result?.message || fallback);
      toast.success(editing ? "Category updated successfully" : "Category created successfully");
      setFormOpen(false);
      await fetchCategories();
    } catch (error) {
      console.error("Save category failed:", error);
      toast.error(errorMessage(error, fallback));
    } finally {
      setSaving(false);
    }
  };

  const remove = async () => {
    if (saving) return;
    if (!toDelete?.id) return toast.error("Invalid category");
    try {
      setSaving(true);
      const response = await deleteProductCategory(Number(toDelete.id));
      if (response == null || response.success === false || response.data?.success === false) {
        throw new Error(response?.message || response?.data?.message || response?.data?.error || "Failed to delete category");
      }
      toast.success("Category deleted successfully");
      setToDelete(null);
      await fetchCategories();
    } catch (error) {
      console.error("Delete category failed:", error);
      toast.error(errorMessage(error, "Failed to delete category"));
    } finally {
      setSaving(false);
    }
  };

  const term = query.trim().toLowerCase();
  const visible = categories.filter((c) => `${c.name} ${c.slug}`.toLowerCase().includes(term));
  const spinner = <Loader2 size={18} className="animate-spin" />;

  return (
    <div className="min-h-screen bg-muted/30 p-4 md:p-8">
      <div className="mx-auto max-w-6xl space-y-6">
        <header className="flex flex-col gap-5 rounded-3xl bg-gradient-to-br from-teal-900 to-teal-700 p-6 text-white shadow-lg sm:flex-row sm:items-center sm:justify-between md:p-8">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Categories</h1>
            <p className="mt-1 text-sm text-teal-100">
              {loading ? "Loading your catalogue" : `${categories.length} ${categories.length === 1 ? "category" : "categories"} in your store`}
            </p>
          </div>
          <Button onClick={() => openForm()} disabled={saving} className="h-11 gap-2 rounded-xl bg-white px-5 text-teal-900 hover:bg-teal-50">
            <Plus size={18} /> Add category
          </Button>
        </header>

        <div className="relative max-w-sm">
          <Search size={16} className="absolute left-3 top-3.5 text-muted-foreground" />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search by name or slug" aria-label="Search categories" className={`${CONTROL} h-11 pl-9`} />
        </div>

        {loading ? (
          <div className="flex h-48 items-center justify-center gap-2 text-muted-foreground">{spinner} Loading categories...</div>
        ) : !visible.length ? (
          <div className="flex h-56 flex-col items-center justify-center gap-3 rounded-3xl border-2 border-dashed text-muted-foreground">
            <FolderTree size={32} />
            <p>{term ? "No category matches your search." : "No categories yet. Add your first one."}</p>
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {visible.map((c) => (
              <article key={c.id} className="overflow-hidden rounded-2xl border bg-card transition hover:border-teal-600 hover:shadow-xl">
                <div className="flex h-40 items-center justify-center bg-teal-600/10">
                  {c.image ? <img src={c.image} alt={c.name || "Category"} className="h-full w-full object-cover" /> : <ImageIcon size={32} className="text-teal-700" />}
                </div>
                <div className="space-y-3 p-4">
                  <div>
                    <h2 className="truncate text-lg font-semibold">{c.name || "Unnamed category"}</h2>
                    <p className="truncate text-sm text-muted-foreground">/{c.slug}</p>
                  </div>
                  <div className="flex items-center justify-between border-t pt-3">
                    <span className="text-xs text-muted-foreground">{c.createdAt ? new Date(c.createdAt).toLocaleDateString() : "-"}</span>
                    <div className="flex gap-2">
                      <Button variant="outline" size="icon" className="rounded-xl" onClick={() => openForm(c)} disabled={saving} aria-label="Edit category"><Pencil size={16} /></Button>
                      <Button variant="outline" size="icon" className="rounded-xl text-destructive hover:bg-destructive/10 hover:text-destructive" onClick={() => setToDelete(c)} disabled={saving} aria-label="Delete category"><Trash2 size={16} /></Button>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>

      {formOpen && (
        <Overlay>
          <div className="flex max-h-[94vh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl border bg-background shadow-2xl">
            <div className="flex items-center justify-between px-6 py-4">
              <h2 className="text-xl font-semibold">{editing ? "Edit category" : "Add category"}</h2>
              <Button variant="ghost" size="icon" onClick={closeForm} disabled={saving} aria-label="Close"><X size={18} /></Button>
            </div>

            <nav className="mx-4 flex shrink-0 gap-1 overflow-x-auto rounded-2xl bg-muted p-1">
              {STEPS.map(([label, Icon], i) => (
                <button key={label} type="button" onClick={() => setStep(i + 1)} disabled={saving} className={`flex flex-1 items-center justify-center gap-2 rounded-xl px-3 py-2 text-sm font-medium transition ${step === i + 1 ? "bg-background text-teal-700 shadow" : "text-muted-foreground"}`}>
                  <Icon size={15} /> {label}
                </button>
              ))}
            </nav>

            <div className="min-h-0 flex-1 space-y-5 overflow-y-auto p-6">
              {step === 1 && (
                <>
                  <div className="grid gap-5 md:grid-cols-2">
                    <Field label="Category name" value={form.name} onChange={(v) => setForm((p) => ({ ...p, name: v, slug: editing ? p.slug : slugify(v) }))} placeholder="e.g. Pre-Workout" disabled={saving} />
                    <Field label="Slug (must be unique)" value={form.slug} onChange={(v) => set("slug", slugify(v))} placeholder="pre-workout" disabled={saving} />
                  </div>
                  <Field area label="Description" value={form.description} onChange={(v) => set("description", v)} placeholder="Describe this category" disabled={saving} />
                  {preview ? (
                    <div className="relative">
                      <img src={preview} alt="Category preview" className="h-52 w-full rounded-2xl object-cover" />
                      <button type="button" disabled={saving} onClick={() => { setImageFile(null); setPreview(null); }} aria-label="Remove image" className="absolute right-3 top-3 rounded-full bg-black/70 p-2 text-white"><X size={16} /></button>
                    </div>
                  ) : (
                    <label className="flex cursor-pointer flex-col items-center gap-2 rounded-2xl border-2 border-dashed py-10 transition hover:border-teal-600 hover:bg-teal-600/5">
                      <Upload size={28} className="text-teal-700" />
                      <span className="text-sm font-medium">Upload category image</span>
                      <span className="text-xs text-muted-foreground">PNG, JPG or WEBP, up to 5MB</span>
                      <input type="file" accept="image/*" className="sr-only" onChange={pickImage} disabled={saving} />
                    </label>
                  )}
                </>
              )}

              {step === 2 && (
                <>
                  <Field label="SEO title" max={60} value={form.seo.title} onChange={(v) => setSeo("title", v)} placeholder="Best Pre-Workout Supplements | Your Store" disabled={saving} />
                  <Field area label="Meta description" max={160} value={form.seo.description} onChange={(v) => setSeo("description", v)} disabled={saving} />
                  <Field label="Keywords (press Enter or comma)" value={form.seo.keywordsInput} onChange={(v) => setSeo("keywordsInput", v)} onBlur={addKeyword} onKeyDown={(e) => { if (e.key === "Enter" || e.key === ",") { e.preventDefault(); addKeyword(); } }} disabled={saving} />
                  <div className="flex flex-wrap gap-2">
                    {form.seo.keywords.map((k, i) => (
                      <span key={`${k}-${i}`} className="flex items-center gap-2 rounded-full bg-teal-600/10 px-3 py-1 text-sm">
                        {k}
                        <button type="button" onClick={() => setSeo("keywords", form.seo.keywords.filter((x) => x !== k))} aria-label={`Remove ${k}`}><X size={13} /></button>
                      </span>
                    ))}
                  </div>
                  <div className="grid gap-5 md:grid-cols-2">
                    <Field label="Canonical URL" value={form.seo.canonical} onChange={(v) => setSeo("canonical", v)} disabled={saving} />
                    <Field label="Author" value={form.seo.author} onChange={(v) => setSeo("author", v)} disabled={saving} />
                  </div>
                  <Field label="Robots" options={ROBOTS} value={form.seo.robots} onChange={(v) => setSeo("robots", v)} disabled={saving} />
                </>
              )}

              {step === 3 && [["facebook", "Facebook", "url", "Facebook URL"], ["twitter", "Twitter / X", "redirect_url", "Redirect URL"]].map(([group, name, urlKey, urlLabel]) => (
                <section key={group} className="grid gap-5 rounded-2xl border p-5 md:grid-cols-2">
                  <h3 className="font-semibold md:col-span-2">{name}</h3>
                  <Field className="md:col-span-2" label="Title" value={form.seo[group].title} onChange={(v) => setNested(group, "title", v)} disabled={saving} />
                  <Field area className="md:col-span-2" label="Description" value={form.seo[group].description} onChange={(v) => setNested(group, "description", v)} disabled={saving} />
                  <Field label="Card type" options={["summary", CARD]} value={form.seo[group].card} onChange={(v) => setNested(group, "card", v)} disabled={saving} />
                  <Field label={urlLabel} value={form.seo[group][urlKey]} onChange={(v) => setNested(group, urlKey, v)} disabled={saving} />
                  <Field className="md:col-span-2" label="Image path" value={form.seo[group].image_path} onChange={(v) => setNested(group, "image_path", v)} disabled={saving} />
                </section>
              ))}

              {step === 4 && (
                <>
                  <label className="flex items-center justify-between rounded-2xl border p-5">
                    <span className="font-medium">Enable JSON-LD schema</span>
                    <input type="checkbox" className="h-5 w-5 accent-teal-700" checked={Boolean(form.seo.schema.enabled)} onChange={(e) => setNested("schema", "enabled", e.target.checked)} disabled={saving} />
                  </label>
                  {form.seo.schema.enabled && (
                    <>
                      <Field label="Schema type" options={TYPES} value={form.seo.schema.type} onChange={(v) => setNested("schema", "type", v)} disabled={saving} />
                      <Field area label="Custom JSON-LD (optional)" value={form.seo.schema.customJson} onChange={(v) => setNested("schema", "customJson", v)} placeholder={'{ "@context": "https://schema.org", "@type": "CollectionPage" }'} disabled={saving} />
                    </>
                  )}
                </>
              )}
            </div>

            <div className="flex justify-between border-t px-6 py-4">
              <Button variant="outline" className="rounded-xl" onClick={closeForm} disabled={saving}>Cancel</Button>
              <div className="flex gap-2">
                {step > 1 && <Button variant="outline" className="rounded-xl" onClick={() => setStep(step - 1)} disabled={saving}>Previous</Button>}
                {step < 4 && <Button variant="outline" className="rounded-xl" onClick={() => setStep(step + 1)} disabled={saving}>Next</Button>}
                <Button className={`gap-2 rounded-xl ${ACCENT}`} onClick={save} disabled={saving}>
                  {saving ? spinner : <Save size={17} />}
                  {editing ? "Update category" : "Create category"}
                </Button>
              </div>
            </div>
          </div>
        </Overlay>
      )}

      {toDelete && (
        <Overlay z="z-[60]">
          <div className="w-full max-w-md rounded-3xl border bg-background p-6 shadow-2xl">
            <h2 className="text-lg font-semibold">Delete category?</h2>
            <p className="mt-2 text-sm text-muted-foreground">Are you sure you want to delete <strong>{toDelete.name || "this category"}</strong>?</p>
            <div className="mt-6 flex justify-end gap-2">
              <Button variant="outline" className="rounded-xl" onClick={() => setToDelete(null)} disabled={saving}>Cancel</Button>
              <Button variant="destructive" className="gap-2 rounded-xl" onClick={remove} disabled={saving}>
                {saving ? spinner : <Trash2 size={16} />} Delete
              </Button>
            </div>
          </div>
        </Overlay>
      )}
    </div>
  );
}