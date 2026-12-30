(() => {
  "use strict";

  const STORAGE_KEY = "presuflash_state_v1";
  const HISTORY_KEY = "presuflash_history_v1";
  const PRESET_KEY_MAP = {
    electricista: {
      bizRole: "Instalaciones y reparaciones eléctricas",
      notes: "Materiales sujetos a variación de precio. Garantía de 6 meses en mano de obra.",
      items: [
        { desc: "Revisión y diagnóstico de tablero", qty: 1, price: 25000 },
        { desc: "Cambio de térmica bipolar y disyuntor", qty: 1, price: 48000 },
        { desc: "Cableado y puesta a punto de tomas", qty: 2, price: 18000 }
      ]
    },
    plomero: {
      bizRole: "Plomería, sanitarios y destapaciones",
      notes: "Seña del 50% si incluye compra de repuestos. Garantía escrita de 3 meses.",
      items: [
        { desc: "Detección y reparación de pérdida", qty: 1, price: 32000 },
        { desc: "Cambio de flexible y llave de paso", qty: 1, price: 16500 }
      ]
    },
    gasista: {
      bizRole: "Instalaciones y mantenimiento de gas",
      notes: "Trabajos bajo normativa vigente. Presupuesto válido por 10 días.",
      items: [
        { desc: "Revisión de estufa y limpieza de piloto", qty: 1, price: 35000 },
        { desc: "Prueba de hermeticidad", qty: 1, price: 42000 }
      ]
    },
    albanil: {
      bizRole: "Albañilería, refacciones y obra seca",
      notes: "Solo mano de obra. Materiales a cargo del cliente salvo acuerdo contrario.",
      items: [
        { desc: "Revoque fino y emprolijado de pared (m2)", qty: 12, price: 11000 },
        { desc: "Colocación de cerámicos / porcelanato (m2)", qty: 10, price: 14500 }
      ]
    },
    pintor: {
      bizRole: "Pintura de obra, interior y exterior",
      notes: "Incluye lijado, enduido menor y dos manos de pintura.",
      items: [
        { desc: "Pintura interior látex (m2)", qty: 25, price: 5800 },
        { desc: "Preparación de superficies y tapado de grietas", qty: 1, price: 28000 }
      ]
    },
    mecanico: {
      bizRole: "Mecánica ligera y servicio automotor",
      notes: "Los repuestos se abonan por adelantado. Garantía de 30 días.",
      items: [
        { desc: "Service completo (aceite y filtros)", qty: 1, price: 45000 },
        { desc: "Cambio de pastillas de freno delanteras", qty: 1, price: 38000 }
      ]
    },
    herrero: {
      bizRole: "Herrería de obra, rejas y portones",
      notes: "Seña del 50% para iniciar fabricación. Saldo contra entrega e instalación.",
      items: [
        { desc: "Fabricación de reja a medida (con antióxido)", qty: 1, price: 145000 },
        { desc: "Colocación en obra", qty: 1, price: 35000 }
      ]
    },
    carpintero: {
      bizRole: "Carpintería y muebles a medida",
      notes: "Plazo de entrega: 15 días hábiles desde la confirmación de seña.",
      items: [
        { desc: "Bajo mesada en melamina 18mm", qty: 1, price: 280000 },
        { desc: "Flete y colocación", qty: 1, price: 40000 }
      ]
    },
    reposteria: {
      bizRole: "Pastelería artesanal y viandas por pedido",
      notes: "Pedidos con 72 hs de anticipación. Seña del 50% para reservar fecha.",
      items: [
        { desc: "Torta decorada personalizada (2 kg)", qty: 1, price: 38000 },
        { desc: "Docena de cupcakes temáticos", qty: 2, price: 16000 }
      ]
    },
    flete: {
      bizRole: "Fletes, mudanzas y traslados",
      notes: "El precio no incluye peaje ni ayuda extra si no se acordó previamente.",
      items: [
        { desc: "Servicio de flete (hora / viaje base)", qty: 2, price: 24000 },
        { desc: "Peón para carga y descarga", qty: 1, price: 15000 }
      ]
    },
    jardineria: {
      bizRole: "Jardinería, poda y mantenimiento",
      notes: "Incluye recolección de residuos verdes en bolsas.",
      items: [
        { desc: "Corte de césped y desmalezado", qty: 1, price: 22000 },
        { desc: "Poda de cerco y limpieza", qty: 1, price: 28000 }
      ]
    },
    "tecnico-aires": {
      bizRole: "Aire acondicionado — instalación y service",
      notes: "Garantía de 6 meses sobre la instalación. No incluye soporte ni cañería extra.",
      items: [
        { desc: "Instalación split hasta 3500 frigorías", qty: 1, price: 95000 },
        { desc: "Limpieza completa y control de gas", qty: 1, price: 38000 }
      ]
    }
  };

  const DEFAULT_STATE = {
    docType: "PRESUPUESTO",
    theme: "emerald",
    layout: "modern",
    bizName: "",
    bizRole: "",
    bizPhone: "",
    bizAddress: "",
    bizPayment: "",
    logoDataUrl: "",
    clientName: "",
    clientPhone: "",
    docNumber: "0001",
    docDate: todayISO(),
    validDays: 15,
    currency: "ARS",
    discountPct: 0,
    taxPct: 0,
    notes: "",
    hideWatermark: false,
    items: [
      { desc: "Servicio o producto de ejemplo", qty: 1, price: 15000 }
    ]
  };

  const CURRENCY_META = {
    ARS: { locale: "es-AR", code: "ARS" },
    USD: { locale: "es-AR", code: "USD" },
    EUR: { locale: "es-ES", code: "EUR" },
    CLP: { locale: "es-CL", code: "CLP" },
    UYU: { locale: "es-UY", code: "UYU" },
    MXN: { locale: "es-MX", code: "MXN" },
    COP: { locale: "es-CO", code: "COP" }
  };

  const $ = (id) => document.getElementById(id);

  function todayISO() {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, "0");
    const d = String(now.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  }

  function formatDateDisplay(iso) {
    if (!iso) return "";
    const parts = iso.split("-");
    if (parts.length !== 3) return iso;
    return `${parts[2]}/${parts[1]}/${parts[0]}`;
  }

  function addDaysISO(iso, days) {
    const d = new Date(`${iso}T12:00:00`);
    if (Number.isNaN(d.getTime())) return "";
    d.setDate(d.getDate() + Number(days || 0));
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
  }

  function formatMoney(value, currencyCode) {
    const meta = CURRENCY_META[currencyCode] || CURRENCY_META.ARS;
    try {
      return new Intl.NumberFormat(meta.locale, {
        style: "currency",
        currency: meta.code,
        minimumFractionDigits: value % 1 === 0 ? 0 : 2,
        maximumFractionDigits: 2
      }).format(Number(value || 0));
    } catch {
      return `${currencyCode} ${Number(value || 0).toFixed(2)}`;
    }
  }

  function safeLoad(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return fallback;
      return JSON.parse(raw);
    } catch {
      return fallback;
    }
  }

  function safeSave(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      setStatus("Sin espacio en el navegador para guardar (probá quitar el logo).");
    }
  }

  function nextDocNumber(current) {
    const num = parseInt(String(current || "0").replace(/\D+/g, ""), 10);
    const next = Number.isNaN(num) ? 1 : num + 1;
    return String(next).padStart(4, "0");
  }

  let state = { ...DEFAULT_STATE, ...safeLoad(STORAGE_KEY, {}) };
  if (!Array.isArray(state.items) || state.items.length === 0) {
    state.items = DEFAULT_STATE.items.map((x) => ({ ...x }));
  }

  // Cargar plantilla por ?oficio=<slug> si vino desde una página SEO
  const urlParams = new URLSearchParams(window.location.search);
  const presetSlug = urlParams.get("oficio");
  if (presetSlug && PRESET_KEY_MAP[presetSlug]) {
    const preset = PRESET_KEY_MAP[presetSlug];
    state.bizRole = preset.bizRole;
    state.notes = preset.notes;
    state.items = preset.items.map((x) => ({ ...x }));
    state.docType = "PRESUPUESTO";
    window.history.replaceState({}, "", window.location.pathname);
  }

  let historyList = safeLoad(HISTORY_KEY, []);
  if (!Array.isArray(historyList)) historyList = [];

  function setStatus(msg) {
    const el = $("statusMsg");
    if (el) el.textContent = msg;
    const toast = $("toast");
    if (toast && msg) {
      toast.textContent = msg;
      toast.classList.remove("hidden");
      clearTimeout(setStatus._t);
      setStatus._t = setTimeout(() => {
        toast.classList.add("hidden");
        if (el) el.textContent = "";
      }, 3000);
    }
  }

  function applyUiMode(mode, notify = false) {
    const isDark = mode === "dark";
    document.body.classList.toggle("ui-dark", isDark);
    const sun = $("iconSun");
    const moon = $("iconMoon");
    const label = $("uiModeLabel");
    if (sun && moon) {
      sun.classList.toggle("hidden", !isDark);
      moon.classList.toggle("hidden", isDark);
    }
    if (label) label.textContent = isDark ? "Claro" : "Oscuro";
    safeSave("presuflash_ui_mode", mode);
    if (notify) setStatus(isDark ? "Modo oscuro activado" : "Modo claro activado");
  }

  function applyConfig() {
    const cfg = window.PRESUFLASH_CONFIG || {};
    let hasBar = false;
    if (cfg.proUrl) {
      const link = $("proLink");
      link.href = cfg.proUrl;
      link.textContent = cfg.proLabel || "Pack Pro";
      link.classList.remove("hidden");
      hasBar = true;
    }
    if (cfg.supportUrl) {
      const link = $("supportLink");
      link.href = cfg.supportUrl;
      link.textContent = cfg.supportLabel || "Apoyar";
      link.classList.remove("hidden");
      hasBar = true;
    }
    if (hasBar) $("ownerBar").classList.remove("hidden");
  }

  function computeTotals() {
    const subtotal = state.items.reduce(
      (sum, it) => sum + (Number(it.qty) || 0) * (Number(it.price) || 0),
      0
    );
    const discountPct = Math.max(0, Math.min(100, Number(state.discountPct) || 0));
    const taxPct = Math.max(0, Math.min(100, Number(state.taxPct) || 0));
    const discountAmt = subtotal * (discountPct / 100);
    const taxable = Math.max(0, subtotal - discountAmt);
    const taxAmt = taxable * (taxPct / 100);
    const total = taxable + taxAmt;
    return { subtotal, discountPct, discountAmt, taxPct, taxAmt, total };
  }

  function syncFormFromState() {
    document.querySelectorAll(".seg-btn").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.docType === state.docType);
    });
    document.querySelectorAll(".swatch").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.theme === (state.theme || "emerald"));
    });
    document.querySelectorAll(".lay-btn").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.layout === (state.layout || "modern"));
    });
    $("bizName").value = state.bizName || "";
    $("bizRole").value = state.bizRole || "";
    $("bizPhone").value = state.bizPhone || "";
    $("bizAddress").value = state.bizAddress || "";
    $("bizPayment").value = state.bizPayment || "";
    $("clientName").value = state.clientName || "";
    $("clientPhone").value = state.clientPhone || "";
    $("docNumber").value = state.docNumber || "0001";
    $("docDate").value = state.docDate || todayISO();
    $("validDays").value = state.validDays ?? 15;
    $("currency").value = state.currency || "ARS";
    $("discountPct").value = state.discountPct ?? 0;
    $("taxPct").value = state.taxPct ?? 0;
    $("notes").value = state.notes || "";
    $("hideWatermark").checked = Boolean(state.hideWatermark);
    $("btnClearLogo").classList.toggle("hidden", !state.logoDataUrl);
    renderItemsEditor();
  }

  function renderItemsEditor() {
    const box = $("itemsContainer");
    box.innerHTML = "";
    state.items.forEach((item, idx) => {
      const row = document.createElement("div");
      row.className = "item-row";

      const descField = document.createElement("label");
      descField.className = "field";
      const descLabel = document.createElement("span");
      descLabel.textContent = `Descripción #${idx + 1}`;
      const descInput = document.createElement("input");
      descInput.type = "text";
      descInput.value = item.desc || "";
      descInput.placeholder = "Ej: Mano de obra / producto";
      descInput.addEventListener("input", () => {
        state.items[idx].desc = descInput.value;
        persistAndRenderPreview();
      });
      descField.append(descLabel, descInput);

      const bottom = document.createElement("div");
      bottom.className = "item-row-bottom";

      const qtyField = document.createElement("label");
      qtyField.className = "field";
      const qtyLabel = document.createElement("span");
      qtyLabel.textContent = "Cant.";
      const qtyInput = document.createElement("input");
      qtyInput.type = "number";
      qtyInput.min = "0";
      qtyInput.step = "any";
      qtyInput.value = item.qty ?? 1;
      qtyInput.addEventListener("input", () => {
        state.items[idx].qty = Number(qtyInput.value) || 0;
        persistAndRenderPreview();
      });
      qtyField.append(qtyLabel, qtyInput);

      const priceField = document.createElement("label");
      priceField.className = "field";
      const priceLabel = document.createElement("span");
      priceLabel.textContent = "Precio unit.";
      const priceInput = document.createElement("input");
      priceInput.type = "number";
      priceInput.min = "0";
      priceInput.step = "any";
      priceInput.value = item.price ?? 0;
      priceInput.addEventListener("input", () => {
        state.items[idx].price = Number(priceInput.value) || 0;
        persistAndRenderPreview();
      });
      priceField.append(priceLabel, priceInput);

      const delBtn = document.createElement("button");
      delBtn.type = "button";
      delBtn.className = "btn btn-danger";
      delBtn.title = "Eliminar ítem";
      delBtn.textContent = "✕";
      delBtn.disabled = state.items.length === 1;
      delBtn.addEventListener("click", () => {
        state.items.splice(idx, 1);
        renderItemsEditor();
        persistAndRenderPreview();
      });

      bottom.append(qtyField, priceField, delBtn);
      row.append(descField, bottom);
      box.appendChild(row);
    });
  }

  function renderPreview() {
    const cfg = window.PRESUFLASH_CONFIG || {};
    const sheet = $("sheet");
    sheet.className = `sheet theme-${state.theme || "emerald"} layout-${state.layout || "modern"}`;

    $("pvDocType").textContent = state.docType || "PRESUPUESTO";
    $("pvStamp").classList.toggle("hidden", state.docType !== "RECIBO DE PAGO");
    $("pvBizName").textContent = state.bizName.trim() || "Tu Negocio";
    $("pvBizRole").textContent = state.bizRole.trim();
    $("pvBizRole").classList.toggle("hidden", !state.bizRole.trim());

    const contactParts = [state.bizPhone.trim(), state.bizAddress.trim()].filter(Boolean);
    $("pvBizContact").textContent = contactParts.join(" · ");
    $("pvBizContact").classList.toggle("hidden", contactParts.length === 0);

    const logo = $("pvLogo");
    if (state.logoDataUrl) {
      logo.src = state.logoDataUrl;
      logo.classList.remove("hidden");
    } else {
      logo.classList.add("hidden");
    }

    $("pvDocNumber").textContent = state.docNumber || "0001";
    $("pvDocDate").textContent = formatDateDisplay(state.docDate);

    const showValid = state.docType === "PRESUPUESTO" && Number(state.validDays) > 0;
    $("pvValidWrap").classList.toggle("hidden", !showValid);
    if (showValid) {
      $("pvValidDate").textContent = formatDateDisplay(addDaysISO(state.docDate, state.validDays));
    }

    $("pvClientName").textContent = state.clientName.trim() || "Consumidor Final";
    const hasClientPhone = Boolean(state.clientPhone.trim());
    $("pvClientPhoneWrap").classList.toggle("hidden", !hasClientPhone);
    $("pvClientPhone").textContent = state.clientPhone.trim();

    const tbody = $("pvItemsBody");
    tbody.innerHTML = "";
    state.items.forEach((it) => {
      const tr = document.createElement("tr");
      const lineTotal = (Number(it.qty) || 0) * (Number(it.price) || 0);

      const tdDesc = document.createElement("td");
      tdDesc.textContent = it.desc?.trim() || "—";
      const tdQty = document.createElement("td");
      tdQty.className = "num";
      tdQty.textContent = String(Number(it.qty) || 0);
      const tdPrice = document.createElement("td");
      tdPrice.className = "num";
      tdPrice.textContent = formatMoney(it.price, state.currency);
      const tdSub = document.createElement("td");
      tdSub.className = "num";
      tdSub.textContent = formatMoney(lineTotal, state.currency);

      tr.append(tdDesc, tdQty, tdPrice, tdSub);
      tbody.appendChild(tr);
    });

    const totals = computeTotals();
    $("pvSubtotal").textContent = formatMoney(totals.subtotal, state.currency);

    $("pvDiscountRow").classList.toggle("hidden", totals.discountPct <= 0);
    $("pvDiscountPct").textContent = String(totals.discountPct);
    $("pvDiscountAmt").textContent = `-${formatMoney(totals.discountAmt, state.currency)}`;

    $("pvTaxRow").classList.toggle("hidden", totals.taxPct <= 0);
    $("pvTaxPct").textContent = String(totals.taxPct);
    $("pvTaxAmt").textContent = formatMoney(totals.taxAmt, state.currency);

    const grandFormatted = formatMoney(totals.total, state.currency);
    $("pvTotal").textContent = grandFormatted;
    const edTotal = $("editorTotal");
    if (edTotal) edTotal.textContent = grandFormatted;

    const hasPay = Boolean(state.bizPayment.trim());
    $("pvPaymentBox").classList.toggle("hidden", !hasPay);
    $("pvPayment").textContent = state.bizPayment.trim();

    const hasNotes = Boolean(state.notes.trim());
    $("pvNotesBox").classList.toggle("hidden", !hasNotes);
    $("pvNotes").textContent = state.notes.trim();

    const showWm = cfg.showBrandFooter !== false && !state.hideWatermark;
    $("pvWatermark").classList.toggle("hidden", !showWm);

    $("historyCount").textContent = String(historyList.length);
  }

  function persistAndRenderPreview() {
    safeSave(STORAGE_KEY, state);
    renderPreview();
  }

  function buildShareText() {
    const totals = computeTotals();
    const lines = [];
    lines.push(`*${state.docType} N° ${state.docNumber || "0001"}*`);
    if (state.bizName.trim()) lines.push(`*${state.bizName.trim()}*${state.bizRole.trim() ? " — " + state.bizRole.trim() : ""}`);
    lines.push(`Fecha: ${formatDateDisplay(state.docDate)}`);
    if (state.clientName.trim()) lines.push(`Cliente: ${state.clientName.trim()}`);
    lines.push("");
    state.items.forEach((it) => {
      const sub = (Number(it.qty) || 0) * (Number(it.price) || 0);
      lines.push(`• ${it.desc?.trim() || "Ítem"} (${Number(it.qty) || 0} x ${formatMoney(it.price, state.currency)}) = ${formatMoney(sub, state.currency)}`);
    });
    lines.push("");
    if (totals.discountPct > 0) lines.push(`Descuento (${totals.discountPct}%): -${formatMoney(totals.discountAmt, state.currency)}`);
    if (totals.taxPct > 0) lines.push(`Impuesto (${totals.taxPct}%): ${formatMoney(totals.taxAmt, state.currency)}`);
    lines.push(`*TOTAL: ${formatMoney(totals.total, state.currency)}*`);
    if (state.docType === "PRESUPUESTO" && Number(state.validDays) > 0) {
      lines.push(`Válido hasta: ${formatDateDisplay(addDaysISO(state.docDate, state.validDays))}`);
    }
    if (state.bizPayment.trim()) {
      lines.push("");
      lines.push(`Datos de pago: ${state.bizPayment.trim()}`);
    }
    if (state.notes.trim()) {
      lines.push("");
      lines.push(state.notes.trim());
    }
    const cfg = window.PRESUFLASH_CONFIG || {};
    if (cfg.showBrandFooter !== false && !state.hideWatermark) {
      lines.push("");
      lines.push(`(Generado con PresuFlash${cfg.siteUrl ? " — " + cfg.siteUrl : ""})`);
    }
    return lines.join("\n");
  }

  function saveCurrentToHistory() {
    const totals = computeTotals();
    const snapshot = {
      id: Date.now(),
      savedAt: new Date().toISOString(),
      totalFormatted: formatMoney(totals.total, state.currency),
      data: JSON.parse(JSON.stringify(state))
    };
    historyList.unshift(snapshot);
    historyList = historyList.slice(0, 60);
    safeSave(HISTORY_KEY, historyList);
    renderPreview();
    setStatus("Documento guardado en tu historial local.");
  }

  function renderHistoryModal() {
    const list = $("historyList");
    list.innerHTML = "";
    if (historyList.length === 0) {
      const p = document.createElement("p");
      p.className = "hint";
      p.textContent = "Todavía no guardaste documentos. Usá 'Guardar en historial' para conservar copias.";
      list.appendChild(p);
      return;
    }
    historyList.forEach((entry, idx) => {
      const row = document.createElement("div");
      row.className = "history-item";
      const info = document.createElement("div");
      const title = document.createElement("strong");
      title.textContent = `${entry.data.docType} #${entry.data.docNumber} — ${entry.data.clientName || "Consumidor Final"}`;
      const meta = document.createElement("div");
      meta.className = "history-item-meta";
      meta.textContent = `${formatDateDisplay(entry.data.docDate)} · ${entry.totalFormatted}`;
      info.append(title, meta);

      const actions = document.createElement("div");
      actions.className = "history-actions";
      const loadBtn = document.createElement("button");
      loadBtn.type = "button";
      loadBtn.className = "btn btn-outline btn-sm";
      loadBtn.textContent = "Abrir";
      loadBtn.addEventListener("click", () => {
        state = JSON.parse(JSON.stringify(entry.data));
        syncFormFromState();
        persistAndRenderPreview();
        $("historyModal").classList.add("hidden");
        setStatus("Documento cargado.");
      });
      const delBtn = document.createElement("button");
      delBtn.type = "button";
      delBtn.className = "btn btn-danger btn-sm";
      delBtn.textContent = "Borrar";
      delBtn.addEventListener("click", () => {
        historyList.splice(idx, 1);
        safeSave(HISTORY_KEY, historyList);
        renderHistoryModal();
        renderPreview();
      });
      actions.append(loadBtn, delBtn);

      row.append(info, actions);
      list.appendChild(row);
    });
  }

  function bindInputs() {
    document.querySelectorAll(".seg-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.docType = btn.dataset.docType;
        document.querySelectorAll(".seg-btn").forEach((b) => b.classList.toggle("active", b === btn));
        persistAndRenderPreview();
      });
    });

    document.querySelectorAll(".swatch").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.theme = btn.dataset.theme;
        document.querySelectorAll(".swatch").forEach((b) => b.classList.toggle("active", b === btn));
        persistAndRenderPreview();
      });
    });

    document.querySelectorAll(".lay-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.layout = btn.dataset.layout;
        document.querySelectorAll(".lay-btn").forEach((b) => b.classList.toggle("active", b === btn));
        persistAndRenderPreview();
      });
    });

    document.querySelectorAll(".chip[data-preset]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const preset = PRESET_KEY_MAP[btn.dataset.preset];
        if (!preset) return;
        state.docType = "PRESUPUESTO";
        state.bizRole = preset.bizRole;
        state.notes = preset.notes;
        state.items = preset.items.map((x) => ({ ...x }));
        const presetNames = {
          electricista: "ElectroBA",
          plomero: "Plomería López",
          albanil: "Reformas Díaz",
          pintor: "Pinturas Norte",
          mecanico: "Taller Martínez",
          reposteria: "Dulce Arte"
        };
        if (!state.bizName.trim() || state.bizName.startsWith("Ej: ") || Object.values(presetNames).includes(state.bizName)) {
          state.bizName = presetNames[btn.dataset.preset] || btn.textContent.replace(/^[^\wÁÉÍÓÚÑáéíóúñ]+/, "").trim();
        }
        syncFormFromState();
        persistAndRenderPreview();
        setStatus(`Ejemplo cargado: ${btn.textContent.trim()}. ¡Editá los precios!`);
      });
    });

    const textBindings = [
      ["bizName", "bizName"],
      ["bizRole", "bizRole"],
      ["bizPhone", "bizPhone"],
      ["bizAddress", "bizAddress"],
      ["bizPayment", "bizPayment"],
      ["clientName", "clientName"],
      ["clientPhone", "clientPhone"],
      ["docNumber", "docNumber"],
      ["docDate", "docDate"],
      ["currency", "currency"],
      ["notes", "notes"]
    ];
    textBindings.forEach(([id, key]) => {
      $(id).addEventListener("input", (e) => {
        state[key] = e.target.value;
        persistAndRenderPreview();
      });
    });

    [["validDays", "validDays"], ["discountPct", "discountPct"], ["taxPct", "taxPct"]].forEach(([id, key]) => {
      $(id).addEventListener("input", (e) => {
        state[key] = Number(e.target.value) || 0;
        persistAndRenderPreview();
      });
    });

    $("hideWatermark").addEventListener("change", (e) => {
      state.hideWatermark = e.target.checked;
      persistAndRenderPreview();
    });

    $("btnAddItem").addEventListener("click", () => {
      state.items.push({ desc: "", qty: 1, price: 0 });
      renderItemsEditor();
      persistAndRenderPreview();
    });

    $("logoInput").addEventListener("change", (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        const img = new Image();
        img.onload = () => {
          const max = 220;
          const scale = Math.min(1, max / Math.max(img.width, img.height));
          const canvas = document.createElement("canvas");
          canvas.width = Math.max(1, Math.round(img.width * scale));
          canvas.height = Math.max(1, Math.round(img.height * scale));
          canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
          state.logoDataUrl = canvas.toDataURL("image/png", 0.85);
          $("btnClearLogo").classList.remove("hidden");
          persistAndRenderPreview();
          setStatus("Logo cargado.");
        };
        img.src = String(reader.result);
      };
      reader.readAsDataURL(file);
    });

    $("btnClearLogo").addEventListener("click", () => {
      state.logoDataUrl = "";
      $("logoInput").value = "";
      $("btnClearLogo").classList.add("hidden");
      persistAndRenderPreview();
    });

    const btnPdf = $("btnDownloadPdf");
    if (btnPdf) {
      btnPdf.addEventListener("click", async () => {
        if (typeof window.downloadPresuFlashPdf !== "function") {
          window.print();
          return;
        }
        const prev = btnPdf.innerHTML;
        btnPdf.disabled = true;
        btnPdf.textContent = "Generando PDF...";
        try {
          const cfg = window.PRESUFLASH_CONFIG || {};
          const filename = await window.downloadPresuFlashPdf({
            state,
            totals: computeTotals(),
            formatMoney,
            formatDate: formatDateDisplay,
            addDaysISO,
            showWatermark: cfg.showBrandFooter !== false && !state.hideWatermark
          });
          setStatus(`PDF descargado: ${filename}`);
        } catch (err) {
          console.error(err);
          setStatus("No se pudo generar el PDF directo; abriendo impresión.");
          window.print();
        } finally {
          btnPdf.disabled = false;
          btnPdf.innerHTML = prev;
        }
      });
    }

    $("btnPrint").addEventListener("click", () => {
      window.print();
    });

    $("btnWhatsApp").addEventListener("click", () => {
      const text = encodeURIComponent(buildShareText());
      const digits = (state.clientPhone || "").replace(/\D+/g, "");
      const url = digits ? `https://wa.me/${digits}?text=${text}` : `https://wa.me/?text=${text}`;
      window.open(url, "_blank", "noopener,noreferrer");
    });

    $("btnCopyText").addEventListener("click", async () => {
      const text = buildShareText();
      try {
        await navigator.clipboard.writeText(text);
        setStatus("Texto copiado. Pegalo en WhatsApp o email.");
      } catch {
        const ta = document.createElement("textarea");
        ta.value = text;
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        ta.remove();
        setStatus("Texto copiado.");
      }
    });

    $("btnSaveHistory").addEventListener("click", saveCurrentToHistory);

    $("btnNewDoc").addEventListener("click", () => {
      state.docNumber = nextDocNumber(state.docNumber);
      state.docDate = todayISO();
      state.clientName = "";
      state.clientPhone = "";
      state.discountPct = 0;
      state.items = [{ desc: "", qty: 1, price: 0 }];
      syncFormFromState();
      persistAndRenderPreview();
      setStatus(`Nuevo documento N° ${state.docNumber}.`);
    });

    $("btnHistory").addEventListener("click", () => {
      renderHistoryModal();
      $("historyModal").classList.remove("hidden");
    });
    $("btnCloseHistory").addEventListener("click", () => $("historyModal").classList.add("hidden"));
    $("historyModal").addEventListener("click", (e) => {
      if (e.target === $("historyModal")) $("historyModal").classList.add("hidden");
    });

    $("btnExportBackup").addEventListener("click", () => {
      const payload = JSON.stringify({ state, historyList, exportedAt: new Date().toISOString() }, null, 2);
      const blob = new Blob([payload], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `presuflash-respaldo-${todayISO()}.json`;
      a.click();
      URL.revokeObjectURL(url);
      setStatus("Respaldo descargado.");
    });

    $("importBackupInput").addEventListener("change", (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(String(reader.result));
          if (parsed.state && typeof parsed.state === "object") {
            state = { ...DEFAULT_STATE, ...parsed.state };
          }
          if (Array.isArray(parsed.historyList)) {
            historyList = parsed.historyList;
            safeSave(HISTORY_KEY, historyList);
          }
          syncFormFromState();
          persistAndRenderPreview();
          setStatus("Respaldo restaurado correctamente.");
        } catch {
          setStatus("El archivo no es un respaldo válido.");
        }
      };
      reader.readAsText(file);
      e.target.value = "";
    });
  }

  // Instalación PWA
  let deferredPrompt = null;
  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    deferredPrompt = e;
    $("btnInstall").classList.remove("hidden");
  });
  $("btnInstall").addEventListener("click", async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    await deferredPrompt.userChoice;
    deferredPrompt = null;
    $("btnInstall").classList.add("hidden");
  });

  if ("serviceWorker" in navigator && window.location.protocol !== "file:") {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("./sw.js").catch(() => {});
    });
  }

  applyUiMode(safeLoad("presuflash_ui_mode", "light") === "dark" ? "dark" : "light");
  const uiBtn = $("btnUiMode");
  if (uiBtn) {
    uiBtn.addEventListener("click", () => {
      applyUiMode(document.body.classList.contains("ui-dark") ? "light" : "dark", true);
    });
  }

  applyConfig();
  syncFormFromState();
  renderPreview();
  bindInputs();
})();
