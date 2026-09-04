import { useMemo, useRef, useState } from "react";
import { useApp } from "./store";
import { IMG } from "./data";
import { Ic } from "./icons";
import { Modal } from "./ui";

export type MediaItem = { id: string; src: string; w: number; h: number; kb: number; name: string; date: string };
const BUDGET_KB = 4096;

function loadMedia(): MediaItem[] {
  try {
    return JSON.parse(localStorage.getItem("figgy:media") || "[]");
  } catch {
    return [];
  }
}
function saveMedia(list: MediaItem[]): boolean {
  try {
    localStorage.setItem("figgy:media", JSON.stringify(list));
    return true;
  } catch {
    return false;
  }
}
export function mediaUsedKb(): number {
  return loadMedia().reduce((s, m) => s + m.kb, 0);
}

/* Redimensionne + compresse une image en JPEG base64 */
export function fileToDataUrl(file: File, maxW = 1000, quality = 0.82): Promise<MediaItem> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, maxW / img.width);
      const w = Math.max(1, Math.round(img.width * scale));
      const h = Math.max(1, Math.round(img.height * scale));
      const canvas = document.createElement("canvas");
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        URL.revokeObjectURL(url);
        reject(new Error("canvas"));
        return;
      }
      ctx.drawImage(img, 0, 0, w, h);
      const src = canvas.toDataURL("image/jpeg", quality);
      URL.revokeObjectURL(url);
      resolve({
        id: "m" + Date.now() + Math.floor(Math.random() * 999),
        src,
        w,
        h,
        kb: Math.max(1, Math.round((src.length * 3) / 4 / 1024)),
        name: file.name.replace(/\.[a-z]+$/i, ""),
        date: new Date().toISOString().slice(0, 10),
      });
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("load"));
    };
    img.src = url;
  });
}

export function downloadImage(src: string, name: string) {
  const a = document.createElement("a");
  a.href = src;
  a.download = name.endsWith(".jpg") || name.endsWith(".png") ? name : name + ".jpg";
  document.body.appendChild(a);
  a.click();
  a.remove();
}

/* actifs intégrés (images du thème) */
const BASE_ASSETS = Object.entries(IMG).map(([k, v]) => ({ key: k, src: v }));

