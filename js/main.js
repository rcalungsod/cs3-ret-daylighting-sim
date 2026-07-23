import * as THREE from "three";
import { createCityScene } from "./scene.js";
import { loadCollisionFactors, renderFactorChart } from "./data.js";

const defaults = {
  vehicleVolume: 55,
  pedestrianVolume: 60,
  truckShare: 18,
  parkingRisk: 55,
  turnSpeed: 15,
  yielding: 78,
  autoRotate: false,
  dayNightCycle: true,
  timeScale: 1,
  reducedMotion: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
};

const presets = {
  weekday: { ...defaults },
  school: { vehicleVolume: 45, pedestrianVolume: 95, truckShare: 8, parkingRisk: 35, turnSpeed: 11, yielding: 84 },
  rush: { vehicleVolume: 95, pedestrianVolume: 80, truckShare: 15, parkingRisk: 48, turnSpeed: 17, yielding: 66 },
  truck: { vehicleVolume: 75, pedestrianVolume: 62, truckShare: 48, parkingRisk: 58, turnSpeed: 14, yielding: 64 },
  delivery: { vehicleVolume: 65, pedestrianVolume: 72, truckShare: 34, parkingRisk: 100, turnSpeed: 15, yielding: 62 },
  rain: { vehicleVolume: 58, pedestrianVolume: 45, truckShare: 19, parkingRisk: 62, turnSpeed: 10, yielding: 72 },
};

const ids = {
  vehicleVolume: "vehicle-volume",
  pedestrianVolume: "pedestrian-volume",
  truckShare: "truck-share",
  parkingRisk: "parking-risk",
  turnSpeed: "turn-speed",
  yielding: "yielding",
};

let state = { ...defaults };
let city;
let playing = true;

const container = document.querySelector("#scene-container");
const loading = document.querySelector("#loading");
const loadingMessage = document.querySelector("#loading-message");
const playButton = document.querySelector("#play-toggle");
const reducedMotionControl = document.querySelector("#reduced-motion");
reducedMotionControl.checked = state.reducedMotion;

function formatControlValue(key, value) {
  if (key === "turnSpeed") return `${value} mph`;
  return `${value}%`;
}

function syncControls() {
  for (const [key, id] of Object.entries(ids)) {
    const input = document.querySelector(`#${id}`);
    const output = document.querySelector(`#${id}-value`);
    input.value = state[key];
    output.textContent = formatControlValue(key, state[key]);
  }
  document.querySelector("#auto-rotate").checked = state.autoRotate;
  document.querySelector("#day-night-cycle").checked = state.dayNightCycle;
  document.querySelector("#time-scale").value = String(state.timeScale);
  reducedMotionControl.checked = state.reducedMotion;
}

function applyState(patch) {
  state = { ...state, ...patch };
  syncControls();
  city?.setState(state);
}

function renderMetrics(metrics) {
  document.querySelector("#metric-blocked").textContent = metrics.blocked.toLocaleString();
  document.querySelector("#metric-conflicts").textContent = metrics.conflicts.toLocaleString();
  document.querySelector("#metric-distance").textContent = `${metrics.distance.toFixed(1)} m`;
  document.querySelector("#metric-crossings").textContent = metrics.crossings.toLocaleString();
  document.querySelector("#metric-parking").textContent = metrics.parkingManeuvers.toLocaleString();
  document.querySelector("#metric-bikes").textContent = metrics.bikeTrips.toLocaleString();
  if (Number.isFinite(metrics.hour)) {
    const hours = Math.floor(metrics.hour);
    const minutes = Math.floor((metrics.hour - hours) * 60);
    document.querySelector("#time-status").textContent =
      `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")} · ${metrics.isNight ? "NIGHT" : "DAY"}`;
  }
  if (metrics.comparison) {
    const rows = [
      ["hardened", metrics.comparison.hardened],
      ["sign", metrics.comparison.signOnly],
      ["none", metrics.comparison.none],
    ];
    for (const [prefix, values] of rows) {
      document.querySelector(`#compare-${prefix}-near`).textContent = values.nearMisses.toLocaleString();
      document.querySelector(`#compare-${prefix}-blocked`).textContent = values.blocked.toLocaleString();
      document.querySelector(`#compare-${prefix}-distance`).textContent = `${values.detection.toFixed(1)} m`;
      document.querySelector(`#compare-${prefix}-risk`).textContent = values.crashRiskIndex.toLocaleString();
    }
  }
}

