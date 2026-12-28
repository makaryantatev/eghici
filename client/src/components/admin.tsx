// client/src/components/admin.tsx
import { useEffect, useState } from "react";
import type { Product } from "../../types.ts";
import { authRequest } from "../../lib/api.ts";

interface VariantInput {
  color: string;
  size: string;
  stock: string;
}

const API = `${import.meta.env.VITE_API_URL ?? "http://localhost:4000"}/api/products`;;

// Թույլատրելի կատեգորիաները։ Նոր կատեգորիա ավելացնելու համար ավելացրեք այստեղ։
const CATEGORIES = ["Մանկական", "Մեծական"];

function Admin() {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [galleryImages, setGalleryImages] = useState<string[]>([]);
  const [categoryName, setCategoryName] = useState("");
  const [discountPercent, setDiscountPercent] = useState("");
  const [showDiscount, setShowDiscount] = useState(false);
  const [showColor, setShowColor] = useState(false);
  const [showSize, setShowSize] = useState(false);
  const [variants, setVariants] = useState<VariantInput[]>([{ color: "", size: "", stock: "" }]);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState("");
  const [editingId, setEditingId] = useState<number | null>(null);
  const [products, setProducts] = useState<Product[]>([]);

  // Ապրանքների ցանկը բեռնել (հանրային route է, token պետք չէ)
  function loadProducts() {
    fetch(API).then((res) => res.json()).then(setProducts);
  }
  useEffect(() => { loadProducts(); }, []);

  function updateVariant(index: number, field: keyof VariantInput, value: string) {
    const copy = [...variants];
    copy[index][field] = value;
    setVariants(copy);
  }
  function addVariant() {
    setVariants([...variants, { color: "", size: "", stock: "" }]);
  }

  // Նկար վերբեռնել (token-ով)
  async function uploadImage(file: File): Promise<string> {
    const fd = new FormData();
    fd.append("image", file);
    const data = await authRequest<{ url: string }>("/api/upload", {
      method: "POST",
      body: fd,
    });
    return data.url;
  }

  // Գլխավոր նկար վերբեռնել
  async function handleMainFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadImage(file);
      setImageUrl(url);
    } catch (err) {
      setMessage("Սխալ՝ " + (err as Error).message);
    } finally { setUploading(false); }
  }

  // Մի քանի լրացուցիչ նկար վերբեռնել
  async function handleGalleryFiles(e: React.ChangeEvent<HTMLInputElement>) {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    setUploading(true);
    try {
      const urls: string[] = [];
      for (const file of Array.from(files)) {
        urls.push(await uploadImage(file));
      }
      setGalleryImages((prev) => [...prev, ...urls]);
    } catch (err) {
      setMessage("Սխալ՝ " + (err as Error).message);
    } finally { setUploading(false); }
  }

  function removeGalleryImage(url: string) {
    setGalleryImages((prev) => prev.filter((u) => u !== url));
  }

  // Ֆորմը մաքրել
  function resetForm() {
    setEditingId(null);
    setName(""); setDescription(""); setPrice(""); setImageUrl("");
    setGalleryImages([]); setCategoryName(""); setDiscountPercent("");
    setShowDiscount(false); setShowColor(false); setShowSize(false);
    setVariants([{ color: "", size: "", stock: "" }]);
  }

  // Խմբագրելու ռեժիմ՝ ֆորմը լցնել ապրանքի ԲՈԼՈՐ տվյալներով
  function startEdit(p: Product) {
    setEditingId(p.id);
    setName(p.name);
    setDescription(p.description ?? "");
    setPrice(p.price);
    setImageUrl(p.imageUrl ?? "");
    setGalleryImages((p.images ?? []).map((img) => img.url));  // լրացուցիչ նկարներ
    setCategoryName(p.category?.name ?? "");                   // կատեգորիա
    setDiscountPercent(p.discountPercent?.toString() ?? "");   // զեղչ
    setShowDiscount(p.showDiscount);                           // զեղչի վանդակ
    setShowColor(p.showColor);                                 // գույնի վանդակ
    setShowSize(p.showSize);                                   // չափի վանդակ
    setVariants(
      p.variants.length
        ? p.variants.map((v) => ({
            color: v.color ?? "",
            size: v.size ?? "",
            stock: v.stock.toString(),
          }))
        : [{ color: "", size: "", stock: "" }]
    );
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  // Ջնջել (token-ով)
  async function handleDelete(id: number) {
    if (!confirm("Վստա՞հ ես, որ ուզում ես ջնջել")) return;
    try {
      await authRequest(`/api/products/${id}`, { method: "DELETE" });
      loadProducts();
      if (editingId === id) resetForm();
    } catch (err) {
      setMessage("Սխալ՝ " + (err as Error).message);
    }
  }

  // Պահել (ստեղծել կամ խմբագրել, token-ով)
  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setMessage("Ուղարկվում է...");
    try {
      await authRequest(editingId ? `/api/products/${editingId}` : "/api/products", {
        method: editingId ? "PUT" : "POST",
        body: JSON.stringify({
          name, description, price, imageUrl,
          images: galleryImages,
          categoryName, discountPercent,
          showDiscount, showColor, showSize, variants,
        }),
      });
      setMessage(editingId ? "✅ Ապրանքը խմբագրվեց!" : "✅ Ապրանքը ավելացվեց!");
      resetForm();
      loadProducts();
    } catch (err) {
      setMessage("Սխալ՝ " + (err as Error).message);
    }
  }

  return (
    <div>
      <form className="admin-form" onSubmit={handleSubmit}>
        <h2>{editingId ? "Փոփոխել ապրանք" : "Նոր ապրանք ավելացնել"}</h2>

        <label>Անուն *
          <input value={name} onChange={(e) => setName(e.target.value)} required />
        </label>
        <label>Նկարագրություն
          <textarea value={description} onChange={(e) => setDescription(e.target.value)} />
        </label>
        <label>Գին (֏) *
          <input type="number" value={price} onChange={(e) => setPrice(e.target.value)} required />
        </label>

        <label>Գլխավոր նկար
          <input type="file" accept="image/*" onChange={handleMainFile} />
        </label>
        {imageUrl && <img src={imageUrl} alt="" style={{ width: 120, height: 120, objectFit: "cover", borderRadius: 8 }} />}

        <label>Լրացուցիչ նկարներ (մի քանի)
          <input type="file" accept="image/*" multiple onChange={handleGalleryFiles} />
        </label>
        <div className="gallery-preview">
          {galleryImages.map((url) => (
            <div key={url} className="gthumb">
              <img src={url} alt="" />
              <button type="button" onClick={() => removeGalleryImage(url)}>✕</button>
            </div>
          ))}
        </div>

        <label>Կատեգորիա
          <select value={categoryName} onChange={(e) => setCategoryName(e.target.value)}>
            <option value="">— Ընտրել —</option>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
            {/* Հին ապրանքի կատեգորիա, որը ցանկում չկա, որպեսզի չկորչի խմբագրելիս */}
            {categoryName && !CATEGORIES.includes(categoryName) && (
              <option value={categoryName}>{categoryName}</option>
            )}
          </select>
        </label>
        <label>Զեղչ (%)
          <input type="number" value={discountPercent} onChange={(e) => setDiscountPercent(e.target.value)} />
        </label>

        <div className="checks">
          <label className="check"><input type="checkbox" checked={showDiscount} onChange={(e) => setShowDiscount(e.target.checked)} /> Զեղչը ցույց տալ</label>
          <label className="check"><input type="checkbox" checked={showColor} onChange={(e) => setShowColor(e.target.checked)} /> Գույնը ցույց տալ</label>
          <label className="check"><input type="checkbox" checked={showSize} onChange={(e) => setShowSize(e.target.checked)} /> Չափը ցույց տալ</label>
        </div>

        <h3>Տարբերակներ</h3>
        {variants.map((v, i) => (
          <div key={i} className="variant-row">
            <input placeholder="Գույն" value={v.color} onChange={(e) => updateVariant(i, "color", e.target.value)} />
            <input placeholder="Չափ" value={v.size} onChange={(e) => updateVariant(i, "size", e.target.value)} />
            <input placeholder="Քանակ" type="number" value={v.stock} onChange={(e) => updateVariant(i, "stock", e.target.value)} />
          </div>
        ))}
        <button type="button" className="add-btn" onClick={addVariant}>+ Ավելացնել տարբերակ</button>

        <div style={{ display: "flex", gap: 8 }}>
          <button type="submit" className="submit-btn">{editingId ? "Պահել փոփոխությունները" : "Պահել ապրանքը"}</button>
          {editingId && <button type="button" className="add-btn" onClick={resetForm}>Չեղարկել</button>}
        </div>

        {uploading && <p>Նկար(ներ)ը բեռնվում են...</p>}
        {message && <p className="form-msg">{message}</p>}
      </form>

      <h2 style={{ marginTop: 40 }}>Բոլոր ապրանքները</h2>
      <div className="admin-list">
        {products.map((p) => (
          <div key={p.id} className="admin-item">
            <img src={p.imageUrl ?? ""} alt="" />
            <span>{p.name}</span>
            <div className="admin-actions">
              <button className="add-btn" onClick={() => startEdit(p)}>Փոփոխել</button>
              <button className="del-btn" onClick={() => handleDelete(p.id)}>Ջնջել</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default Admin;