/* ================= GESTIONNAIRE D'IMAGES PRODUIT ================= */
export function MediaManager({
  images,
  onChange,
  bgImage,
  onBg,
  sku,
}: {
  images: string[];
  onChange: (imgs: string[]) => void;
  bgImage?: string;
  onBg: (src?: string) => void;
  sku: string;
}) {
  const { toast } = useApp();
  const fileRef = useRef<HTMLInputElement>(null);
  const [libOpen, setLibOpen] = useState(false);
  const [picked, setPicked] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [libVersion, setLibVersion] = useState(0);

  const pushFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setBusy(true);
    const added: string[] = [];
    const lib = loadMedia();
    for (const f of Array.from(files)) {
      try {
        const item = await fileToDataUrl(f);
        added.push(item.src);
        lib.unshift(item);
      } catch {
        toast(`Impossible de lire « ${f.name} » (format non supporté).`, "error");
      }
    }
    if (added.length && !saveMedia(lib)) toast("Stockage local plein — image ajoutée au produit mais non sauvegardée en bibliothèque.", "info");
    if (added.length) {
      onChange([...images, ...added]);
      toast(`${added.length} photo(s) ajoutée(s) au produit.`);
      setLibVersion((v) => v + 1);
    }
    setBusy(false);
  };

  const move = (i: number, dir: -1 | 1) => {
    const next = [...images];
    const j = i + dir;
    if (j < 0 || j >= next.length) return;
    [next[i], next[j]] = [next[j], next[i]];
    onChange(next);
  };

  const setMain = (i: number) => {
    const next = [...images];
    const [it] = next.splice(i, 1);
    onChange([it, ...next]);
    toast("Image définie comme principale.");
  };

  const confirmAddFromLib = () => {
    if (picked.length) {
      onChange([...images, ...picked]);
      toast(`${picked.length} image(s) ajoutée(s) depuis la bibliothèque.`);
    }
    setPicked([]);
    setLibOpen(false);
  };

  const allLib = useMemo(
    () => [...loadMedia(), ...BASE_ASSETS.map((b) => ({ ...b, kb: 0, w: 0, h: 0, id: b.key, name: b.key, date: "" }))],
    [libVersion, libOpen]
  );

  const thumbBtn = "w-7 h-7 grid place-items-center bg-navy-950/85 text-white hover:bg-brand-600 transition-colors";

  return (
    <div>
      <div className="flex items-center justify-between mb-2">
        <span className="text-[11px] font-bold tracking-widest uppercase text-steel-500">Photos du produit · {images.length}</span>
        <span className="text-[10px] text-steel-400 font-semibold">La 1ʳᵉ image = vignette principale</span>
      </div>
      <div className="flex flex-wrap gap-2.5">
        {images.map((src, i) => (
          <div key={src + i} className="relative group w-[104px]">
            <div className="w-[104px] h-[104px] border-2 overflow-hidden bg-steel-100 group-hover:border-brand-600 transition-colors">
              <img src={src} alt="" className="w-full h-full object-cover" />
            </div>
            {i === 0 && (
              <span className="absolute top-1 left-1 bg-brand-600 text-white text-[8px] font-bold tracking-widest px-1.5 py-0.5 uppercase">Principale</span>
            )}
            {bgImage === src && (
              <span className="absolute bottom-1 left-1 bg-navy-950 text-white text-[8px] font-bold tracking-widest px-1.5 py-0.5 uppercase">Fond</span>
            )}
            <div className="absolute inset-0 bg-navy-950/0 group-hover:bg-navy-950/55 opacity-0 group-hover:opacity-100 transition-all flex items-center justify-center gap-1">
              {i !== 0 && (
                <button title="Définir principale" onClick={() => setMain(i)} className={thumbBtn}><Ic name="star" size={13} /></button>
              )}
              <button title="Déplacer à gauche" onClick={() => move(i, -1)} className={thumbBtn}><Ic name="chevronLeft" size={13} /></button>
              <button title="Déplacer à droite" onClick={() => move(i, 1)} className={thumbBtn}><Ic name="chevronRight" size={13} /></button>
              <button
                title={bgImage === src ? "Retirer le fond de fiche" : "Définir comme fond de fiche"}
                onClick={() => {
                  onBg(bgImage === src ? undefined : src);
                  toast(bgImage === src ? "Fond de fiche retiré." : "Image définie comme fond de fiche produit.");
                }}
                className={thumbBtn}
              >
                <Ic name="image" size={13} />
              </button>
              <button title="Télécharger" onClick={() => downloadImage(src, `${sku}-photo-${i + 1}`)} className={thumbBtn}><Ic name="download" size={13} /></button>
              <button
                title="Supprimer"
                onClick={() => {
                  const next = images.filter((_, j) => j !== i);
                  onChange(next);
                  if (bgImage === src) onBg(undefined);
                }}
                className={`${thumbBtn} hover:!bg-brand-700`}
              >
                <Ic name="trash" size={13} />
              </button>
            </div>
          </div>
        ))}

        {/* tuiles d'ajout */}
        <input ref={fileRef} type="file" accept="image/*" multiple className="hidden" onChange={(e) => { void pushFiles(e.target.files); e.target.value = ""; }} />
        <button
          onClick={() => fileRef.current?.click()}
          disabled={busy}
          className="w-[104px] h-[104px] border-2 border-dashed border-steel-300 hover:border-brand-600 hover:text-brand-600 text-steel-400 flex flex-col items-center justify-center gap-1.5 transition-colors disabled:opacity-50"
        >
          {busy ? <span className="w-5 h-5 border-2 border-brand-600/30 border-t-brand-600 rounded-full animate-spin" /> : <Ic name="upload" size={20} />}
          <span className="text-[9px] font-bold tracking-widest uppercase">Téléverser</span>
        </button>
        <button
          onClick={() => { setPicked([]); setLibOpen(true); }}
          className="w-[104px] h-[104px] border-2 border-dashed border-steel-300 hover:border-navy-800 hover:text-navy-800 text-steel-400 flex flex-col items-center justify-center gap-1.5 transition-colors"
        >
          <Ic name="image" size={20} />
          <span className="text-[9px] font-bold tracking-widest uppercase">Bibliothèque</span>
        </button>
      </div>

      {/* sélecteur bibliothèque */}
      <Modal open={libOpen} onClose={() => setLibOpen(false)} title="Choisir depuis la bibliothèque" wide>
        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-2.5 max-h-[52vh] overflow-y-auto">
          {allLib.map((m) => {
            const on = picked.includes(m.src);
            return (
              <button
                key={m.id}
                onClick={() => setPicked((p) => (on ? p.filter((x) => x !== m.src) : [...p, m.src]))}
                className={`relative aspect-square overflow-hidden border-2 transition-all ${on ? "border-brand-600 ring-2 ring-brand-600/40" : "border-steel-200 hover:border-navy-400"}`}
              >
                <img src={m.src} alt={m.name} className="w-full h-full object-cover" />
                {on && (
                  <span className="absolute inset-0 bg-brand-600/25 grid place-items-center">
                    <span className="w-6 h-6 grid place-items-center bg-brand-600 text-white"><Ic name="check" size={13} /></span>
                  </span>
                )}
              </button>
            );
          })}
        </div>
        <div className="flex items-center justify-between mt-4 pt-3 border-t border-steel-200">
          <span className="text-xs text-steel-500 font-semibold">{picked.length} sélectionnée(s)</span>
          <div className="flex gap-2">
            <button onClick={() => setLibOpen(false)} className="border border-steel-300 text-steel-600 font-display font-bold text-sm px-5 py-2.5 hover:border-navy-950 hover:text-navy-950 transition-colors">Annuler</button>
            <button onClick={confirmAddFromLib} disabled={picked.length === 0} className="bg-brand-600 hover:bg-brand-700 disabled:opacity-40 text-white font-display font-bold text-sm px-6 py-2.5 transition-colors">
              Ajouter ({picked.length})
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

/* ================= SECTION MÉDIATHÈQUE (ADMIN) ================= */
export function MediaLibrarySection() {
  const { products, toast } = useApp();
  const [items, setItems] = useState<MediaItem[]>(loadMedia);
  const [busy, setBusy] = useState(false);
  const [url, setUrl] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);
  const usedKb = items.reduce((s, m) => s + m.kb, 0);
  const pct = Math.min(100, Math.round((usedKb / BUDGET_KB) * 100));

  const usage = (src: string) => products.filter((p) => p.images.includes(src) || p.bgImage === src).length;

  const upload = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setBusy(true);
    const next = [...items];
    let ok = 0;
    for (const f of Array.from(files)) {
      try {
        next.unshift(await fileToDataUrl(f));
        ok++;
      } catch {
        toast(`« ${f.name} » ignorée (format non supporté).`, "error");
      }
    }
    if (!saveMedia(next)) toast("Stockage local saturé — supprimez d'anciennes images.", "error");
    setItems(next);
    if (ok) toast(`${ok} image(s) importée(s) dans la médiathèque.`);
    setBusy(false);
  };

  const addUrl = () => {
    const v = url.trim();
    if (!/^https?:\/\/.+/i.test(v)) {
      toast("URL d'image invalide (doit commencer par http/https).", "error");
      return;
    }
    setItems((it) => {
      const next = [{ id: "u" + Date.now(), src: v, w: 0, h: 0, kb: 0, name: "image-web", date: new Date().toISOString().slice(0, 10) }, ...it];
      saveMedia(next);
      return next;
    });
    setUrl("");
    toast("Image web ajoutée à la médiathèque.");
  };

  const remove = (id: string) => {
    const target = items.find((m) => m.id === id);
    const next = items.filter((m) => m.id !== id);
    saveMedia(next);
    setItems(next);
    toast(target && usage(target.src) > 0 ? "Image supprimée — pensez à mettre à jour les produits qui l'utilisent." : "Image supprimée de la médiathèque.", "info");
  };

  const card = "bg-navy-900 border border-white/10";

  return (
    <div className="space-y-6">
      {/* stockage */}
      <div className={`${card} p-5`}>
        <div className="flex flex-wrap items-center gap-4">
          <span className="w-11 h-11 grid place-items-center bg-brand-600/15 text-brand-500"><Ic name="image" size={20} /></span>
          <div className="flex-1 min-w-[200px]">
            <div className="flex justify-between text-xs font-bold text-white mb-1.5">
              <span>Stockage local des images</span>
              <span className="text-steel-400">{usedKb} Ko / {BUDGET_KB} Ko</span>
            </div>
            <div className="h-2 bg-white/10 overflow-hidden">
              <div className={`h-full transition-all duration-500 ${pct > 80 ? "bg-brand-600" : pct > 50 ? "bg-amber-500" : "bg-emerald-500"}`} style={{ width: `${pct}%` }} />
            </div>
          </div>
          <div className="flex gap-2">
            <input ref={fileRef} type="file" accept="image/*" multiple className="hidden" onChange={(e) => { void upload(e.target.files); e.target.value = ""; }} />
            <button onClick={() => fileRef.current?.click()} disabled={busy} className="inline-flex items-center gap-2 bg-brand-600 hover:bg-brand-700 disabled:opacity-50 text-white font-display font-bold text-sm px-5 py-2.5 transition-colors">
              {busy ? <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" /> : <Ic name="upload" size={15} />} Importer des photos
            </button>
          </div>
        </div>
        <div className="flex gap-2 mt-4">
          <input value={url} onChange={(e) => setUrl(e.target.value)} onKeyDown={(e) => e.key === "Enter" && addUrl()} placeholder="…ou coller l'URL d'une image (https://…)" className="flex-1 min-w-0 bg-navy-950 border border-white/15 text-white text-sm px-3.5 py-2.5 placeholder:text-steel-500 focus:outline-none focus:border-brand-600" />
          <button onClick={addUrl} className="border border-white/20 text-steel-200 hover:border-brand-600 hover:text-brand-400 font-display font-bold text-sm px-5 transition-colors">Ajouter</button>
        </div>
      </div>

      {/* grille */}
      {items.length === 0 ? (
        <div className={`${card} p-12 text-center`}>
          <Ic name="camera" size={34} className="mx-auto text-steel-500" />
          <p className="font-display font-bold text-white text-lg mt-3">Aucune image importée</p>
          <p className="text-sm text-steel-400 mt-1 max-w-md mx-auto">Importez vos photos de produits : elles sont redimensionnées, compressées et disponibles dans l'éditeur de chaque produit.</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5 gap-4">
          {items.map((m) => (
            <div key={m.id} className={`${card} overflow-hidden group`}>
              <div className="relative aspect-[4/3] bg-navy-950 overflow-hidden">
                <img src={m.src} alt={m.name} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
                {usage(m.src) > 0 && (
                  <span className="absolute top-1.5 left-1.5 bg-emerald-600 text-white text-[9px] font-bold tracking-widest px-1.5 py-0.5 uppercase">{usage(m.src)} produit(s)</span>
                )}
              </div>
              <div className="p-3">
                <div className="text-xs font-bold text-white truncate">{m.name}</div>
                <div className="text-[10px] text-steel-500 font-mono mt-0.5">
                  {m.w ? `${m.w}×${m.h}px · ` : ""}{m.kb ? `${m.kb} Ko · ` : "web · "}{m.date}
                </div>
                <div className="flex gap-1.5 mt-2.5">
                  <button title="Télécharger" onClick={() => downloadImage(m.src, m.name)} className="flex-1 inline-flex items-center justify-center gap-1 border border-white/15 text-steel-300 hover:border-brand-600 hover:text-brand-400 text-[10px] font-display font-bold py-1.5 transition-colors">
                    <Ic name="download" size={12} /> Télécharger
                  </button>
                  <button title="Supprimer" onClick={() => remove(m.id)} className="w-8 grid place-items-center border border-white/15 text-steel-300 hover:border-brand-600 hover:text-brand-400 transition-colors">
                    <Ic name="trash" size={13} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
