/**
 * Generador PDF A4 real en el navegador (100% offline, sin librerías externas).
 * Renderiza el documento en un canvas A4 (150 DPI) y lo empaqueta como PDF 1.4 válido.
 */
(() => {
  "use strict";

  const THEMES = {
    emerald:    { doc: "#0f766e", dark: "#0b4f4a", soft: "#e6f5f3" },
    slate:      { doc: "#1e293b", dark: "#0f172a", soft: "#f1f5f9" },
    navy:       { doc: "#1d4ed8", dark: "#1e3a8a", soft: "#eff6ff" },
    terracotta: { doc: "#c2410c", dark: "#9a3412", soft: "#fff7ed" }
  };

  function roundRect(ctx, x, y, w, h, r) {
    const rad = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.arcTo(x + w, y, x + w, y + h, rad);
    ctx.arcTo(x + w, y + h, x, y + h, rad);
    ctx.arcTo(x, y + h, x, y, rad);
    ctx.arcTo(x, y, x + w, y, rad);
    ctx.closePath();
  }

  function wrapLines(ctx, text, maxWidth) {
    const paragraphs = String(text || "").split(/\r?\n/);
    const lines = [];
    for (const para of paragraphs) {
      const words = para.split(/\s+/).filter(Boolean);
      if (words.length === 0) {
        lines.push("");
        continue;
      }
      let current = words[0];
      for (let i = 1; i < words.length; i++) {
        const test = current + " " + words[i];
        if (ctx.measureText(test).width <= maxWidth) {
          current = test;
        } else {
          lines.push(current);
          current = words[i];
        }
      }
      lines.push(current);
    }
    return lines.length ? lines : [""];
  }

  function loadImage(src) {
    return new Promise((resolve) => {
      if (!src) return resolve(null);
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => resolve(null);
      img.src = src;
    });
  }

  function base64ToBytes(b64) {
    const bin = atob(b64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return bytes;
  }

  function buildPdfFromJpeg(jpegBytes, imgW, imgH) {
    const enc = new TextEncoder();
    const parts = [];
    let offset = 0;
    const offsets = [0];

    function pushStr(str) {
      const b = enc.encode(str);
      parts.push(b);
      offset += b.length;
    }
    function pushBytes(b) {
      parts.push(b);
      offset += b.length;
    }

    const pageW = 595.28;
    const pageH = 841.89;

    pushStr("%PDF-1.4\n");
    pushBytes(new Uint8Array([0x25, 0xe2, 0xe3, 0xcf, 0xd3, 0x0a]));

    // 1: Catalog
    offsets.push(offset);
    pushStr("1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n");

    // 2: Pages
    offsets.push(offset);
    pushStr("2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n");

    // 3: Page
    offsets.push(offset);
    pushStr(
      `3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pageW} ${pageH}] ` +
      `/Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>\nendobj\n`
    );

    // 4: Image XObject (JPEG)
    offsets.push(offset);
    pushStr(
      `4 0 obj\n<< /Type /XObject /Subtype /Image /Width ${imgW} /Height ${imgH} ` +
      `/ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpegBytes.length} >>\nstream\n`
    );
    pushBytes(jpegBytes);
    pushStr("\nendstream\nendobj\n");

    // 5: Content stream
    const stream = `q\n${pageW} 0 0 ${pageH} 0 0 cm\n/Im0 Do\nQ\n`;
    offsets.push(offset);
    pushStr(`5 0 obj\n<< /Length ${stream.length} >>\nstream\n${stream}endstream\nendobj\n`);

    // xref
    const xrefPos = offset;
    pushStr(`xref\n0 ${offsets.length}\n`);
    pushStr("0000000000 65535 f \n");
    for (let i = 1; i < offsets.length; i++) {
      pushStr(String(offsets[i]).padStart(10, "0") + " 00000 n \n");
    }

    pushStr(
      `trailer\n<< /Size ${offsets.length} /Root 1 0 R >>\nstartxref\n${xrefPos}\n%%EOF\n`
    );

    return new Blob(parts, { type: "application/pdf" });
  }

  function sanitizeFilename(name) {
    return String(name || "documento")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 40) || "documento";
  }

  window.downloadPresuFlashPdf = async function downloadPresuFlashPdf(opts) {
    const { state, totals, formatMoney, formatDate, addDaysISO, showWatermark } = opts;
    const theme = THEMES[state.theme] || THEMES.emerald;
    const isModern = (state.layout || "modern") === "modern";
    const fontFamily = '"Plus Jakarta Sans", "Segoe UI", Roboto, Arial, sans-serif';
    const monoFamily = '"JetBrains Mono", Consolas, monospace';

    const W = 1240;
    const H = 1754;
    const M = 76; // margen lateral
    const CW = W - M * 2;

    const canvas = document.createElement("canvas");
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext("2d");

    // Fondo blanco
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, W, H);

    // Logo opcional
    const logoImg = await loadImage(state.logoDataUrl);

    // ================= HEADER =================
    let headerH = 225;
    if (isModern) {
      const grad = ctx.createLinearGradient(0, 0, W, headerH);
      grad.addColorStop(0, theme.dark);
      grad.addColorStop(1, theme.doc);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, headerH);
      ctx.fillStyle = "rgba(255,255,255,0.22)";
      ctx.fillRect(0, headerH - 6, W, 6);
    } else {
      const barGrad = ctx.createLinearGradient(0, 0, W, 0);
      barGrad.addColorStop(0, theme.dark);
      barGrad.addColorStop(0.7, theme.doc);
      barGrad.addColorStop(1, "#f59e0b");
      ctx.fillStyle = barGrad;
      ctx.fillRect(0, 0, W, 14);
      ctx.fillStyle = theme.doc;
      ctx.fillRect(M, headerH - 4, CW, 4);
    }

    let textX = M;
    if (logoImg) {
      const boxSize = 112;
      const ly = 56;
      ctx.fillStyle = "#ffffff";
      roundRect(ctx, M, ly, boxSize, boxSize, 16);
      ctx.fill();
      if (!isModern) {
        ctx.strokeStyle = "#e2e8f0";
        ctx.lineWidth = 2;
        ctx.stroke();
      }
      const ratio = Math.min((boxSize - 12) / logoImg.width, (boxSize - 12) / logoImg.height);
      const dw = logoImg.width * ratio;
      const dh = logoImg.height * ratio;
      ctx.drawImage(logoImg, M + (boxSize - dw) / 2, ly + (boxSize - dh) / 2, dw, dh);
      textX = M + boxSize + 28;
    }

    // Nombre negocio
    ctx.textBaseline = "top";
    ctx.textAlign = "left";
    ctx.fillStyle = isModern ? "#ffffff" : "#0f172a";
    ctx.font = `800 42px ${fontFamily}`;
    const bizTitle = state.bizName.trim() || "Tu Negocio";
    ctx.fillText(bizTitle, textX, 58, 620);

    let leftY = 112;
    if (state.bizRole.trim()) {
      ctx.fillStyle = isModern ? "#fde68a" : theme.doc;
      ctx.font = `700 24px ${fontFamily}`;
      ctx.fillText(state.bizRole.trim(), textX, leftY, 620);
      leftY += 34;
    }
    const contact = [state.bizPhone.trim(), state.bizAddress.trim()].filter(Boolean).join("  ·  ");
    if (contact) {
      ctx.fillStyle = isModern ? "rgba(255,255,255,0.88)" : "#526072";
      ctx.font = `500 20px ${fontFamily}`;
      ctx.fillText(contact, textX, leftY, 620);
    }

    // Columna derecha: Badge + N° + Fecha
    const docType = state.docType || "PRESUPUESTO";
    ctx.font = `800 18px ${fontFamily}`;
    const badgeW = Math.max(190, ctx.measureText(docType).width + 44);
    const badgeX = W - M - badgeW;
    ctx.fillStyle = isModern ? "rgba(255,255,255,0.18)" : theme.soft;
    roundRect(ctx, badgeX, 52, badgeW, 42, 21);
    ctx.fill();
    if (isModern) {
      ctx.strokeStyle = "rgba(255,255,255,0.4)";
      ctx.lineWidth = 2;
      ctx.stroke();
    }
    ctx.fillStyle = isModern ? "#ffffff" : theme.dark;
    ctx.textAlign = "center";
    ctx.fillText(docType, badgeX + badgeW / 2, 64);

    ctx.textAlign = "right";
    ctx.fillStyle = isModern ? "#ffffff" : "#0f172a";
    ctx.font = `700 27px ${monoFamily}`;
    ctx.fillText(`N° ${state.docNumber || "0001"}`, W - M, 109);

    ctx.fillStyle = isModern ? "rgba(255,255,255,0.86)" : "#526072";
    ctx.font = `500 20px ${fontFamily}`;
    ctx.fillText(`Fecha: ${formatDate(state.docDate)}`, W - M, 146);
    if (docType === "PRESUPUESTO" && Number(state.validDays) > 0) {
      ctx.fillText(
        `Válido hasta: ${formatDate(addDaysISO(state.docDate, state.validDays))}`,
        W - M,
        175
      );
    }

    // ================= CLIENTE =================
    let y = headerH + 46;
    const clientH = 108;
    ctx.fillStyle = "#f8fafc";
    roundRect(ctx, M, y, CW, clientH, 16);
    ctx.fill();
    ctx.strokeStyle = "#e2e8f0";
    ctx.lineWidth = 2;
    ctx.stroke();

    // Borde izquierdo de color
    ctx.fillStyle = theme.doc;
    roundRect(ctx, M, y, 8, clientH, 4);
    ctx.fill();

    ctx.textAlign = "left";
    ctx.fillStyle = "#64748b";
    ctx.font = `800 16px ${fontFamily}`;
    ctx.fillText("PREPARADO PARA", M + 32, y + 22);
    ctx.fillStyle = "#0f172a";
    ctx.font = `800 30px ${fontFamily}`;
    ctx.fillText(state.clientName.trim() || "Consumidor Final", M + 32, y + 48, 600);

    if (state.clientPhone.trim() && docType !== "RECIBO DE PAGO") {
      ctx.textAlign = "right";
      ctx.fillStyle = "#64748b";
      ctx.font = `800 16px ${fontFamily}`;
      ctx.fillText("CONTACTO", W - M - 30, y + 22);
      ctx.fillStyle = "#334155";
      ctx.font = `600 24px ${fontFamily}`;
      ctx.fillText(state.clientPhone.trim(), W - M - 30, y + 52);
    }

    if (docType === "RECIBO DE PAGO") {
      ctx.save();
      ctx.translate(W - M - 130, y + 54);
      ctx.rotate(-0.08);
      ctx.fillStyle = "rgba(22, 163, 74, 0.08)";
      roundRect(ctx, -90, -26, 180, 52, 10);
      ctx.fill();
      ctx.strokeStyle = "#16a34a";
      ctx.lineWidth = 4;
      ctx.stroke();
      ctx.fillStyle = "#16a34a";
      ctx.font = `800 26px ${fontFamily}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("PAGADO", 0, 1);
      ctx.restore();
    }

    // ================= TABLA DE ÍTEMS =================
    y += clientH + 42;
    const colDescX = M + 20;
    const colDescW = 590;
    const colQtyX = M + 700;
    const colUnitX = M + 890;
    const colSubX = W - M - 20;

    // Cabecera de tabla
    ctx.fillStyle = theme.soft;
    roundRect(ctx, M, y, CW, 56, 12);
    ctx.fill();
    ctx.fillStyle = theme.dark;
    ctx.font = `800 17px ${fontFamily}`;
    ctx.textBaseline = "middle";
    ctx.textAlign = "left";
    ctx.fillText("DESCRIPCIÓN", colDescX, y + 29);
    ctx.textAlign = "right";
    ctx.fillText("CANT.", colQtyX, y + 29);
    ctx.fillText("UNIT.", colUnitX, y + 29);
    ctx.fillText("SUBTOTAL", colSubX, y + 29);
    y += 66;

    const itemCount = state.items.length;
    const compact = itemCount > 11;
    const fontSize = compact ? 19 : 23;
    const lineH = compact ? 26 : 32;
    const rowPad = compact ? 12 : 20;

    ctx.textBaseline = "top";
    state.items.forEach((it, idx) => {
      if (y > 1220) return; // evita desborde sobre el pie
      ctx.font = `500 ${fontSize}px ${fontFamily}`;
      const descLines = wrapLines(ctx, it.desc?.trim() || "—", colDescW);
      const rowH = descLines.length * lineH + rowPad * 2;

      if (idx % 2 === 1) {
        ctx.fillStyle = "#f8fafc";
        ctx.fillRect(M, y, CW, rowH);
      }

      ctx.fillStyle = "#1e293b";
      ctx.textAlign = "left";
      descLines.forEach((ln, li) => {
        ctx.fillText(ln, colDescX, y + rowPad + li * lineH);
      });

      const qty = Number(it.qty) || 0;
      const price = Number(it.price) || 0;
      const sub = qty * price;
      ctx.font = `500 ${fontSize - 1}px ${monoFamily}`;
      ctx.textAlign = "right";
      ctx.fillText(String(qty), colQtyX, y + rowPad);
      ctx.fillText(formatMoney(price, state.currency), colUnitX, y + rowPad);
      ctx.font = `700 ${fontSize - 1}px ${monoFamily}`;
      ctx.fillStyle = "#0f172a";
      ctx.fillText(formatMoney(sub, state.currency), colSubX, y + rowPad);

      y += rowH;
      ctx.fillStyle = "#e2e8f0";
      ctx.fillRect(M, y, CW, 1.5);
    });

    // ================= BLOQUE INFERIOR: PAGO + NOTAS + TOTALES =================
    const footerY = H - 94;
    const summaryY = Math.max(y + 44, footerY - 340);
    const leftBoxW = 580;
    const rightBoxW = CW - leftBoxW - 42;
    const rightBoxX = M + leftBoxW + 42;

    let infoY = summaryY;
    if (state.bizPayment.trim()) {
      ctx.font = `600 21px ${fontFamily}`;
      const payLines = wrapLines(ctx, state.bizPayment.trim(), leftBoxW - 48);
      const payH = 48 + payLines.length * 29 + 18;
      ctx.fillStyle = theme.soft;
      roundRect(ctx, M, infoY, leftBoxW, payH, 14);
      ctx.fill();
      ctx.fillStyle = theme.doc;
      roundRect(ctx, M, infoY, 8, payH, 4);
      ctx.fill();
      ctx.textAlign = "left";
      ctx.fillStyle = theme.dark;
      ctx.font = `800 16px ${fontFamily}`;
      ctx.fillText("DATOS PARA PAGO", M + 26, infoY + 18);
      ctx.fillStyle = "#0f172a";
      ctx.font = `600 21px ${fontFamily}`;
      payLines.forEach((ln, i) => ctx.fillText(ln, M + 26, infoY + 46 + i * 29));
      infoY += payH + 22;
    }

    if (state.notes.trim()) {
      ctx.font = `500 20px ${fontFamily}`;
      const noteLines = wrapLines(ctx, state.notes.trim(), leftBoxW - 48);
      const noteH = 48 + noteLines.length * 28 + 18;
      ctx.fillStyle = "#f8fafc";
      roundRect(ctx, M, infoY, leftBoxW, noteH, 14);
      ctx.fill();
      ctx.strokeStyle = "#e2e8f0";
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.textAlign = "left";
      ctx.fillStyle = "#64748b";
      ctx.font = `800 16px ${fontFamily}`;
      ctx.fillText("NOTAS / CONDICIONES", M + 24, infoY + 18);
      ctx.fillStyle = "#334155";
      ctx.font = `500 20px ${fontFamily}`;
      noteLines.forEach((ln, i) => ctx.fillText(ln, M + 24, infoY + 46 + i * 28));
    }

    // Tarjeta de totales
    const totalRows = 1 + (totals.discountPct > 0 ? 1 : 0) + (totals.taxPct > 0 ? 1 : 0);
    const totalsH = 34 + totalRows * 42 + 22 + 78 + 24;
    ctx.fillStyle = "#f8fafc";
    roundRect(ctx, rightBoxX, summaryY, rightBoxW, totalsH, 18);
    ctx.fill();
    ctx.strokeStyle = "#e2e8f0";
    ctx.lineWidth = 2;
    ctx.stroke();

    let ty = summaryY + 30;
    function drawTotalLine(label, val) {
      ctx.textAlign = "left";
      ctx.fillStyle = "#475569";
      ctx.font = `600 22px ${fontFamily}`;
      ctx.fillText(label, rightBoxX + 26, ty);
      ctx.textAlign = "right";
      ctx.fillStyle = "#0f172a";
      ctx.font = `700 22px ${monoFamily}`;
      ctx.fillText(val, rightBoxX + rightBoxW - 26, ty);
      ty += 42;
    }

    drawTotalLine("Subtotal", formatMoney(totals.subtotal, state.currency));
    if (totals.discountPct > 0) {
      drawTotalLine(
        `Descuento (${totals.discountPct}%)`,
        `-${formatMoney(totals.discountAmt, state.currency)}`
      );
    }
    if (totals.taxPct > 0) {
      drawTotalLine(
        `Impuesto (${totals.taxPct}%)`,
        formatMoney(totals.taxAmt, state.currency)
      );
    }

    ty += 12;
    ctx.fillStyle = theme.doc;
    roundRect(ctx, rightBoxX + 18, ty, rightBoxW - 36, 78, 12);
    ctx.fill();
    ctx.textBaseline = "middle";
    ctx.textAlign = "left";
    ctx.fillStyle = "#ffffff";
    ctx.font = `800 24px ${fontFamily}`;
    ctx.fillText("TOTAL", rightBoxX + 38, ty + 40);
    ctx.textAlign = "right";
    ctx.font = `800 32px ${monoFamily}`;
    ctx.fillText(formatMoney(totals.total, state.currency), rightBoxX + rightBoxW - 38, ty + 40);

    // ================= PIE =================
    if (showWatermark) {
      ctx.strokeStyle = "#cbd5e1";
      ctx.lineWidth = 1.5;
      ctx.setLineDash([8, 6]);
      ctx.beginPath();
      ctx.moveTo(M, footerY - 22);
      ctx.lineTo(W - M, footerY - 22);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.textBaseline = "top";
      ctx.textAlign = "center";
      ctx.fillStyle = "#64748b";
      ctx.font = `500 18px ${fontFamily}`;
      ctx.fillText("Generado con PresuFlash", W / 2, footerY);
    }

    // Convertir a JPEG → PDF 1.4 válido
    const dataUrl = canvas.toDataURL("image/jpeg", 0.92);
    const jpegBytes = base64ToBytes(dataUrl.split(",")[1]);
    const pdfBlob = buildPdfFromJpeg(jpegBytes, W, H);

    const kind = sanitizeFilename(state.docType);
    const who = sanitizeFilename(state.bizName || state.clientName || "presuflash");
    const num = sanitizeFilename(state.docNumber || "0001");
    const filename = `${kind}-${num}-${who}.pdf`;

    const url = URL.createObjectURL(pdfBlob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);

    return filename;
  };
})();