async function initializeScene() {
  try {
    city = await createCityScene(
      container,
      state,
      renderMetrics,
      (message) => { loadingMessage.textContent = message; },
    );
    loading.classList.add("done");
    const resizeObserver = new ResizeObserver(() => city.resize());
    resizeObserver.observe(container);

    const clock = new THREE.Clock();
    function frame() {
      city.update(clock.getDelta());
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  } catch (error) {
    loadingMessage.textContent = `Unable to initialize WebGL: ${error.message}`;
    loading.querySelector(".loader").hidden = true;
    console.error(error);
  }
}

async function initializeData() {
  const status = document.querySelector("#data-status");
  const mode = document.querySelector("#data-mode");
  const period = document.querySelector("#data-period");
  const chart = document.querySelector("#factor-chart");
  const data = await loadCollisionFactors();
  renderFactorChart(chart, data);
  period.textContent = data.period;

  if (data.mode === "live") {
    status.className = "status-chip live";
    status.textContent = "NYC Open Data live";
    mode.textContent = "Live bounded Socrata query";
  } else {
    status.className = "status-chip offline";
    status.textContent = "Data query offline";
    mode.textContent = "No fabricated fallback counts";
    status.title = data.error || "Live data unavailable";
  }
}

for (const [key, id] of Object.entries(ids)) {
  const input = document.querySelector(`#${id}`);
  input.addEventListener("input", () => {
    document.querySelector("#preset").value = "custom";
    applyState({ [key]: Number(input.value) });
  });
}

document.querySelector("#preset").insertAdjacentHTML("beforeend", '<option value="custom" disabled>Custom</option>');
document.querySelector("#preset").addEventListener("change", (event) => {
  applyState(presets[event.target.value] || defaults);
  city?.resetSimulation();
});

playButton.addEventListener("click", () => {
  playing = !playing;
  city?.setRunning(playing);
  playButton.textContent = playing ? "Pause" : "Play";
});

document.querySelector("#reset-sim").addEventListener("click", () => {
  city?.resetSimulation();
});

document.querySelector("#reset-camera").addEventListener("click", () => {
  city?.resetCamera();
});

document.querySelector("#show-sightlines").addEventListener("change", (event) => {
  city?.setSightlines(event.target.checked);
});

document.querySelector("#auto-rotate").addEventListener("change", (event) => {
  applyState({ autoRotate: event.target.checked });
});

document.querySelector("#day-night-cycle").addEventListener("change", (event) => {
  applyState({ dayNightCycle: event.target.checked });
});

document.querySelector("#time-scale").addEventListener("change", (event) => {
  applyState({ timeScale: Number(event.target.value) });
});

reducedMotionControl.addEventListener("change", (event) => {
  applyState({ reducedMotion: event.target.checked });
});

document.querySelector("#run-experiment").addEventListener("click", (event) => {
  const button = event.currentTarget;
  const trials = Number(document.querySelector("#trial-count").value);
  button.disabled = true;
  button.textContent = `Running ${trials.toLocaleString()} trials…`;

  const worker = new Worker("./js/experiment-worker.js");
  worker.onmessage = ({ data }) => {
    const reduction = Math.max(0, data.reduction);
    document.querySelector("#experiment-empty").hidden = true;
    document.querySelector("#experiment-output").hidden = false;
    document.querySelector("#result-reduction").textContent = `${reduction.toFixed(1)}%`;
    document.querySelector("#result-hardened").textContent = data.hardened.toFixed(1);
    document.querySelector("#result-sign").textContent = data.signOnly.toFixed(1);
    document.querySelector("#result-none").textContent = data.noMitigation.toFixed(1);
    document.querySelector("#result-ci").textContent =
      `Hardened vs untreated paired difference: ${data.difference.toFixed(1)} conflicts per 1,000 crossings ` +
      `(approx. 95% CI ${data.lower.toFixed(1)} to ${data.upper.toFixed(1)}), across ${data.trials.toLocaleString()} seeded trials.`;
    button.disabled = false;
    button.textContent = "Run comparison";
    worker.terminate();
  };
  worker.onerror = () => {
    button.disabled = false;
    button.textContent = "Run comparison";
    worker.terminate();
  };
  worker.postMessage({ settings: state, trials });
});

syncControls();
initializeScene();
initializeData();
