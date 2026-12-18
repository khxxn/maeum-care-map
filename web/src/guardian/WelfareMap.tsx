import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { useEffect, useRef } from "react";
import { g } from "./theme";
import { PILDONG, latLng, pinType, typeInfo, visibleFeatures, type ServiceType, type WelfareFeature } from "./welfare";

type Props = {
  features: WelfareFeature[];
  on: ReadonlySet<ServiceType>;
  selectedId: string | null;
  onSelect: (f: WelfareFeature) => void;
};

/** 실제 지도(OSM 타일) + 복지자원 핀. 핀은 캔버스로 그려 1,000개 넘어도 가볍다. */
export default function WelfareMap({ features, on, selectedId, onSelect }: Props) {
  const host = useRef<HTMLDivElement>(null);
  const map = useRef<L.Map | null>(null);
  const pins = useRef<L.LayerGroup | null>(null);
  const select = useRef(onSelect);
  useEffect(() => {
    select.current = onSelect;
  });

  useEffect(() => {
    const m = L.map(host.current!, { preferCanvas: true, zoomControl: false, attributionControl: true }).setView(PILDONG, 13);
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 19, attribution: "© OpenStreetMap" }).addTo(m);
    for (const r of [1000, 2000]) L.circle(PILDONG, { radius: r, color: g.blue, weight: 1.5, dashArray: "6 6", fill: false, interactive: false }).addTo(m);
    L.circleMarker(PILDONG, { radius: 8, color: "#fff", weight: 3, fillColor: g.blue, fillOpacity: 1, interactive: false })
      .bindTooltip("필동 중심", { permanent: true, direction: "bottom", offset: [0, 8], className: "welfare-center" })
      .addTo(m);
    pins.current = L.layerGroup().addTo(m);
    map.current = m;
    return () => {
      m.remove();
      map.current = null;
    };
  }, []);

  useEffect(() => {
    const layer = pins.current;
    if (!layer) return;
    layer.clearLayers();
    for (const f of visibleFeatures(features, on)) {
      const sel = f.id === selectedId;
      L.circleMarker(latLng(f), { radius: sel ? 11 : 7, color: "#fff", weight: sel ? 3 : 2, fillColor: typeInfo(pinType(f, on)).color, fillOpacity: 0.95 })
        .bindTooltip(f.properties.name, { direction: "top" })
        .on("click", () => select.current(f))
        .addTo(layer);
    }
  }, [features, on, selectedId]);

  const recenter = () => map.current?.setView(PILDONG, 13);

  return (
    <>
      <style>{".welfare-center{background:#fff;color:#1957b8;font-size:11px;font-weight:700;border:0;box-shadow:none;padding:2px 8px;border-radius:6px}.welfare-center::before{display:none}"}</style>
      <div ref={host} role="region" aria-label="필동 중심 1km·2km 반경 복지자원 지도" style={{ position: "absolute", inset: 0 }} />
      <button
        aria-label="필동 중심으로"
        onClick={recenter}
        style={{ position: "absolute", right: 16, bottom: 44, zIndex: 1000, width: 48, height: 48, borderRadius: 24, border: 0, background: "#fff", boxShadow: g.shadow, color: g.blue, fontSize: 22, cursor: "pointer" }}
      >
        ⌖
      </button>
    </>
  );
}
