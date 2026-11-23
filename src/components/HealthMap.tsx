import { useEffect, useMemo, useState } from "react";
import L, { type LatLngExpression } from "leaflet";
import type { Feature, FeatureCollection, Geometry } from "geojson";
import {
  CircleMarker,
  GeoJSON,
  LayerGroup,
  LayersControl,
  MapContainer,
  Popup,
  TileLayer,
  useMap,
} from "react-leaflet";

import boundariesUrl from "@/data/banyumanik-boundaries.geojson?url";
import {
  HEALTH_OBSERVATIONS,
  SIMULATED_MONITORING_SITES,
  type HealthYear,
} from "@/data/health-observations";
import { incidenceBand, incidencePer100k } from "@/lib/health-metrics";

type BoundaryProperties = {
  TITLE: string;
  ID: number;
  ID_DAGRI: string;
};

type BoundaryFeature = Feature<Geometry, BoundaryProperties>;
type BoundaryCollection = FeatureCollection<Geometry, BoundaryProperties>;

type HealthMapProps = {
  year: HealthYear;
  selectedArea: string | null;
  onAreaSelect: (area: string) => void;
};

const initialCenter: LatLngExpression = [-7.067, 110.424];

function displayName(feature: BoundaryFeature) {
  return feature.properties.TITLE.replace(/^Kelurahan\s+/i, "");
}

function AreaViewport({
  boundaries,
  selectedArea,
}: {
  boundaries: BoundaryCollection;
  selectedArea: string | null;
}) {
  const map = useMap();

  useEffect(() => {
    const activeFeature = boundaries.features.find(
      (feature) => displayName(feature) === selectedArea,
    );
    const bounds = L.geoJSON(activeFeature ?? boundaries).getBounds();
    if (bounds.isValid()) {
      map.fitBounds(bounds, {
        paddingTopLeft: [30, 30],
        paddingBottomRight: [30, 30],
        maxZoom: selectedArea ? 14 : 13,
      });
    }
  }, [boundaries, map, selectedArea]);

  return null;
}

function AreaPopup({
  feature,
  year,
  onClose,
}: {
  feature: BoundaryFeature;
  year: HealthYear;
  onClose: () => void;
}) {
  const area = displayName(feature);
  const observation = HEALTH_OBSERVATIONS.find((row) => row.area === area);
  const bounds = L.geoJSON(feature).getBounds();
  if (!observation || !bounds.isValid()) return null;

  const cases = observation.cases[year];
  const rate = incidencePer100k(cases, observation.population);

  return (
    <Popup position={bounds.getCenter()} eventHandlers={{ remove: onClose }}>
      <div className="map-popup">
        <span className="map-popup-kicker">Kelurahan · {year}</span>
        <strong>{area}</strong>
        <div className="map-popup-stats">
          <span>Kasus DBD</span>
          <b>{cases.toLocaleString("id-ID")}</b>
          <span>Penduduk</span>
          <b>{observation.population.toLocaleString("id-ID")}</b>
          <span>Insidens / 100.000</span>
          <b>{rate.toLocaleString("id-ID", { maximumFractionDigits: 1 })}</b>
        </div>
        <span className={`risk-pill risk-${incidenceBand(rate)}`}>
          {incidenceBand(rate) === "priority"
            ? "Prioritas"
            : incidenceBand(rate) === "high"
              ? "Tinggi"
              : incidenceBand(rate) === "watch"
                ? "Waspada"
                : "Rendah"}
        </span>
      </div>
    </Popup>
  );
}

export default function HealthMap({ year, selectedArea, onAreaSelect }: HealthMapProps) {
  const [boundaries, setBoundaries] = useState<BoundaryCollection | null>(null);
  const [loadError, setLoadError] = useState(false);
  const [popupArea, setPopupArea] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetch(boundariesUrl)
      .then((response) => {
        if (!response.ok) throw new Error("Boundary data could not be loaded");
        return response.json() as Promise<BoundaryCollection>;
      })
      .then((data) => {
        if (!cancelled) setBoundaries(data);
      })
      .catch(() => {
        if (!cancelled) setLoadError(true);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    setPopupArea(selectedArea);
  }, [selectedArea]);

  const areaFeatures = boundaries?.features ?? [];
  const popupFeature = areaFeatures.find((feature) => displayName(feature) === popupArea);
  const monitoringMarkers = useMemo(() => {
    if (!boundaries) return [];
    return SIMULATED_MONITORING_SITES.flatMap((site) => {
      const feature = boundaries.features.find((item) => displayName(item) === site.area);
      if (!feature) return [];
      const bounds = L.geoJSON(feature).getBounds();
      return bounds.isValid() ? [{ ...site, position: bounds.getCenter() }] : [];
    });
  }, [boundaries]);

  return (
    <div className="health-map-canvas" aria-label={`Peta kasus DBD Banyumanik tahun ${year}`}>
      <MapContainer
        center={initialCenter}
        zoom={13}
        minZoom={11}
        maxZoom={17}
        scrollWheelZoom
        className="health-map"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {boundaries && (
          <>
            <AreaViewport boundaries={boundaries} selectedArea={selectedArea} />
            <LayersControl position="topright">
              <LayersControl.Overlay checked name="Insidens DBD per kelurahan">
                <LayerGroup>
                  {areaFeatures.map((feature) => {
                    const name = displayName(feature);
                    const observation = HEALTH_OBSERVATIONS.find((row) => row.area === name);
                    const rate = observation
                      ? incidencePer100k(observation.cases[year], observation.population)
                      : 0;
                    const band = incidenceBand(rate);
                    const active = selectedArea === name;
                    return (
                      <GeoJSON
                        key={`${year}-${name}-${active ? "active" : "idle"}`}
                        data={feature}
                        style={() => ({
                          color: active ? "var(--map-focus)" : "var(--map-outline)",
                          weight: active ? 2.5 : 1.1,
                          fillColor: `var(--map-${band})`,
                          fillOpacity: active ? 0.88 : 0.72,
                        })}
                        eventHandlers={{
                          click: () => {
                            setPopupArea(name);
                            onAreaSelect(name);
                          },
                        }}
                      />
                    );
                  })}
                </LayerGroup>
              </LayersControl.Overlay>
              <LayersControl.Overlay checked name="Titik pantau (simulasi)">
                <LayerGroup>
                  {monitoringMarkers.map((site, index) => (
                    <CircleMarker
                      key={site.id}
                      center={site.position}
                      radius={7}
                      pathOptions={{
                        color: "var(--map-point-outline)",
                        weight: 2,
                        fillColor: "var(--map-point)",
                        fillOpacity: 0.95,
                      }}
                    >
                      <Popup>
                        <div className="map-popup">
                          <span className="map-popup-kicker">Lokasi ilustratif</span>
                          <strong>{site.label}</strong>
                          <span>Kelurahan {site.area}</span>
                          <span className="map-popup-footnote">
                            Titik simulasi, bukan lokasi fasilitas nyata.
                          </span>
                        </div>
                      </Popup>
                    </CircleMarker>
                  ))}
                </LayerGroup>
              </LayersControl.Overlay>
            </LayersControl>
            {popupFeature && (
              <AreaPopup feature={popupFeature} year={year} onClose={() => setPopupArea(null)} />
            )}
          </>
        )}
      </MapContainer>
      {loadError && (
        <div className="map-message" role="status">
          Batas wilayah tidak dapat dimuat. Periksa berkas GeoJSON lokal.
        </div>
      )}
      {!boundaries && !loadError && (
        <div className="map-message" role="status">
          Memuat batas kelurahan…
        </div>
      )}
    </div>
  );
}
