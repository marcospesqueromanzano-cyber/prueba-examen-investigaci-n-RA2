/* ─── State ─── */
let currentStep = 1;
let itemCount = 0;

/* ─── Init ─── */
document.addEventListener("DOMContentLoaded", () => {
  // Set today's date as default issue date
  const today = new Date().toISOString().split("T")[0];
  document.getElementById("issue_date").value = today;

  // Default due date: 30 days from now
  const due = new Date();
  due.setDate(due.getDate() + 30);
  document.getElementById("due_date").value = due.toISOString().split("T")[0];

  // Add first item by default
  addItem();

  // Live totals update on step 5
  ["tax_rate", "discount"].forEach(id => {
    document.getElementById(id).addEventListener("input", updateTotals);
  });
});

/* ─── Navigation ─── */
function goTo(step) {
  if (step < 1 || step > 6) return;
  if (step > currentStep && !validateStep(currentStep)) return;

  document.getElementById(`step-${currentStep}`).classList.remove("active");
  document.querySelectorAll(".step-btn").forEach(b => {
    const s = parseInt(b.dataset.step);
    b.classList.remove("active");
    if (s < step) b.classList.add("done");
    else b.classList.remove("done");
  });

  currentStep = step;
  document.getElementById(`step-${currentStep}`).classList.add("active");
  document.querySelector(`[data-step="${currentStep}"]`).classList.add("active");

  if (step === 5) updateTotals();
  if (step === 6) buildSummary();

  window.scrollTo({ top: 0, behavior: "smooth" });
}

/* ─── Validation ─── */
function validateStep(step) {
  const required = {
    1: ["company_name"],
    2: ["client_name"],
    3: ["invoice_number", "issue_date"],
    4: [],
  };

  if (required[step]) {
    for (const id of required[step]) {
      const el = document.getElementById(id);
      if (!el.value.trim()) {
        el.focus();
        el.style.borderColor = "var(--danger)";
        el.addEventListener("input", () => el.style.borderColor = "", { once: true });
        showToast(`El campo "${el.previousElementSibling.textContent.replace("*","").trim()}" es obligatorio.`);
        return false;
      }
    }
  }

  if (step === 4) {
    const rows = document.querySelectorAll(".item-row");
    if (rows.length === 0) {
      showToast("Añade al menos un concepto a la factura.");
      return false;
    }
    for (const row of rows) {
      const desc = row.querySelector(".item-desc");
      if (!desc.value.trim()) {
        desc.focus();
        showToast("Todos los conceptos deben tener una descripción.");
        return false;
      }
    }
  }

  return true;
}

function showToast(msg) {
  let t = document.getElementById("toast");
  if (!t) {
    t = document.createElement("div");
    t.id = "toast";
    t.style.cssText = `
      position:fixed;bottom:1.5rem;right:1.5rem;
      background:#e74c3c;color:#fff;
      padding:.75rem 1.25rem;border-radius:10px;
      font-size:.9rem;font-weight:600;
      box-shadow:0 4px 16px rgba(0,0,0,.18);
      z-index:9999;animation:fadeIn .3s ease;
    `;
    document.body.appendChild(t);
  }
  t.textContent = msg;
  t.style.display = "block";
  clearTimeout(t._timer);
  t._timer = setTimeout(() => { t.style.display = "none"; }, 3500);
}

/* ─── Items ─── */
function addItem() {
  itemCount++;
  const container = document.getElementById("items-container");
  const row = document.createElement("div");
  row.className = "item-row";
  row.dataset.id = itemCount;
  row.innerHTML = `
    <div class="field">
      <label>Descripción</label>
      <input type="text" class="item-desc" placeholder="Ej. Diseño web, Consultoría, etc." oninput="updateSubtotal()" />
    </div>
    <div class="field">
      <label>Cantidad</label>
      <input type="number" class="item-qty" value="1" min="0.01" step="0.01" oninput="updateSubtotal()" />
    </div>
    <div class="field">
      <label>Precio unitario</label>
      <input type="number" class="item-price" value="0" min="0" step="0.01" oninput="updateSubtotal()" />
    </div>
    <button class="btn-remove" onclick="removeItem(this)" title="Eliminar">✕</button>
  `;
  container.appendChild(row);
  row.querySelector(".item-desc").focus();
  updateSubtotal();
}

function removeItem(btn) {
  const rows = document.querySelectorAll(".item-row");
  if (rows.length === 1) {
    showToast("La factura debe tener al menos un concepto.");
    return;
  }
  btn.closest(".item-row").remove();
  updateSubtotal();
}

