(function () {
  const S = window.SITE;
  const $ = (id) => document.getElementById(id);
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  const waUrl = (txt) => `https://wa.me/${S.whatsapp}?text=${encodeURIComponent(txt)}`;
  const defaultWa = waUrl(`Hola ${S.brand}, quiero solicitar una cotización.`);

  $("nav-wa").href = defaultWa;
  $("cta-wa").href = defaultWa;
  $("wa-float").href = defaultWa;
  $("foot-phone").textContent = S.phoneDisplay;
  $("foot-hours").textContent = S.hours;
  $("foot-map").href = S.mapsUrl;
  $("info-tel").textContent = S.phoneDisplay;
  $("info-tel").href = `tel:+${S.whatsapp}`;
  $("info-hours").textContent = S.hours;
  $("map-frame").src = `https://maps.google.com/maps?q=${encodeURIComponent("Serigrafia y Bordados Lucy Bajos de Haina")}&t=&z=15&ie=UTF8&iwloc=&output=embed`;

  // Mobile nav
  $("menu-btn").addEventListener("click", () => $("nav-links").classList.toggle("open"));
  $("nav-links").addEventListener("click", (e) => { if (e.target.tagName === "A") $("nav-links").classList.remove("open"); });

  // Light-dismiss Safari fallback helper
  function enableLightDismissFallback(dlg) {
    if ("closedBy" in HTMLDialogElement.prototype) return;
    dlg.addEventListener("click", (ev) => {
      if (ev.target !== dlg) return;
      const r = dlg.getBoundingClientRect();
      if (!(r.top <= ev.clientY && ev.clientY <= r.top + r.height && r.left <= ev.clientX && ev.clientX <= r.left + r.width)) {
        dlg.close();
      }
    });
  }

  // Quote modal
  const quoteDlg = $("quote-dialog");
  enableLightDismissFallback(quoteDlg);
  function openQuote(productName) {
    if (productName) {
      const sel = $("q-producto");
      const match = Array.from(sel.options).find((o) => o.value === productName);
      if (match) sel.value = productName;
    }
    quoteDlg.showModal();
  }
  $("open-quote-hero").addEventListener("click", () => openQuote());
  $("open-quote-options").addEventListener("click", () => openQuote());

  // Products carousel
  const track = $("car-track");
  track.innerHTML = S.products.map((p) => `
    <button type="button" class="prod-card" data-prod="${esc(p.name)}">
      <div class="prod-img-box"><img src="${esc(p.image)}" alt="${esc(p.name)}" loading="lazy"></div>
      <strong>${esc(p.name)}</strong>
      <small>${esc(p.tech)}</small>
    </button>
  `).join("");

  track.addEventListener("click", (e) => {
    const card = e.target.closest(".prod-card");
    if (card) openQuote(card.dataset.prod);
  });

  $("car-prev").addEventListener("click", () => track.scrollBy({ left: -280, behavior: "smooth" }));
  $("car-next").addEventListener("click", () => track.scrollBy({ left: 280, behavior: "smooth" }));

  // Interactive process steps with Emil Kowalski blur-masked crossfade
  const pillsEl = $("step-pills");
  const detailEl = $("step-detail");
  let stepTimer;
  function showStep(idx, instant = false) {
    const st = S.processSteps[idx] || S.processSteps[0];
    pillsEl.querySelectorAll(".step-pill").forEach((b, i) => b.classList.toggle("active", i === idx));
    const apply = () => {
      detailEl.innerHTML = `<strong>${esc(st.num)} · ${esc(st.title)}:</strong> ${esc(st.text)}`;
      detailEl.classList.remove("swapping");
    };
    if (instant) { apply(); return; }
    clearTimeout(stepTimer);
    detailEl.classList.add("swapping");
    stepTimer = setTimeout(apply, 110);
  }
  pillsEl.innerHTML = S.processSteps.map((s, i) =>
    `<button type="button" class="step-pill ${i === 0 ? "active" : ""}" data-s="${i}">${esc(s.num)} ${esc(s.title)}</button>`
  ).join("");
  pillsEl.addEventListener("click", (e) => {
    if (e.target.dataset.s !== undefined) showStep(+e.target.dataset.s);
  });
  showStep(0, true);

  // Works gallery (2 main visible like mockup, click opens lightbox)
  const lbDlg = $("lb-dialog");
  enableLightDismissFallback(lbDlg);
  $("works-photos").innerHTML = S.works.slice(0, 2).map((w, i) => `
    <div class="work-item" data-w="${i}" tabindex="0" role="button" aria-label="Ver ${esc(w.title)}">
      <img src="${esc(w.image)}" alt="${esc(w.title)}" loading="lazy">
      <div class="work-hover"><strong>${esc(w.title)}</strong></div>
    </div>
  `).join("");

  $("works-photos").addEventListener("click", (e) => {
    const item = e.target.closest(".work-item");
    if (!item) return;
    const w = S.works[+item.dataset.w];
    $("lb-img").src = w.image;
    $("lb-img").alt = w.title;
    $("lb-title").textContent = w.title;
    $("lb-tag").textContent = w.tag;
    lbDlg.showModal();
  });

  // Form -> WhatsApp with post-interaction validation
  const form = $("quote-form");
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!form.checkValidity()) {
      const bad = form.querySelector(":invalid");
      if (bad) { bad.classList.add("user-invalid-fallback"); bad.focus(); }
      return;
    }
    const f = new FormData(form);
    const tallas = ["S", "M", "L", "XL", "XXL"]
      .map((t) => ({ t, q: parseInt(f.get("t" + t), 10) || 0 }))
      .filter((x) => x.q > 0);
    const total = tallas.reduce((a, b) => a + b.q, 0);
    const tallasTxt = tallas.length ? tallas.map((x) => `${x.t}:${x.q}`).join(", ") + ` (Total: ${total})` : "Por definir";

    const msg =
      `Hola ${S.brand}, quiero solicitar una cotización:\n` +
      `• Nombre/Empresa: ${f.get("nombre")}\n` +
      `• Producto: ${f.get("producto")}\n` +
      `• Técnica: ${f.get("tecnica")}\n` +
      `• Tallas: ${tallasTxt}\n` +
      `• Detalles: ${f.get("detalle") || "Sin detalles adicionales"}`;
    window.open(waUrl(msg), "_blank", "noopener");
    quoteDlg.close();
  });

  // On-page Quote Form -> WhatsApp
  const pageForm = $("page-form");
  pageForm.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!pageForm.checkValidity()) {
      const bad = pageForm.querySelector(":invalid");
      if (bad) { bad.classList.add("user-invalid-fallback"); bad.focus(); }
      return;
    }
    const f = new FormData(pageForm);
    const tallas = ["S", "M", "L", "XL", "XXL"]
      .map((t) => ({ t, q: parseInt(f.get("t" + t), 10) || 0 }))
      .filter((x) => x.q > 0);
    const total = tallas.reduce((a, b) => a + b.q, 0);
    const tallasTxt = tallas.length ? tallas.map((x) => `${x.t}:${x.q}`).join(", ") + ` (Total: ${total})` : "Por definir";
    const msg =
      `Hola ${S.brand}, quiero solicitar una cotización:\n` +
      `• Nombre/Empresa: ${f.get("nombre")}\n` +
      `• Producto: ${f.get("producto")}\n` +
      `• Fecha deseada: ${f.get("fecha") || "Flexible"}\n` +
      `• Tallas: ${tallasTxt}\n` +
      `• Detalles: ${f.get("detalle") || "Sin detalles adicionales"}`;
    window.open(waUrl(msg), "_blank", "noopener");
  });

  // Interactive Volume Slider
  const volSlider = $("vol-slider");
  const tierCards = Array.from(document.querySelectorAll("#tiers .v-tier"));
  function updateVolume(qty) {
    $("vol-qty-badge").textContent = qty >= 200 ? "200+ unidades" : `${qty} ${qty === 1 ? "unidad" : "unidades"}`;
    let label = "Rango: 1 – 11 unidades", sav = "Cotización directa";
    if (qty >= 100) { label = "Rango: 100+ unidades"; sav = "Precio mayorista"; }
    else if (qty >= 50) { label = "Rango: 50 – 99 unidades"; sav = "Tarifa por volumen"; }
    else if (qty >= 12) { label = "Rango: 12 – 49 unidades"; sav = "Precio preferencial"; }
    $("vol-tier-name").textContent = label;
    $("vol-savings").textContent = sav;
    tierCards.forEach((c) => c.classList.toggle("active-tier", qty >= +c.dataset.min && qty <= +c.dataset.max));
  }
  volSlider.addEventListener("input", (e) => updateVolume(parseInt(e.target.value, 10) || 1));
  tierCards.forEach((c) => c.addEventListener("click", () => { volSlider.value = Math.min(200, +c.dataset.val); updateVolume(+volSlider.value); }));
  $("apply-vol-btn").addEventListener("click", () => {
    const q = parseInt(volSlider.value, 10) || 25;
    $("ptS").value = Math.round(q * 0.15);
    $("ptM").value = Math.round(q * 0.35);
    $("ptL").value = Math.round(q * 0.35);
    $("ptXL").value = Math.max(0, q - (+$("ptS").value + +$("ptM").value + +$("ptL").value));
    $("ptXXL").value = 0;
    document.getElementById("cotizar").scrollIntoView({ behavior: "smooth" });
  });
  updateVolume(50);

  // Interactive 3D Garment Studio
  const allowMotion = matchMedia("(prefers-reduced-motion: no-preference)").matches;
  const st = { garment: "tshirt", tech: "Serigrafía", pos: "center", scale: 1, color: "#0a248f", colorName: "Azul Cobalto", ink: "#faf5ea", inkName: "Blanco / Crema", text: "TU MARCA" };
  const rig = $("garment-rig");
  const stage = $("lab-stage");
  function triggerPop() {
    if (!allowMotion || !rig) return;
    rig.classList.remove("pop");
    void rig.offsetWidth;
    rig.classList.add("pop");
  }
  if (allowMotion && stage && rig) {
    stage.addEventListener("mousemove", (e) => {
      const r = stage.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width;
      const py = (e.clientY - r.top) / r.height;
      rig.style.transform = `rotateX(${((0.5 - py) * 22).toFixed(2)}deg) rotateY(${((px - 0.5) * 26).toFixed(2)}deg) scale(1.03)`;
    });
    stage.addEventListener("mouseleave", () => { rig.style.transform = "rotateX(0deg) rotateY(0deg) scale(1)"; });
  }
  function renderGarment(anim = false) {
    const c = st.color;
    const stroke = c === "#faf5ea" ? "#cbd5e1" : "rgba(255,255,255,0.22)";
    let svg = "";
    if (st.garment === "tshirt") {
      svg = `<path d="M65 30 L88 22 C96 34 124 34 132 22 L155 30 L196 66 L172 96 L156 84 L156 196 L64 196 L64 84 L48 96 L24 66 Z" fill="${c}" stroke="${stroke}" stroke-width="2" stroke-linejoin="round"/>
             <path d="M88 22 C98 40 122 40 132 22" fill="none" stroke="${stroke}" stroke-width="2"/>`;
    } else if (st.garment === "polo") {
      svg = `<path d="M65 32 L88 22 L110 38 L132 22 L155 32 L196 66 L172 96 L156 84 L156 196 L64 196 L64 84 L48 96 L24 66 Z" fill="${c}" stroke="${stroke}" stroke-width="2" stroke-linejoin="round"/>
             <path d="M84 23 L110 56 L136 23" fill="none" stroke="${stroke}" stroke-width="2.5"/>
             <line x1="110" y1="54" x2="110" y2="82" stroke="${stroke}" stroke-width="2"/>`;
    } else {
      svg = `<path d="M46 130 C46 72 80 54 110 54 C140 54 174 72 174 130 Z" fill="${c}" stroke="${stroke}" stroke-width="2"/>
             <path d="M36 130 Q110 112 192 138 Q186 154 148 152 Q96 146 36 138 Z" fill="${c}" stroke="${stroke}" stroke-width="2"/>`;
    }
    $("garment-svg").innerHTML = svg;
    const gMap = { tshirt: "CAMISETA", polo: "POLOSHIRT", cap: "GORRA" };
    $("studio-tag").textContent = `${gMap[st.garment]} · ${st.tech.toUpperCase()}`;
    const ov = $("print-overlay");
    ov.classList.toggle("cap-pos", st.garment === "cap");
    ov.classList.toggle("pos-chest", st.garment !== "cap" && st.pos === "chest");
    ov.style.transform = `translate(-50%, -50%) translateZ(26px) scale(${st.scale})`;
    const pt = $("preview-text");
    pt.textContent = st.text || "";
    pt.style.color = st.ink;
    pt.classList.toggle("embroidery", st.tech === "Bordado");
    if (anim) triggerPop();
  }
  $("garment-btns").addEventListener("click", (e) => { if (!e.target.dataset.g) return; st.garment = e.target.dataset.g; $("garment-btns").querySelectorAll(".seg-btn").forEach((b) => b.classList.toggle("active", b === e.target)); renderGarment(true); });
  $("tech-btns").addEventListener("click", (e) => { if (!e.target.dataset.t) return; st.tech = e.target.dataset.t; $("tech-btns").querySelectorAll(".seg-btn").forEach((b) => b.classList.toggle("active", b === e.target)); renderGarment(true); });
  $("pos-btns").addEventListener("click", (e) => { if (!e.target.dataset.p) return; st.pos = e.target.dataset.p; $("pos-btns").querySelectorAll(".seg-btn").forEach((b) => b.classList.toggle("active", b === e.target)); renderGarment(false); });
  $("size-slider").addEventListener("input", (e) => { st.scale = (parseInt(e.target.value, 10) || 100) / 100; renderGarment(false); });
  $("swatches").addEventListener("click", (e) => { if (!e.target.dataset.color) return; st.color = e.target.dataset.color; st.colorName = e.target.dataset.name; $("swatches").querySelectorAll(".swatch").forEach((b) => b.classList.toggle("active", b === e.target)); renderGarment(true); });
  $("ink-swatches").addEventListener("click", (e) => { if (!e.target.dataset.ink) return; st.ink = e.target.dataset.ink; st.inkName = e.target.dataset.inkname; $("ink-swatches").querySelectorAll(".swatch").forEach((b) => b.classList.toggle("active", b === e.target)); renderGarment(false); });
  $("brand-input").addEventListener("input", (e) => { st.text = e.target.value.toUpperCase(); renderGarment(false); });
  $("logo-upload").addEventListener("change", (e) => { const f = e.target.files && e.target.files[0]; if (!f) return; const r = new FileReader(); r.onload = (ev) => { $("preview-logo").src = ev.target.result; $("preview-logo").style.display = "block"; triggerPop(); }; r.readAsDataURL(f); });
  $("quote-preview-btn").addEventListener("click", () => {
    const gNames = { tshirt: "Camiseta", polo: "Poloshirt", cap: "Gorra" };
    const posName = st.garment === "cap" ? "Frontal" : (st.pos === "chest" ? "Pecho izquierdo" : "Centro");
    window.open(waUrl(`Hola ${S.brand}, armé este diseño en su web:\n• Prenda: ${gNames[st.garment]}\n• Técnica: ${st.tech}\n• Posición: ${posName}\n• Color tela: ${st.colorName}\n• Tinta/Hilo: ${st.inkName}\n• Texto: ${st.text || "Con mi logo"}`), "_blank", "noopener");
  });
  renderGarment(false);
})();
