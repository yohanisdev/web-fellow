"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import type { BsSubtopic } from "@/lib/bs-study";

interface BsCard {
  id: string;
  header: string;
  imageUrl: string;
  description: string;
  subtopics: BsSubtopic[];
  isPublished: boolean;
  createdAt: string;
  updatedAt: string;
}

type TopicDraft = BsSubtopic & { key: string };
const emptyTopics = (): TopicDraft[] => [];
const inputClass = "mt-1.5 w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm font-normal text-slate-900 outline-none focus:border-fellowship-blue focus:ring-2 focus:ring-blue-100";
const buttonClass = "rounded-xl border border-slate-300 px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2";

function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => typeof reader.result === "string" ? resolve(reader.result) : reject(new Error("Could not read the selected image."));
    reader.onerror = () => reject(new Error("Could not read the selected image."));
    reader.readAsDataURL(file);
  });
}

export default function ManageBsPage() {
  const router = useRouter();
  const [cards, setCards] = useState<BsCard[]>([]);
  const [header, setHeader] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [description, setDescription] = useState("");
  const [subtopics, setSubtopics] = useState<TopicDraft[]>(emptyTopics);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function fetchCards() {
    try {
      const response = await fetch("/api/bs-study?all=true", { cache: "no-store" });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not load BS Study cards.");
      setCards(data);
      setError("");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not load BS Study cards.");
    } finally { setLoading(false); }
  }

  useEffect(() => { void fetchCards(); }, []);

  function resetForm() {
    setHeader(""); setImageUrl(""); setDescription(""); setSubtopics(emptyTopics()); setEditingId(null);
    const input = document.getElementById("bs-image") as HTMLInputElement | null;
    if (input) input.value = "";
  }

  async function chooseImage(file?: File) {
    if (!file) return;
    const allowed = ["image/jpeg", "image/png", "image/webp", "image/gif"];
    if (!allowed.includes(file.type) || file.size > 3 * 1024 * 1024) {
      setError("Choose a JPG, PNG, WebP, or GIF image up to 3 MB.");
      return;
    }
    try { setImageUrl(await fileToDataUrl(file)); setError(""); }
    catch (cause) { setError(cause instanceof Error ? cause.message : "Could not read the image."); }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setSaving(true); setError(""); setMessage("");
    if (!imageUrl) { setError("Choose an image before saving the card."); setSaving(false); return; }
    try {
      const response = await fetch(editingId ? `/api/bs-study/${editingId}` : "/api/bs-study", {
        method: editingId ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ header, imageUrl, description, subtopics: subtopics.map(({ title, url, linkLabel }) => ({ title, url, linkLabel })) }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not save the study card.");
      setMessage(editingId ? "Study card updated." : "Study card published.");
      resetForm(); await fetchCards();
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Could not save the study card."); }
    finally { setSaving(false); }
  }

  function editCard(card: BsCard) {
    setEditingId(card.id); setHeader(card.header); setImageUrl(card.imageUrl); setDescription(card.description);
    setSubtopics(card.subtopics.map((topic) => ({ ...topic, key: crypto.randomUUID() })));
    setMessage(""); setError(""); window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function updateTopic(index: number, field: keyof BsSubtopic, value: string) {
    setSubtopics((current) => current.map((item, i) => i === index ? { ...item, [field]: value } : item));
  }

  async function togglePublished(card: BsCard) {
    setError(""); setMessage("");
    try {
      const response = await fetch(`/api/bs-study/${card.id}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ isPublished: !card.isPublished }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not change publication status.");
      setMessage(data.isPublished ? "Study card published." : "Study card hidden."); await fetchCards();
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Could not change publication status."); }
  }

  async function deleteCard(card: BsCard) {
    if (!window.confirm(`Permanently delete “${card.header}”? This also removes its stored image.`)) return;
    setError(""); setMessage("");
    try {
      const response = await fetch(`/api/bs-study/${card.id}`, { method: "DELETE" });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not delete the study card.");
      if (editingId === card.id) resetForm();
      setMessage("Study card deleted."); await fetchCards();
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Could not delete the study card."); }
  }

  return (
    <main className="mx-auto min-h-screen max-w-5xl px-4 py-10 sm:px-6">
      <header className="mb-7 border-b border-slate-200 pb-5">
        <button type="button" onClick={() => router.push("/admin/dashboard")} className="mb-2 block text-xs font-bold text-slate-500 hover:text-slate-900">← Back to Dashboard</button>
        <h1 className="text-2xl font-black tracking-tight text-slate-900">Manage-BS</h1>
        <p className="mt-1 text-sm text-slate-500">Create and manage BS Study cards shown below Announcements.</p>
      </header>

      {message && <p role="status" className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm font-semibold text-emerald-800">{message}</p>}
      {error && <p role="alert" className="mb-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm font-semibold text-red-700">{error}</p>}

      <form onSubmit={handleSubmit} className="mb-9 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <h2 className="mb-5 text-lg font-bold text-slate-900">{editingId ? "Edit study card" : "Create a BS Study card"}</h2>
        <div className="space-y-5">
          <label className="block text-xs font-bold text-slate-700">Header
            <input required maxLength={160} value={header} onChange={(event) => setHeader(event.target.value)} placeholder="Study card heading" className={inputClass} />
          </label>

          <div>
            <label htmlFor="bs-image" className="block text-xs font-bold text-slate-700">Image Upload</label>
            <input id="bs-image" type="file" accept="image/jpeg,image/png,image/webp,image/gif" onChange={(event) => void chooseImage(event.target.files?.[0])} className="mt-1.5 block w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 file:mr-3 file:rounded-lg file:border-0 file:bg-slate-100 file:px-3 file:py-2 file:text-xs file:font-bold" />
            <p className="mt-1 text-xs text-slate-500">JPG, PNG, WebP, or GIF; maximum 3 MB. Images are stored with the card in the database.</p>
            {imageUrl && <div className="mt-3 max-w-sm overflow-hidden rounded-xl border border-slate-200 bg-slate-100"><img src={imageUrl} alt="Selected study card preview" className="aspect-[16/10] w-full object-cover" /><p className="px-3 py-2 text-xs font-semibold text-slate-600">Image preview · choose another file to replace</p></div>}
          </div>

          <label className="block text-xs font-bold text-slate-700">Description
            <textarea required maxLength={10000} rows={5} value={description} onChange={(event) => setDescription(event.target.value)} placeholder="Write a short description of this study material" className={inputClass} />
          </label>

          <fieldset className="space-y-3">
            <legend className="mb-2 text-xs font-bold text-slate-700">Subtopics</legend>
            {subtopics.map((topic, index) => <div key={topic.key} className="rounded-xl border border-slate-200 bg-slate-50 p-4">
              <div className="mb-3 flex items-center justify-between gap-3">
                <span className="text-xs font-bold text-slate-700">Subtopic {index + 1}</span>
                <div className="flex gap-2">
                  <button type="button" disabled={index === 0} aria-label={`Move subtopic ${index + 1} up`} onClick={() => setSubtopics((current) => { const next = [...current]; [next[index - 1], next[index]] = [next[index], next[index - 1]]; return next; })} className={`${buttonClass} disabled:opacity-40`}>↑</button>
                  <button type="button" disabled={index === subtopics.length - 1} aria-label={`Move subtopic ${index + 1} down`} onClick={() => setSubtopics((current) => { const next = [...current]; [next[index + 1], next[index]] = [next[index], next[index + 1]]; return next; })} className={`${buttonClass} disabled:opacity-40`}>↓</button>
                  <button type="button" onClick={() => setSubtopics((current) => current.filter((_, i) => i !== index))} className="rounded-xl border border-red-200 px-3 py-2 text-xs font-bold text-red-700 hover:bg-red-50">Remove</button>
                </div>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="text-xs font-semibold text-slate-600">Title<input required maxLength={160} value={topic.title} onChange={(event) => updateTopic(index, "title", event.target.value)} className={inputClass} placeholder="Subtopic title" /></label>
                <label className="text-xs font-semibold text-slate-600">Optional URL<input type="url" maxLength={2048} value={topic.url} onChange={(event) => updateTopic(index, "url", event.target.value)} className={inputClass} placeholder="https://example.com" /></label>
                <label className="text-xs font-semibold text-slate-600 sm:col-span-2">Optional link label<input maxLength={120} value={topic.linkLabel} onChange={(event) => updateTopic(index, "linkLabel", event.target.value)} className={inputClass} placeholder="Visible text for the link (defaults to the title)" /></label>
              </div>
            </div>)}
            <button type="button" onClick={() => setSubtopics((current) => [...current, { key: crypto.randomUUID(), title: "", url: "", linkLabel: "" }])} className={buttonClass}>+ Add Subtopic</button>
          </fieldset>
        </div>

        <div className="mt-6 flex flex-wrap gap-3">
          <button disabled={saving} type="submit" className="rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-bold text-white hover:bg-slate-800 disabled:opacity-50">{saving ? "Saving…" : editingId ? "Save Changes" : "Publish"}</button>
          {editingId && <button type="button" onClick={resetForm} className={buttonClass}>Cancel edit</button>}
        </div>
      </form>

      <section aria-labelledby="bs-cards-heading">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
          <div><h2 id="bs-cards-heading" className="text-lg font-bold text-slate-900">All BS Study cards</h2><p className="text-sm text-slate-500">Published and hidden cards, newest updates first.</p></div>
          <button type="button" onClick={() => void fetchCards()} className={buttonClass}>Refresh list</button>
        </div>
        {loading ? <p role="status" className="rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-600">Loading study cards…</p>
          : cards.length === 0 ? <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-600">No BS Study cards yet. Create one using the form above.</div>
          : <div className="space-y-3">{cards.map((card) => <article key={card.id} className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center">
            <img src={card.imageUrl} alt="" className="h-24 w-full rounded-xl bg-slate-100 object-cover sm:w-36" />
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2"><h3 className="break-words font-bold text-slate-900">{card.header}</h3><span className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${card.isPublished ? "bg-emerald-50 text-emerald-800" : "bg-slate-100 text-slate-600"}`}>{card.isPublished ? "Published" : "Hidden"}</span></div>
              <p className="mt-1 line-clamp-2 text-sm text-slate-600">{card.description}</p>
              <time dateTime={card.updatedAt} className="mt-2 block text-xs text-slate-500">Updated {new Date(card.updatedAt).toLocaleString()}</time>
            </div>
            <div className="flex flex-wrap gap-2 sm:justify-end">
              <button type="button" onClick={() => editCard(card)} className={buttonClass}>Edit</button>
              <button type="button" onClick={() => void togglePublished(card)} className={buttonClass}>{card.isPublished ? "Hide" : "Publish"}</button>
              <button type="button" onClick={() => void deleteCard(card)} className="rounded-xl border border-red-200 px-3 py-2 text-xs font-bold text-red-700 hover:bg-red-50">Delete</button>
            </div>
          </article>)}</div>}
      </section>
    </main>
  );
}
