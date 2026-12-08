import "./style.css";

const API_BASE = "http://127.0.0.1:8000/api";
let productosCache = [];

function escapar(valor) {
  return String(valor ?? "").replace(
    /[&<>"']/g,
    (ch) =>
      ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;",
      })[ch],
  );
}

function renderProductos(lista) {
  const contenedor = document.getElementById("lista-productos");
  if (!lista.length) {
    contenedor.innerHTML = `<p class="estado">No hay prendas que coincidan con la búsqueda.</p>`;
    return;
  }

  contenedor.innerHTML = lista
    .map(
      (item) => `
      <article class="producto-card">
        <div>
          <span class="producto-tag">A medida</span>
          <h3 class="producto-titulo">${escapar(item.nombre || `Producto #${item.id}`)}</h3>
        </div>
        <a href="#nuevo-pedido" data-producto-id="${escapar(item.id)}" class="producto-link">
          Solicitar este diseño
        </a>
      </article>
    `,
    )
    .join("");

  contenedor.querySelectorAll(".producto-link").forEach((enlace) => {
    enlace.addEventListener("click", () => {
      const select = document.getElementById("select-producto");
      const id = enlace.getAttribute("data-producto-id");
      if (select && id) select.value = id;
    });
  });
}

function poblarSelectProductos(lista) {
  const select = document.getElementById("select-producto");
  if (!select) return;
  if (!lista.length) {
    select.innerHTML = `<option value="">Sin prendas disponibles</option>`;
    return;
  }
  select.innerHTML =
    `<option value="">Selecciona una prenda...</option>` +
    lista
      .map(
        (item) =>
          `<option value="${escapar(item.id)}">${escapar(item.nombre || `Producto #${item.id}`)}</option>`,
      )
      .join("");
}

async function cargarProductos() {
  const contenedor = document.getElementById("lista-productos");
  const stat = document.getElementById("stat-productos");
  try {
    const res = await fetch(`${API_BASE}/productos/`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const datos = await res.json();
    productosCache = Array.isArray(datos) ? datos : [];
    if (stat) stat.textContent = String(productosCache.length);
    poblarSelectProductos(productosCache);
    renderProductos(productosCache);
  } catch (err) {
    contenedor.innerHTML = `<p class="estado">No se pudo cargar el catálogo: ${escapar(err.message)}</p>`;
  }
}

async function cargarPedidos() {
  const contenedor = document.getElementById("lista-pedidos");
  const stat = document.getElementById("stat-pedidos");
  try {
    const res = await fetch(`${API_BASE}/pedidos/`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const datos = await res.json();
    const lista = Array.isArray(datos) ? datos : [];
    if (stat) stat.textContent = String(lista.length);

    if (!lista.length) {
      contenedor.innerHTML = `<p class="estado">No hay pedidos registrados todavía.</p>`;
      return;
    }

    contenedor.innerHTML = lista
      .map((item) => {
        const badgeClass = item.completado
          ? "badge-completado"
          : "badge-pendiente";
        const badgeText = item.completado ? "Completado" : "Pendiente";
        const fecha = item.fecha_pedido
          ? new Date(item.fecha_pedido).toLocaleDateString("es-VE", {
              day: "2-digit",
              month: "short",
              year: "numeric",
            })
          : "";

        return `
          <article class="pedido-card">
            <div class="pedido-top">
              <span class="pedido-cliente">#${escapar(item.id)} · ${escapar(item.cliente)}</span>
              <span class="badge ${badgeClass}">${badgeText}</span>
            </div>
            <p class="pedido-prenda">${escapar(item.producto_nombre || `Producto #${item.producto}`)}</p>
            <div class="medidas-grid">
              <div class="medida-box">
                <span class="medida-lbl">Pecho</span>
                <span class="medida-val">${escapar(item.pecho)}</span>
              </div>
              <div class="medida-box">
                <span class="medida-lbl">Cintura</span>
                <span class="medida-val">${escapar(item.cintura)}</span>
              </div>
              <div class="medida-box">
                <span class="medida-lbl">Largo</span>
                <span class="medida-val">${escapar(item.largo)}</span>
              </div>
            </div>
            <p class="pedido-meta">
              Tel: ${escapar(item.telefono)}${fecha ? ` · ${escapar(fecha)}` : ""}
            </p>
          </article>
        `;
      })
      .join("");
  } catch (err) {
    contenedor.innerHTML = `<p class="estado">No se pudieron cargar los pedidos: ${escapar(err.message)}</p>`;
  }
}

document.getElementById("buscar-producto")?.addEventListener("input", (e) => {
  const q = e.target.value.trim().toLowerCase();
  const filtrados = productosCache.filter((p) =>
    String(p.nombre || "").toLowerCase().includes(q),
  );
  renderProductos(filtrados);
});

document.getElementById("form-pedido")?.addEventListener("submit", async (e) => {
  e.preventDefault();
  const form = e.currentTarget;
  const msg = document.getElementById("form-mensaje");
  const data = new FormData(form);

  const payload = {
    cliente: String(data.get("cliente") || "").trim(),
    telefono: String(data.get("telefono") || "").trim(),
    producto: Number(data.get("producto")),
    pecho: String(data.get("pecho") || "").trim(),
    cintura: String(data.get("cintura") || "").trim(),
    largo: String(data.get("largo") || "").trim(),
  };

  msg.textContent = "Guardando orden...";
  try {
    const res = await fetch(`${API_BASE}/pedidos/`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      const detalle = await res.text();
      throw new Error(`Error ${res.status}: ${detalle}`);
    }
    form.reset();
    msg.textContent = "Pedido registrado correctamente.";
    await cargarPedidos();
  } catch (err) {
    msg.textContent = `No se pudo guardar desde aquí (${err.message}). Puedes registrarlo también en el Admin.`;
  }
});

cargarProductos();
cargarPedidos();