function renderMatrix(route) {
  const used = new Set();
  for (let i = 0; i < route.length - 1; i++) {
    used.add(`${route[i]}-${route[i + 1]}`);
  }
  const active = new Set([state.warehouse, ...state.selected]);
  const hasSelection = state.selected.size > 0;

  let html = "<thead><tr><th class='corner'>From ↓  To →</th>";
  for (const place of state.places) {
    const isActive = hasSelection && active.has(place.id);
    html += `<th class="${isActive ? "active" : ""}" title="${place.name}"><span class="code">${placeCode(place.id)}</span></th>`;
  }
  html += "</tr></thead><tbody>";

  for (const from of state.places) {
    const rowActive = hasSelection && active.has(from.id);
    html += `<tr><th class="${rowActive ? "active" : ""}"><span class="code">${placeCode(from.id)}</span>${from.name}</th>`;
    for (const to of state.places) {
      let className = "";
      if (from.id === to.id) {
        className = "zero";
      } else if (used.has(`${from.id}-${to.id}`)) {
        className = "used";
      } else if (rowActive && active.has(to.id)) {
        className = "active";
      }
      const km = from.id === to.id ? "–" : state.distances[from.id][to.id];
      html += `<td class="${className}">${km}</td>`;
    }
    html += "</tr>";
  }
  html += "</tbody>";

  document.getElementById("matrixTable").innerHTML = html;

  let hint = "The fixed road km between every pair of places. This is the data the algorithm uses.";
  if (route.length > 0) {
    hint = "Dark blue cells are the legs of the best route (read row → column). Light blue cells are the distances between today's stops.";
  } else if (hasSelection) {
    hint = "Light blue cells are the distances between today's stops. Press Find best route to see which ones the route uses.";
  }
  document.getElementById("tableHint").textContent = hint;
}

function showView(view) {
  const isMap = view === "map";
  document.getElementById("map").style.display = isMap ? "block" : "none";
  document.getElementById("legend").hidden = !isMap;
  document.getElementById("tableView").hidden = isMap;
  document.getElementById("mapTab").setAttribute("aria-selected", isMap);
  document.getElementById("tableTab").setAttribute("aria-selected", !isMap);
}

document.getElementById("mapTab").addEventListener("click", () => showView("map"));
document.getElementById("tableTab").addEventListener("click", () => showView("table"));
