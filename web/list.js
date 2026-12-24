const state = {
  places: [],
  warehouse: 0,
  distances: [],
  selected: new Set(),
};

const customerList = document.getElementById("customerList");
const errorBox = document.getElementById("error");

function placeById(id) {
  return state.places.find((place) => place.id === id);
}

function placeCode(id) {
  return id === state.warehouse ? "W" : String.fromCharCode(64 + id);
}

function customers() {
  return state.places.filter((place) => place.id !== state.warehouse);
}

async function loadPlaces() {
  const response = await fetch("/api/places");
  const data = await response.json();
  state.places = data.places;
  state.warehouse = data.warehouse;
  state.distances = data.distances;
  document.getElementById("depotName").textContent = placeById(state.warehouse).name;
  renderList();
  renderPins();
  updateSelection();
}

function renderList() {
  customerList.innerHTML = "";
  for (const place of customers()) {
    const item = document.createElement("li");
    item.innerHTML = `<label><input type="checkbox" value="${place.id}"><span class="code">${placeCode(place.id)}</span><span>${place.name}</span></label>`;
    item.querySelector("input").addEventListener("change", () => toggleCustomer(place.id));
    customerList.appendChild(item);
  }
}

function toggleCustomer(id) {
  if (state.selected.has(id)) {
    state.selected.delete(id);
  } else {
    state.selected.add(id);
  }
  updateSelection();
  clearResult();
}

function updateSelection() {
  for (const input of customerList.querySelectorAll("input")) {
    const id = Number(input.value);
    input.checked = state.selected.has(id);
    input.closest("label").classList.toggle("picked", input.checked);
  }
  for (const pin of pinLayer.querySelectorAll(".pin")) {
    pin.classList.toggle("picked", state.selected.has(Number(pin.dataset.id)));
  }
  document.getElementById("count").textContent = `${state.selected.size} of ${customers().length} selected`;
  errorBox.textContent = "";
  renderMatrix([]);
}

function selectAll() {
  for (const place of customers()) {
    state.selected.add(place.id);
  }
  updateSelection();
  clearResult();
}

function clearAll() {
  state.selected.clear();
  updateSelection();
  clearResult();
}

document.getElementById("selectAll").addEventListener("click", selectAll);
document.getElementById("clearAll").addEventListener("click", clearAll);
window.addEventListener("load", loadPlaces);
