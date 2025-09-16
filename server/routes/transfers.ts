import type { RequestHandler } from "express";

async function geocode(text: string) {
  const url = new URL("https://nominatim.openstreetmap.org/search");
  url.searchParams.set("q", text);
  url.searchParams.set("format", "json");
  url.searchParams.set("limit", "1");
  const res = await fetch(url.toString(), {
    headers: { "User-Agent": "fusion-starter/1.0 (builder.io demo)" },
  });
  if (!res.ok) throw new Error("Geocode failed");
  const list = (await res.json()) as Array<{ lat: string; lon: string; display_name: string }>;
  if (!list[0]) throw new Error("Location not found");
  const item = list[0];
  return {
    lat: Number(item.lat),
    lon: Number(item.lon),
    display: item.display_name,
  };
}

async function routeDistance(from: { lat: number; lon: number }, to: { lat: number; lon: number }) {
  const url = `https://router.project-osrm.org/route/v1/driving/${from.lon},${from.lat};${to.lon},${to.lat}?overview=false`;
  const res = await fetch(url, { headers: { "User-Agent": "fusion-starter/1.0" } });
  if (!res.ok) throw new Error("Route failed");
  const data = await res.json();
  const route = data?.routes?.[0];
  if (!route) throw new Error("Route not found");
  return { distanceKm: route.distance / 1000, durationMin: route.duration / 60 };
}

const VEHICLES = [
  { id: "vito", name: "Mercedes Standard Vito", pax: 6, luggage: 5, base: 40, perKm: 2.1 },
  { id: "vipvito", name: "Mercedes Vito VIP", pax: 6, luggage: 5, base: 60, perKm: 2.6 },
  { id: "sprinter", name: "Mercedes Sprinter", pax: 12, luggage: 10, base: 80, perKm: 3.0 },
];

function computePrices(distanceKm: number, roundTrip: boolean) {
  return VEHICLES.map((v) => {
    const oneWay = Math.round(v.base + distanceKm * v.perKm);
    const total = roundTrip ? Math.round(oneWay * 2) : oneWay;
    return { ...v, price: total };
  });
}

function buildBbox(from: { lat: number; lon: number }, to: { lat: number; lon: number }) {
  const left = Math.min(from.lon, to.lon) - 0.02;
  const right = Math.max(from.lon, to.lon) + 0.02;
  const bottom = Math.min(from.lat, to.lat) - 0.02;
  const top = Math.max(from.lat, to.lat) + 0.02;
  return { left, right, bottom, top };
}

export const quoteHandler: RequestHandler = async (req, res) => {
  try {
    const { fromText, toText, roundTrip } = req.body as {
      fromText: string;
      toText: string;
      roundTrip?: boolean;
    };
    if (!fromText || !toText) return res.status(400).json({ error: "fromText and toText required" });

    const [from, to] = await Promise.all([geocode(fromText), geocode(toText)]);
    const { distanceKm, durationMin } = await routeDistance(from, to);
    const vehicles = computePrices(distanceKm, Boolean(roundTrip));
    const bb = buildBbox(from, to);
    const mapEmbed = `https://www.openstreetmap.org/export/embed.html?bbox=${bb.left}%2C${bb.bottom}%2C${bb.right}%2C${bb.top}&layer=mapnik&marker=${from.lat}%2C${from.lon}`;

    res.json({
      from,
      to,
      distanceKm: Number(distanceKm.toFixed(2)),
      durationMin: Math.round(durationMin),
      vehicles,
      mapEmbed,
    });
  } catch (e: any) {
    res.status(500).json({ error: e?.message || "quote_failed" });
  }
};
