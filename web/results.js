const findButton = document.getElementById("findRoute");

function clearResult() {
  routeLayer.innerHTML = "";
  document.getElementById("answer").hidden = true;
  document.getElementById("emptyState").hidden = false;
  renderMatrix([]);
}

async function findRoute() {
  errorBox.textContent = "";
  if (state.selected.size === 0) {
    errorBox.textContent = "Choose at least one customer first.";
    return;
  }

  findButton.disabled = true;
  findButton.textContent = "Finding route…";
  try {
    const response = await fetch("/api/route", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ customers: [...state.selected] }),
    });
    const result = await response.json();
    if (!response.ok) {
      errorBox.textContent = result.error;
      return;
    }
    showResult(result);
    drawRoute(result.route);
  } catch (error) {
    errorBox.textContent = "The planner server is not running. Start it with: python server.py";
  } finally {
    findButton.disabled = false;
    findButton.textContent = "Find best route";
  }
}

function showResult(result) {
  document.getElementById("emptyState").hidden = true;
  document.getElementById("answer").hidden = false;

  document.getElementById("totalKm").textContent = result.total_km;
  document.getElementById("minutes").textContent = result.minutes;

  const timeline = document.getElementById("timeline");
  timeline.innerHTML = "";
  result.route.forEach((id, i) => {
    const isHome = i === 0 || i === result.route.length - 1;
    const item = document.createElement("li");
    const marker = isHome ? "W" : i;
    const leg = i === 0 ? "start" : `+${result.legs[i - 1].km} km`;
    item.innerHTML = `
      <span class="step ${isHome ? "home" : ""}">${marker}</span>
      <span>${placeById(id).name}</span>
      <span class="leg">${leg}</span>`;
    timeline.appendChild(item);
  });

  const a = result.analysis;
  document.getElementById("factN").textContent = a.cities;
  document.getElementById("factStates").textContent = a.dp_states.toLocaleString();
  document.getElementById("factSteps").textContent = a.dp_steps.toLocaleString();
  document.getElementById("factBrute").textContent = a.brute_force_routes.toLocaleString();
  document.getElementById("factTime").textContent = `${a.time_ms} ms`;

  renderMatrix(result.route);
}

findButton.addEventListener("click", findRoute);
