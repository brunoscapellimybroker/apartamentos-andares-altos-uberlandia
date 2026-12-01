const decimal = new Intl.NumberFormat("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const units = developments.flatMap(development => development.units.map(unit => ({ ...unit, development })));
const sorters = {
  floor: (a, b) => a.floor - b.floor || a.development.name.localeCompare(b.development.name, "pt-BR") || Number(a.unit) - Number(b.unit),
  top: (a, b) => b.floor - a.floor || Number(a.unit) - Number(b.unit),
  area: (a, b) => Number(b.area) - Number(a.area) || a.floor - b.floor,
};
const form = document.querySelector("#filters");
const fields = form.elements;
const rows = document.querySelector("#rows");
const detail = document.querySelector("#unit-detail");
const empty = document.querySelector("#empty");
const resultCount = document.querySelector("#result-count");
const cards = document.querySelector("#cards");
const addressSources = {
  caribe: ["Construtora Pacheco", "https://construtorapacheco.com/empreendimentos/residencial-caribe.html"],
  "beaumont-finotti": ["Cadastro da filial Beaumont Finotti", "https://www.econodata.com.br/consulta-empresa/20664571000138-machado-construtora-e-incorporadora-ltda"],
};

function area(value) {
  return decimal.format(Number(value)) + " m²";
}

function typology(unit) {
  return unit.typology === "Apto. Tipo" ? "Apartamento tipo" : unit.typology;
}

function plural(count, singular, pluralForm = singular + "s") {
  return count + " " + (count === 1 ? singular : pluralForm);
}

function mapLink(development) {
  const address = development.address + ", " + development.neighborhood + ", Uberlândia, MG";
  return "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(address);
}

function matchesUnit(unit) {
  return (!fields.development.value || unit.development.key === fields.development.value)
    && (!fields.neighborhood.value || unit.development.neighborhood === fields.neighborhood.value)
    && unit.floor >= Number(fields.floor.value);
}

function renderRows() {
  const matches = units.filter(matchesUnit).sort(sorters[fields.sort.value]);
  empty.hidden = matches.length > 0;
  resultCount.textContent = plural(matches.length, "unidade") + " de " + units.length;
  rows.innerHTML = matches.map(unit => `
    <article class="unit-card">
      <p class="overline">${unit.development.neighborhood} · ${unit.floor}º andar</p>
      <h3>Unidade ${unit.unit}</h3>
      <p class="unit-development">${unit.development.name} · ${typology(unit)}</p>
      <dl class="unit-facts">
        <div><dt>Área interna</dt><dd>${area(unit.area)}</dd></div>
        <div><dt>Quartos</dt><dd>${unit.beds}</dd></div>
        <div><dt>Vagas</dt><dd>${unit.parking}</dd></div>
      </dl>
      <button class="text-button" type="button" data-unit="${unit.development.key}:${unit.unit}" aria-label="Detalhes da unidade ${unit.unit}, ${unit.development.name}">Ver detalhes</button>
    </article>`).join("");
}

function renderCards() {
  const ordered = [...developments].sort((a, b) => a.name.localeCompare(b.name, "pt-BR"));
  cards.innerHTML = ordered.map(development => {
    const source = addressSources[development.key];
    return `
      <article class="card" id="${development.key}">
        <img src="img/${development.key}.webp" alt="Perspectiva do ${development.name} no book do empreendimento" loading="lazy" decoding="async">
        <div class="card-content">
          <p class="overline">${development.neighborhood}</p>
          <h3>${development.name}</h3>
          <p class="address">${development.address}</p>
          <p class="features">${development.features}</p>
          <p class="card-count">${plural(development.units.length, "unidade")} do 6º andar em diante</p>
          <div class="card-actions"><button class="button" type="button" data-development="${development.key}">Ver unidades</button>
            <a class="map-link" href="${mapLink(development)}" target="_blank" rel="noopener">Ver no Google Maps</a></div>
          <details>
            <summary>Fontes do empreendimento</summary>
            <p>${development.book} · imagem na p. ${development.imagePage}${development.addressPage ? " e endereço na p. " + development.addressPage : ""}.</p>
            ${development.note ? `<p>${development.note}</p>` : ""}
            ${source ? `<p><a href="${source[1]}" target="_blank" rel="noopener">${source[0]}</a></p>` : ""}
          </details>
        </div>
      </article>`;
  }).join("");
}

function showUnit(unit) {
  const dev = unit.development;
  const facts = [
    ["Andar", unit.floor + "º"],
    ["Área interna", area(unit.area)],
    ["Quartos", unit.beds],
    ["Suítes", unit.suites],
    ["Banheiros", unit.baths],
    ["Vagas", unit.parking],
  ];
  if (unit.outside !== null) facts.push(["Área externa", area(unit.outside)]);
  document.querySelector("#detail-body").innerHTML = `
    <p class="overline">${dev.name}</p>
    <h2 id="unit-title">Unidade ${unit.unit}</h2>
    <p class="source-note">${typology(unit)} · ${dev.neighborhood}</p>
    <dl class="unit-metrics">${facts.map(([label, value]) => `<div><dt>${label}</dt><dd>${value}</dd></div>`).join("")}</dl>
    <p>${dev.address} · Uberlândia, MG<br><a class="map-link" href="${mapLink(dev)}" target="_blank" rel="noopener">Ver no Google Maps</a></p>
    <p class="source-note">Consulte a construtora para confirmar a disponibilidade.</p>`;
  detail.showModal();
}

const orderedNames = [...developments].sort((a, b) => a.name.localeCompare(b.name, "pt-BR"));
for (const dev of orderedNames) fields.development.add(new Option(dev.name, dev.key));
const neighborhoods = [...new Set(developments.map(dev => dev.neighborhood))].sort();
for (const name of neighborhoods) fields.neighborhood.add(new Option(name, name));
for (let floor = 6; floor <= Math.max(...units.map(unit => unit.floor)); floor++) {
  fields.floor.add(new Option(floor + "º andar", String(floor)));
}
document.querySelector("#metric-units").textContent = units.length;
document.querySelector("#metric-developments").textContent = developments.length;
document.querySelector("#metric-neighborhoods").textContent = neighborhoods.length;
form.addEventListener("submit", event => event.preventDefault());
form.addEventListener("input", renderRows);
document.querySelector("#clear").addEventListener("click", () => {
  form.reset();
  renderRows();
  fields.development.focus();
});
rows.addEventListener("click", event => {
  const button = event.target.closest("[data-unit]");
  if (!button) return;
  const [development, id] = button.dataset.unit.split(":");
  const unit = units.find(item => item.development.key === development && item.unit === id);
  showUnit(unit);
});
cards.addEventListener("click", event => {
  const button = event.target.closest("[data-development]");
  if (!button) return;
  form.reset();
  fields.development.value = button.dataset.development;
  renderRows();
  document.querySelector("#unidades").scrollIntoView();
  fields.development.focus({ preventScroll: true });
});
renderCards();
renderRows();
