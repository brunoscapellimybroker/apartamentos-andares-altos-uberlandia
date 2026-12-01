const currency = new Intl.NumberFormat("pt-BR", {
  style: "currency", currency: "BRL", maximumFractionDigits: 0,
});
const decimal = new Intl.NumberFormat("pt-BR", {
  minimumFractionDigits: 2, maximumFractionDigits: 2,
});
const list = document.querySelector("#developments");
const dialog = document.querySelector("#unit-dialog");
const gallery = document.querySelector("#gallery");
const assetVersion = "?v=20261201-3";

function mapLink(development) {
  const address = [development.address, development.neighborhood, "Uberlândia, MG"].join(", ");
  return "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(address);
}

function renderDevelopment(development) {
  const [photo] = development.photos[0];
  const count = development.units.length;
  const unitLabel = count === 1 ? "unidade" : "unidades";
  const addressPage = development.addressPage ? " e endereço na p. " + development.addressPage : "";
  return `
    <article class="development" aria-labelledby="heading-${development.key}">
      <img class="cover cover-${development.key}" src="${photo}${assetVersion}" alt="Fachada do ${development.name}" decoding="async">
      <div class="card-content">
        <p class="eyebrow">Bairro: ${development.neighborhood}</p>
        <h2 id="heading-${development.key}">${development.name}</h2>
        <p class="address"><strong>Endereço:</strong> ${development.address}</p>
        <p class="features">${development.features}</p>
        <div class="card-bottom">
          <p class="count">${count} ${unitLabel} do 6º andar em diante</p>
          <div class="actions">
            <button type="button" class="button" data-development="${development.key}" aria-haspopup="dialog">Ver unidades</button>
            <a class="text-link" href="${mapLink(development)}" target="_blank" rel="noopener">Ver no Google Maps</a>
          </div>
          <details>
            <summary>Fontes do empreendimento</summary>
            <p>${development.book} · imagem na p. ${development.imagePage}${addressPage}.</p>
            ${development.note ? `<p>${development.note}</p>` : ""}
          </details>
        </div>
      </div>
    </article>`;
}

function openDevelopment(development) {
  document.querySelector("#dialog-title").textContent = development.name;
  document.querySelector("#dialog-neighborhood").textContent = development.neighborhood + " · 6º andar em diante";
  document.querySelector("#reference").textContent =
    "Referência de " + development.date + ". Confirme preço e disponibilidade com a construtora.";
  document.querySelector("#available").innerHTML = development.units.map(unit => `
    <li class="unit">
      <h4>Unidade ${unit.unit}</h4>
      <span class="area">${decimal.format(Number(unit.area))} m² internos</span>
      <strong class="price">${currency.format(unit.price)}</strong>
    </li>`).join("");
  document.querySelector("#address").textContent =
    development.address + " · " + development.neighborhood + " · Uberlândia, MG";
  document.querySelector("#map").href = mapLink(development);
  gallery.innerHTML = development.photos.map(([path, label]) => `
    <figure>
      <img src="${path}${assetVersion}" alt="${label} — ${development.name}" loading="lazy" decoding="async">
      <figcaption>${label}</figcaption>
    </figure>`).join("");
  dialog.showModal();
  dialog.scrollTop = 0;
}

list.innerHTML = [...developments]
  .sort((a, b) => a.name.localeCompare(b.name, "pt-BR"))
  .map(renderDevelopment).join("");

list.addEventListener("click", event => {
  const button = event.target.closest("[data-development]");
  if (!button) return;
  openDevelopment(developments.find(item => item.key === button.dataset.development));
});
