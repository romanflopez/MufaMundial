// src/lib/share-utils.ts

const MUFAMUNDIAL_URL = "https://mufamundial.com";

/**
 * Share to WhatsApp with name and category.
 */
export function shareToWhatsApp(nombre: string, categoria: string) {
  const message = encodeURIComponent(
    `Mira qué salí: ${nombre} es ${categoria} de mufa 👻\n${MUFAMUNDIAL_URL}`
  );
  const url = `https://wa.me/?text=${message}`;
  window.open(url, "_blank");
}

/**
 * Share to Twitter with pre-filled text.
 */
export function shareToTwitter(categoria: string) {
  const text = encodeURIComponent(
    `Soy ${categoria} de mufa 👻 Escaneá al tuyo en ${MUFAMUNDIAL_URL}`
  );
  const url = `https://twitter.com/intent/tweet?text=${text}`;
  window.open(url, "_blank");
}

/**
 * Share to Instagram Stories.
 * Note: Can't pre-load image, just open Instagram or show copy instruction.
 */
export function shareToInstagram() {
  // Instagram Stories API is limited on web. Best we can do is open Instagram
  // or show user a "copy image" instruction.
  const url = "https://www.instagram.com/";
  window.open(url, "_blank");
}

/**
 * Download canvas element as PNG.
 */
export async function downloadCardAsImage(
  elementRef: React.RefObject<HTMLDivElement>,
  format: "9:16" | "1:1"
) {
  if (!elementRef.current) return;

  const { html2canvas } = await import("html2canvas-pro");

  try {
    const canvas = await html2canvas(elementRef.current, {
      backgroundColor: "#0e0e0e",
      scale: 2,
    });

    const link = document.createElement("a");
    link.href = canvas.toDataURL("image/png");
    link.download = `mufascan-${Date.now()}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  } catch (error) {
    console.error("Error downloading image:", error);
  }
}