function getItems() {
  return Array.from(document.querySelectorAll(".item-row")).map(row => ({
    description: row.querySelector(".item-desc").value.trim() || "(sin descripción)",
    quantity: parseFloat(row.querySelector(".item-qty").value) || 0,
    unit_price: parseFloat(row.querySelector(".item-price").value) || 0,
  }));
}

function updateSubtotal() {
  const items = getItems();
  const subtotal = items.reduce((s, i) => s + i.quantity * i.unit_price, 0);
  const currency = document.getElementById("currency").value;
  document.getElementById("subtotal-preview").textContent = formatCurrency(subtotal, currency);
  updateTotals();
}

/* ─── Totals ─── */
function calcTotals() {
  const items = getItems();
  const taxRate = parseFloat(document.getElementById("tax_rate").value) || 0;
  const discount = parseFloat(document.getElementById("discount").value) || 0;
  const subtotal = items.reduce((s, i) => s + i.quantity * i.unit_price, 0);
  const discountAmt = subtotal * (discount / 100);
  const taxable = subtotal - discountAmt;
  const taxAmt = taxable * (taxRate / 100);
  const total = taxable + taxAmt;
  return { subtotal, discountAmt, taxable, taxAmt, taxRate, discount, total };
}

function updateTotals() {
  const t = calcTotals();
  const currency = document.getElementById("currency").value;

  document.getElementById("sum-subtotal").textContent = formatCurrency(t.subtotal, currency);
  document.getElementById("sum-tax-label").textContent = `IVA (${t.taxRate}%)`;
  document.getElementById("sum-tax").textContent = formatCurrency(t.taxAmt, currency);
  document.getElementById("sum-total").textContent = formatCurrency(t.total, currency);

  const discountRows = document.querySelectorAll(".discount-row");
  if (t.discount > 0) {
    document.getElementById("sum-discount-label").textContent = `Descuento (${t.discount}%)`;
    document.getElementById("sum-discount").textContent = `- ${formatCurrency(t.discountAmt, currency)}`;
    document.getElementById("sum-taxable").textContent = formatCurrency(t.taxable, currency);
    discountRows.forEach(r => r.classList.remove("hidden"));
  } else {
    discountRows.forEach(r => r.classList.add("hidden"));
  }
}

/* ─── Summary ─── */
function buildSummary() {
  const t = calcTotals();
  const currency = document.getElementById("currency").value;
  const items = getItems();

  const g = id => document.getElementById(id).value.trim();
  const card = document.getElementById("summary-card");

  let discountHTML = "";
  if (t.discount > 0) {
    discountHTML = `
      <tr><td>Descuento (${t.discount}%)</td><td>- ${formatCurrency(t.discountAmt, currency)}</td></tr>
      <tr><td>Base imponible</td><td>${formatCurrency(t.taxable, currency)}</td></tr>
    `;
  }

  const itemsHTML = items.map(i => `
    <tr>
      <td>${escHtml(i.description)}</td>
      <td>${i.quantity}</td>
      <td>${formatCurrency(i.unit_price, currency)}</td>
      <td>${formatCurrency(i.quantity * i.unit_price, currency)}</td>
    </tr>
  `).join("");

  card.innerHTML = `
    <div class="summary-section">
      <h4>Emisor</h4>
      <div class="summary-grid">
        <div class="summary-pair"><span class="key">Empresa</span><span class="val">${escHtml(g("company_name"))}</span></div>
        <div class="summary-pair"><span class="key">CIF/NIF</span><span class="val">${escHtml(g("company_tax_id")) || "—"}</span></div>
        <div class="summary-pair"><span class="key">Email</span><span class="val">${escHtml(g("company_email")) || "—"}</span></div>
        <div class="summary-pair"><span class="key">Ciudad</span><span class="val">${escHtml(g("company_city")) || "—"}</span></div>
      </div>
    </div>
    <div class="summary-section">
      <h4>Cliente</h4>
      <div class="summary-grid">
        <div class="summary-pair"><span class="key">Nombre</span><span class="val">${escHtml(g("client_name"))}</span></div>
        <div class="summary-pair"><span class="key">CIF/NIF</span><span class="val">${escHtml(g("client_tax_id")) || "—"}</span></div>
        <div class="summary-pair"><span class="key">Email</span><span class="val">${escHtml(g("client_email")) || "—"}</span></div>
        <div class="summary-pair"><span class="key">Ciudad</span><span class="val">${escHtml(g("client_city")) || "—"}</span></div>
      </div>
    </div>
    <div class="summary-section">
      <h4>Factura</h4>
      <div class="summary-grid">
        <div class="summary-pair"><span class="key">Número</span><span class="val">${escHtml(g("invoice_number"))}</span></div>
        <div class="summary-pair"><span class="key">Moneda</span><span class="val">${escHtml(currency)}</span></div>
        <div class="summary-pair"><span class="key">Emisión</span><span class="val">${g("issue_date")}</span></div>
        <div class="summary-pair"><span class="key">Vencimiento</span><span class="val">${g("due_date") || "—"}</span></div>
      </div>
    </div>
    <div class="summary-section">
      <h4>Conceptos</h4>
      <table class="summary-items-table">
        <thead>
          <tr>
            <th>Descripción</th><th>Cant.</th><th>Precio unit.</th><th>Total</th>
          </tr>
        </thead>
        <tbody>${itemsHTML}</tbody>
      </table>
    </div>
    <div class="summary-section">
      <h4>Totales</h4>
      <div style="max-width:320px;margin-left:auto">
        <table class="summary-items-table">
          <tbody>
            <tr><td>Subtotal</td><td>${formatCurrency(t.subtotal, currency)}</td></tr>
            ${discountHTML}
            <tr><td>IVA (${t.taxRate}%)</td><td>${formatCurrency(t.taxAmt, currency)}</td></tr>
            <tr style="font-weight:700;color:var(--primary)"><td>TOTAL</td><td>${formatCurrency(t.total, currency)}</td></tr>
          </tbody>
        </table>
      </div>
    </div>
  `;
}

