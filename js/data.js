const DATASET_API = "https://data.cityofnewyork.us/resource/h9gi-nx95.json";

export async function loadCollisionFactors() {
  const params = new URLSearchParams({
    "$select": "contributing_factor_vehicle_1 AS factor, count(*) AS crashes",
    "$where": "crash_date between '2023-01-01T00:00:00.000' and '2025-12-31T23:59:59.999' AND contributing_factor_vehicle_1 IS NOT NULL AND contributing_factor_vehicle_1 != 'Unspecified'",
    "$group": "contributing_factor_vehicle_1",
    "$order": "crashes DESC",
    "$limit": "7",
  });

  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), 9000);
  try {
    const response = await fetch(`${DATASET_API}?${params.toString()}`, {
      headers: { Accept: "application/json" },
      signal: controller.signal,
    });
    if (!response.ok) throw new Error(`NYC Open Data returned ${response.status}`);
    const rows = await response.json();
    const factors = rows
      .map((row) => ({ factor: String(row.factor), crashes: Number(row.crashes) }))
      .filter((row) => row.factor && Number.isFinite(row.crashes));
    if (!factors.length) throw new Error("The bounded query returned no rows.");
    return {
      mode: "live",
      factors,
      period: "NYPD-reported crashes, 2023–2025; top primary factors excluding “Unspecified.”",
      queryUrl: `${DATASET_API}?${params.toString()}`,
    };
  } catch (error) {
    const fallback = await fetch("./data/fallback-collisions.json").then((response) => response.json());
    return {
      mode: "offline",
      factors: fallback.factors,
      period: fallback.message,
      error: error instanceof Error ? error.message : "Live query unavailable.",
    };
  } finally {
    window.clearTimeout(timeout);
  }
}

export function renderFactorChart(container, data) {
  container.replaceChildren();
  if (!data.factors.length) {
    const message = document.createElement("div");
    message.className = "chart-message";
    message.textContent = "Start a local web server with internet access to load the bounded NYC Open Data query. No collision counts are fabricated while offline.";
    container.append(message);
    return;
  }

  const maximum = Math.max(...data.factors.map((row) => row.crashes));
  for (const row of data.factors) {
    const item = document.createElement("div");
    item.className = "bar-row";

    const label = document.createElement("span");
    label.title = row.factor;
    label.textContent = row.factor;

    const track = document.createElement("div");
    track.className = "bar-track";
    const bar = document.createElement("i");
    bar.style.width = `${Math.max(2, row.crashes / maximum * 100)}%`;
    track.append(bar);

    const value = document.createElement("strong");
    value.textContent = new Intl.NumberFormat("en-US", { notation: "compact" }).format(row.crashes);

    item.append(label, track, value);
    container.append(item);
  }
}
