/* Utilitaires photo : validation, compression et persistance locale.
   Architecture du projet = SPA sans backend → persistance via localStorage
   (clé par email / par SKU), avec compression côté client pour tenir les quotas. */

export const ACCEPTED_TYPES = ["image/jpeg", "image/jpg", "image/png", "image/webp"];
export const MAX_FILE_BYTES = 8 * 1024 * 1024; // 8 Mo

export function bytesLabel(n: number): string {
  if (n < 1024) return `${n} o`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(0)} Ko`;
  return `${(n / (1024 * 1024)).toFixed(1)} Mo`;
}

/** Retourne un message d'erreur lisible, ou null si le fichier est valide. */
export function validateImageFile(file: File | undefined | null): string | null {
  if (!file) return "Aucun fichier sélectionné.";
  const okType = ACCEPTED_TYPES.includes(file.type) || /\.(jpe?g|png|webp)$/i.test(file.name);
  if (!okType) return "Format non accepté. Utilisez JPG, JPEG, PNG ou WEBP.";
  if (file.size > MAX_FILE_BYTES) return `Fichier trop lourd (${bytesLabel(file.size)}). Maximum : 8 Mo.`;
  return null;
}

function readAsDataURL(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result));
    r.onerror = () => reject(new Error("Lecture du fichier impossible."));
    r.readAsDataURL(file);
  });
}

/** Compresse/redimensionne une image en JPEG via canvas (tient dans localStorage). */
export async function compressImage(file: File, maxDim = 720, quality = 0.85): Promise<string> {
  const raw = await readAsDataURL(file);
  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const el = new Image();
    el.onload = () => resolve(el);
    el.onerror = () => reject(new Error("Image illisible ou corrompue."));
    el.src = raw;
  });
  const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
  const w = Math.max(1, Math.round(img.width * scale));
  const h = Math.max(1, Math.round(img.height * scale));
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return raw; // repli : image originale
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, w, h);
  ctx.drawImage(img, 0, 0, w, h);
  return canvas.toDataURL("image/jpeg", quality);
}

/** Sauvegarde une dataURL dans localStorage ; retourne true si persisté. */
export function savePhoto(key: string, dataUrl: string): boolean {
  try {
    localStorage.setItem(key, dataUrl);
    return true;
  } catch {
    return false; // quota dépassé — l'image reste en mémoire pour la session
  }
}

export function loadPhoto(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}
