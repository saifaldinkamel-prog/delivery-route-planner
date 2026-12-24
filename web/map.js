const SVG_NS = "http://www.w3.org/2000/svg";

const pinLayer = document.getElementById("pinLayer");
const routeLayer = document.getElementById("routeLayer");
const hoverLayer = document.getElementById("hoverLayer");

function svgElement(tag, attributes) {
  const element = document.createElementNS(SVG_NS, tag);
  for (const name in attributes) {
    element.setAttribute(name, attributes[name]);
  }
  return element;
}

function renderPins() {
  pinLayer.innerHTML = "";
  for (const place of state.places) {
    const isDepot = place.id === state.warehouse;
    const pin = svgElement("g", { class: isDepot ? "pin depot-pin" : "pin", "data-id": place.id });

    if (isDepot) {
      pin.appendChild(svgElement("rect", { x: place.x - 13, y: place.y - 13, width: 26, height: 26, rx: 5 }));
    } else {
      pin.appendChild(svgElement("circle", { cx: place.x, cy: place.y, r: 11 }));
      pin.addEventListener("click", () => toggleCustomer(place.id));
    }
    const code = svgElement("text", { x: place.x, y: place.y, class: "pin-code" });
    code.textContent = placeCode(place.id);
    pin.appendChild(code);

    const label = svgElement("text", { x: place.x, y: place.y + 36, "text-anchor": "middle" });
    label.textContent = place.name;
    pin.appendChild(label);
    pin.addEventListener("mouseenter", () => showDistancesFrom(place));
    pin.addEventListener("mouseleave", () => (hoverLayer.innerHTML = ""));
    pinLayer.appendChild(pin);
  }
}

function kmLabel(x, y, km, className) {
  const group = svgElement("g", { class: className });
  const text = `${km} km`;
  const width = text.length * 7.5 + 12;
  group.appendChild(svgElement("rect", { x: x - width / 2, y: y - 11, width: width, height: 22, rx: 11 }));
  const label = svgElement("text", { x: x, y: y });
  label.textContent = text;
  group.appendChild(label);
  return group;
}

function showDistancesFrom(place) {
  hoverLayer.innerHTML = "";
  const targets = [state.warehouse, ...state.selected].filter((id) => id !== place.id);
  for (const id of targets) {
    const other = placeById(id);
    hoverLayer.appendChild(svgElement("line", {
      x1: place.x, y1: place.y, x2: other.x, y2: other.y, class: "hover-line",
    }));
  }
  for (const id of targets) {
    const other = placeById(id);
    hoverLayer.appendChild(kmLabel(other.x, other.y + 60, state.distances[place.id][id], "km-label hover-km"));
  }
}

function drawRoute(route) {
  routeLayer.innerHTML = "";
  const points = route.map((id) => placeById(id));
  const pathData = points.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x} ${p.y}`).join(" ");

  routeLayer.appendChild(svgElement("path", { d: pathData, class: "route-shadow" }));
  const line = svgElement("path", { d: pathData, class: "route-line" });
  routeLayer.appendChild(line);

  const badges = [];
  for (let i = 0; i < points.length - 1; i++) {
    const km = state.distances[points[i].id][points[i + 1].id];
    const middleX = (points[i].x + points[i + 1].x) / 2;
    const middleY = (points[i].y + points[i + 1].y) / 2;
    const label = kmLabel(middleX, middleY, km, "km-label route-km badge");
    routeLayer.appendChild(label);
    badges.push(label);

    const stop = i + 1;
    if (stop < points.length - 1) {
      const badge = svgElement("g", { class: "badge" });
      badge.appendChild(svgElement("circle", { cx: points[stop].x, cy: points[stop].y - 26, r: 13 }));
      const number = svgElement("text", { x: points[stop].x, y: points[stop].y - 26 });
      number.textContent = stop;
      badge.appendChild(number);
      routeLayer.appendChild(badge);
      badges.push(badge);
    }
  }

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduceMotion) {
    badges.forEach((badge) => badge.classList.add("show"));
    return;
  }

  const length = line.getTotalLength();
  const duration = 400 + route.length * 220;
  line.style.strokeDasharray = length;
  line.style.strokeDashoffset = length;
  line.getBoundingClientRect();
  line.style.transition = `stroke-dashoffset ${duration}ms ease-in-out`;
  line.style.strokeDashoffset = 0;

  badges.forEach((badge, i) => {
    setTimeout(() => badge.classList.add("show"), ((i + 1) / (badges.length + 1)) * duration);
  });
}
