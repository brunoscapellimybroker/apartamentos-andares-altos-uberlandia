const currency = new Intl.NumberFormat("pt-BR", {
  style: "currency", currency: "BRL", maximumFractionDigits: 0,
});
const decimal = new Intl.NumberFormat("pt-BR", {
  minimumFractionDigits: 2, maximumFractionDigits: 2,
});
const list = document.querySelector("#developments");
const dialog = document.querySelector("#unit-dialog");
const gallery = document.querySelector("#gallery");

function renderDevelopment(development) {
  return `
    <section class="development" aria-labelledby="heading-${development.key}">
      <h2 id="heading-${development.key}">${development.name}</h2>
      <ul class="unit-list">
        ${development.units.map(unit => `
          <li class="unit-row">
            <div class="identity">
              <strong>Unidade ${unit.unit}</strong>
              <span>${decimal.format(Number(unit.area))} m²</span>
            </div>
            <span class="price">${currency.format(unit.price)}</span>
            <button type="button" class="unit-action" data-development="${development.key}" data-unit="${unit.unit}"
              aria-label="Ver unidade ${unit.unit}, ${development.name}">Ver unidade</button>
          </li>`).join("")}
      </ul>
    </section>`;
}

function openUnit(development, unit) {
  document.querySelector("#dialog-title").textContent = development.name;
  document.querySelector("#dialog-unit").textContent = "Unidade " + unit;
  gallery.innerHTML = development.photos.map(([path, label]) => `
    <figure>
      <img src="${path}?v=20261201-2" alt="${label} — ${development.name}" decoding="async">
      <figcaption>${label}</figcaption>
    </figure>`).join("");
  const address = development.address + " · " + development.neighborhood + " · Uberlândia, MG";
  document.querySelector("#address").textContent = address;
  const query = [development.address, development.neighborhood, "Uberlândia, MG"].join(", ");
  document.querySelector("#map").href = "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(query);
  dialog.scrollTop = 0;
  dialog.showModal();
}

list.innerHTML = [...developments]
  .sort((a, b) => a.name.localeCompare(b.name, "pt-BR"))
  .map(renderDevelopment).join("");

list.addEventListener("click", event => {
  const button = event.target.closest("[data-unit]");
  if (!button) return;
  const development = developments.find(item => item.key === button.dataset.development);
  openUnit(development, button.dataset.unit);
});