/* ─── Generate ─── */
async function generateInvoice() {
  const btn = document.getElementById("btn-generate");
  const errEl = document.getElementById("error-msg");
  const dlSection = document.getElementById("download-section");

  errEl.classList.add("hidden");
  dlSection.classList.add("hidden");
  btn.disabled = true;
  btn.innerHTML = `<span class="spinner"></span> Generando...`;

  const g = id => document.getElementById(id).value.trim();

  const payload = {
    company_name: g("company_name"),
    company_address: g("company_address"),
    company_city: g("company_city"),
    company_tax_id: g("company_tax_id"),
    company_email: g("company_email"),
    company_phone: g("company_phone"),
    client_name: g("client_name"),
    client_address: g("client_address"),
    client_city: g("client_city"),
    client_tax_id: g("client_tax_id"),
    client_email: g("client_email"),
    invoice_number: g("invoice_number"),
    currency: g("currency"),
    issue_date: g("issue_date"),
    due_date: g("due_date"),
    tax_rate: parseFloat(g("tax_rate")) || 21,
    discount: parseFloat(g("discount")) || 0,
    payment_method: g("payment_method"),
    bank_account: g("bank_account"),
    notes: g("notes"),
    items: getItems(),
  };

  try {
    const res = await fetch("/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    const data = await res.json();

    if (!res.ok || !data.success) {
      throw new Error(data.error || "Error desconocido al generar la factura.");
    }

    document.getElementById("download-pdf").href = `/download/${encodeURIComponent(data.pdf_file)}`;
    document.getElementById("download-pdf").download = data.pdf_file;
    document.getElementById("download-docx").href = `/download/${encodeURIComponent(data.docx_file)}`;
    document.getElementById("download-docx").download = data.docx_file;
    dlSection.classList.remove("hidden");

  } catch (err) {
    errEl.textContent = `Error: ${err.message}`;
    errEl.classList.remove("hidden");
  } finally {
    btn.disabled = false;
    btn.innerHTML = `
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
        <polyline points="14,2 14,8 20,8"/>
        <line x1="16" y1="13" x2="8" y2="13"/>
        <line x1="16" y1="17" x2="8" y2="17"/>
      </svg>
      Generar PDF y DOCX`;
  }
}

/* ─── Reset ─── */
function resetForm() {
  document.getElementById("download-section").classList.add("hidden");
  document.getElementById("error-msg").classList.add("hidden");
  document.getElementById("items-container").innerHTML = "";
  itemCount = 0;

  const fields = [
    "company_name","company_address","company_city","company_tax_id","company_email","company_phone",
    "client_name","client_address","client_city","client_tax_id","client_email",
    "invoice_number","notes","bank_account",
  ];
  fields.forEach(id => { const el = document.getElementById(id); if(el) el.value = ""; });
  document.getElementById("tax_rate").value = "21";
  document.getElementById("discount").value = "0";
  document.getElementById("payment_method").value = "";
  document.getElementById("currency").value = "€";

  const today = new Date().toISOString().split("T")[0];
  document.getElementById("issue_date").value = today;
  const due = new Date();
  due.setDate(due.getDate() + 30);
  document.getElementById("due_date").value = due.toISOString().split("T")[0];

  addItem();
  goTo(1);
}

/* ─── Helpers ─── */
function formatCurrency(amount, symbol = "€") {
  const formatted = amount.toLocaleString("es-ES", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  return `${formatted} ${symbol}`;
}

function escHtml(str) {
  if (!str) return "";
  return str.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
}
