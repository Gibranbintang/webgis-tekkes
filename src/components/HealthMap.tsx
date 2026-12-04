import { useEffect, useState } from "react";
import L from "leaflet";
import type { Feature, FeatureCollection, Geometry } from "geojson";
import {
  GeoJSON,
  LayerGroup,
  MapContainer,
  Popup,
  TileLayer,
  ZoomControl,
  useMap,
} from "react-leaflet";

import boundariesUrl from "@/data/banyumanik-boundaries.geojson?url";
import { HEALTH_OBSERVATIONS, type HealthYear } from "@/data/health-observations";
import { formatIndicator, incidenceBand, incidencePer100k } from "@/lib/health-metrics";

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
  showBoundaries: boolean;
  onAreaSelect: (area: string) => void;
};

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
        padding: [22, 22],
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
  const cases = observation?.cases[year] ?? null;
  const population = observation?.population ?? null;
  const rate = incidencePer100k(cases, population);
  const bounds = L.geoJSON(feature).getBounds();
  if (!bounds.isValid()) return null;

  return (
    <Popup position={bounds.getCenter()} eventHandlers={{ remove: onClose }}>
      <div className="map-popup">
        <span className="map-popup-kicker">Kelurahan · {year}</span>
        <strong>{area}</strong>
        <div className="map-popup-stats">
          <span>Kasus DBD</span>
          <b>{cases === null ? "Belum tersedia" : cases.toLocaleString("id-ID")}</b>
          <span>Penduduk</span>
          <b>{population === null ? "Belum tersedia" : population.toLocaleString("id-ID")}</b>
          <span>Insidens / 100.000</span>
          <b>{formatIndicator(rate)}</b>
        </div>
        <span className="map-popup-status">
          {incidenceBand(rate) === null ? "Data indikator belum tersedia" : "Indikator tersedia"}
        </span>
      </div>
    </Popup>
  );
}

export default function HealthMap({
  year,
  selectedArea,
  showBoundaries,
  onAreaSelect,
}: HealthMapProps) {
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

  const districtBounds = boundaries ? L.geoJSON(boundaries).getBounds() : null;
  const areaFeatures = boundaries?.features ?? [];
  const popupFeature = areaFeatures.find((feature) => displayName(feature) === popupArea);

  return (
    <div className="health-map-canvas" aria-label={`Peta wilayah DBD Banyumanik tahun ${year}`}>
      {boundaries && districtBounds?.isValid() && (
        <MapContainer
          center={districtBounds.getCenter()}
          zoom={13}
          minZoom={11}
          maxZoom={16}
          maxBounds={districtBounds.pad(0.16)}
          maxBoundsViscosity={0.9}
          zoomControl={false}
          scrollWheelZoom
          className="health-map"
        >
          <ZoomControl position="topright" />
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <AreaViewport boundaries={boundaries} selectedArea={selectedArea} />
          {showBoundaries && (
            <LayerGroup>
              {areaFeatures.map((feature) => {
                const name = displayName(feature);
                const observation = HEALTH_OBSERVATIONS.find((row) => row.area === name);
                const cases = observation?.cases[year] ?? null;
                const rate = incidencePer100k(cases, observation?.population ?? null);
                const band = incidenceBand(rate);
                const active = selectedArea === name;

                return (
                  <GeoJSON
                    key={`${year}-${name}-${active ? "active" : "idle"}`}
                    data={feature}
                    style={() => ({
                      color: active ? "var(--map-focus)" : "var(--map-outline)",
                      weight: active ? 2 : 1,
                      fillColor: band ? `var(--map-${band})` : "var(--map-unavailable)",
                      fillOpacity: band ? (active ? 0.72 : 0.58) : 0.24,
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
          )}
          {showBoundaries && popupFeature && (
            <AreaPopup feature={popupFeature} year={year} onClose={() => setPopupArea(null)} />
          )}
        </MapContainer>
      )}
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
      {boundaries && !districtBounds?.isValid() && (
        <div className="map-message" role="status">
          Bentuk batas kelurahan tidak valid.
        </div>
      )}
    </div>
  );
}