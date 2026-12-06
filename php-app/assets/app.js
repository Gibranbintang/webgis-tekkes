(function () {
    "use strict";

    // Set this to the property that contains the district name in semarang-kecamatan.geojson.
    const DISTRICT_NAME_PROPERTY = "KECAMATAN";
    const BOUNDS_FILE = "data/semarang-kecamatan.geojson";
    const DBD_FILE = "data/dbd-kecamatan.json";
    const CLASS_BREAKS = [5, 10, 15, 20, 30];
    const colors = [
        "#c6e4cf",
        "#9fd2a8",
        "#74bd8e",
        "#4ca875",
        "#328e67",
        "#176847",
        "#e8e9e9",
    ];

    const mapMessage = document.getElementById("map-message");
    const dataElement = document.getElementById("dbd-data");
    let data;

    try {
        data = JSON.parse(dataElement.textContent);
        if (!Array.isArray(data.tahun) || !Array.isArray(data.kecamatan) || !data.kota) {
            throw new Error("Struktur dbd-kecamatan.json tidak valid.");
        }
    } catch (error) {
        showMapError("Data DBD tidak dapat dibaca.", "Gagal membaca dbd-kecamatan.json:", error);
        return;
    }

    let selectedYear = 2025;
    let selectedArea = null;
    let sortKey = "peringkat";
    let sortDirection = 1;
    let boundaries = null;
    let boundaryLayer = null;
    let popup = null;

    const map = L.map("map", {
        minZoom: 9,
        maxZoom: 16,
        maxBoundsViscosity: 1,
        zoomControl: false,
        scrollWheelZoom: true,
        center: [-7.0, 110.42],
        zoom: 11,
    });
    L.control.zoom({ position: "topright" }).addTo(map);
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19,
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    }).addTo(map);

    function showMapError(message, logLabel, error) {
        const status = document.getElementById("map-data-status");
        if (status) status.textContent = message;
        if (mapMessage) {
            mapMessage.hidden = false;
            mapMessage.textContent = message;
        }
        console.error(logLabel || "Gagal memuat peta:", error || "");
    }

    function normalisasiNama(value) {
        let name = String(value == null ? "" : value)
            .toLowerCase()
            .trim()
            .replace(/\s+/g, " ");
        name = name.replace(/^kecamatan\s+/, "").replace(/^kec\.\s*/, "");
        name = name.replace(/^semarang\s+/, "semarang ");
        if (name === "gajah mungkur") name = "gajahmungkur";
        if (name === "smg") name = "semarang";
        return name.trim();
    }

    function formatNumber(value) {
        if (value === null || value === undefined || value === "") return "-";
        return Number(value).toLocaleString("id-ID", { maximumFractionDigits: 2 });
    }

    function formatInteger(value) {
        if (value === null || value === undefined || value === "") return "-";
        return Number(value).toLocaleString("id-ID", { maximumFractionDigits: 0 });
    }

    function observationFor(name) {
        const normalized = normalisasiNama(name);
        return data.kecamatan.find(function (area) {
            return normalisasiNama(area.nama) === normalized;
        }) || null;
    }

    function displayName(feature) {
        if (!feature || !feature.properties) return "";
        return String(feature.properties[DISTRICT_NAME_PROPERTY] ?? "");
    }

    function bandIndex(rate) {
        if (rate === null || rate === undefined) return null;
        if (rate <= CLASS_BREAKS[0]) return 0;
        if (rate <= CLASS_BREAKS[1]) return 1;
        if (rate <= CLASS_BREAKS[2]) return 2;
        if (rate <= CLASS_BREAKS[3]) return 3;
        if (rate <= CLASS_BREAKS[4]) return 4;
        return 5;
    }

    function renderSummary() {
        const city = data.kota[String(selectedYear)];
        setText('[data-summary="cases"]', city ? formatInteger(city.total_kasus) : "-");
        setText('[data-summary="deaths"]', city ? formatInteger(city.meninggal) : "-");
        setText('[data-summary="population"]', city ? formatInteger(city.penduduk_terwakili) : "-");
        setText('[data-summary="rate"]', city ? formatNumber(city.insidens) : "-");
        setText('[data-summary="year"]', String(selectedYear));
        document.querySelector(".metric-grid").setAttribute("aria-label", "Ringkasan Kota Semarang tahun " + selectedYear);
    }

    function setText(selector, value) {
        const element = document.querySelector(selector);
        if (element) element.textContent = value;
    }

    function sortedRows() {
        const rows = data.kecamatan.map(function (area) {
            const yearData = area.data[String(selectedYear)] || {};
            return {
                nama: area.nama,
                total_kasus: yearData.total_kasus ?? null,
                meninggal: yearData.meninggal ?? null,
                penduduk_terwakili: yearData.penduduk_terwakili ?? null,
                insidens: yearData.insidens ?? null,
                peringkat: yearData.peringkat ?? null,
            };
        });

        return rows.sort(function (a, b) {
            let comparison;
            if (sortKey === "nama") {
                comparison = a.nama.localeCompare(b.nama, "id");
            } else {
                if (a[sortKey] === null && b[sortKey] === null) comparison = 0;
                else if (a[sortKey] === null) return 1;
                else if (b[sortKey] === null) return -1;
                else comparison = a[sortKey] - b[sortKey];
            }
            return comparison * sortDirection;
        });
    }

    function renderRanking() {
        const body = document.querySelector("[data-ranking-body]");
        body.replaceChildren();
        sortedRows().forEach(function (item) {
            const row = document.createElement("tr");
            row.dataset.areaRow = item.nama;
            if (selectedArea === item.nama) row.classList.add("is-selected");

            const rank = document.createElement("td");
            rank.className = "rank-index";
            rank.textContent = item.peringkat === null ? "-" : String(item.peringkat);

            const nameCell = document.createElement("td");
            const button = document.createElement("button");
            button.className = "ranking-area-button";
            button.type = "button";
            button.dataset.area = item.nama;
            button.setAttribute("aria-label", "Tampilkan Kecamatan " + item.nama + " pada peta");
            button.setAttribute("aria-pressed", String(selectedArea === item.nama));
            button.textContent = item.nama;
            nameCell.append(button);

            const rate = document.createElement("td");
            rate.className = "rate-cell";
            rate.textContent = formatNumber(item.insidens);

            row.append(rank, nameCell, rate);
            body.append(row);
        });
        setText("[data-ranking-description]", "Urut " +
            (sortKey === "nama" ? "nama " : (sortKey === "peringkat" ? "peringkat " : "insidens ")) +
            (sortDirection === 1 ? "naik" : "turun") + " · " + selectedYear);
    }

    function popupContent(name) {
        const observation = observationFor(name);
        const yearData = observation ? (observation.data[String(selectedYear)] || {}) : {};
        const wrapper = document.createElement("div");
        wrapper.className = "map-popup";
        const kicker = document.createElement("span");
        kicker.className = "map-popup-kicker";
        kicker.textContent = "Kecamatan · " + selectedYear;
        const title = document.createElement("strong");
        title.textContent = name;
        const stats = document.createElement("div");
        stats.className = "map-popup-stats";
        [
            ["Total kasus", formatInteger(yearData.total_kasus)],
            ["Meninggal", formatInteger(yearData.meninggal)],
            ["Penduduk terwakili", formatInteger(yearData.penduduk_terwakili)],
            ["Insidens / 100.000", formatNumber(yearData.insidens)],
            ["Peringkat", yearData.peringkat == null ? "-" : yearData.peringkat + " dari 16"],
        ].forEach(function (pair) {
            const label = document.createElement("span");
            label.textContent = pair[0];
            const value = document.createElement("b");
            value.textContent = pair[1];
            stats.append(label, value);
        });
        const status = document.createElement("span");
        status.className = "map-popup-status";
        status.textContent = yearData.insidens == null ? "Tidak ada data" : "Indikator tersedia";
        wrapper.append(kicker, title, stats, status);
        return wrapper;
    }

    function styleFeature(feature) {
        const name = displayName(feature);
        const observation = observationFor(name);
        const yearData = observation ? (observation.data[String(selectedYear)] || {}) : null;
        const band = bandIndex(yearData ? yearData.insidens : null);
        const active = selectedArea === name;
        return {
            color: active ? "#164d35" : "#35464a",
            weight: active ? 2.5 : 1.5,
            fillColor: band === null ? colors[6] : colors[band],
            fillOpacity: band === null ? 0.65 : (active ? 0.78 : 0.68),
        };
    }

    function updateSelection(name, shouldZoom) {
        selectedArea = name;
        renderRanking();
        if (boundaryLayer) boundaryLayer.setStyle(styleFeature);
        if (popup) {
            map.closePopup(popup);
            popup = null;
        }
        if (!name || !boundaries || !document.getElementById("boundaries-toggle").checked) return;
        const feature = boundaries.features.find(function (item) {
            return displayName(item) === name;
        });
        if (!feature) return;
        if (shouldZoom) {
            const selectedBounds = L.geoJSON(feature).getBounds();
            if (selectedBounds.isValid()) map.fitBounds(selectedBounds, { padding: [22, 22], maxZoom: 14 });
        }
        const center = L.geoJSON(feature).getBounds().getCenter();
        popup = L.popup({ maxWidth: 290 }).setLatLng(center).setContent(popupContent(name)).openOn(map);
    }

    function renderBoundaries() {
        if (!boundaries) return;
        if (boundaryLayer) map.removeLayer(boundaryLayer);
        boundaryLayer = L.geoJSON(boundaries, {
            style: styleFeature,
            onEachFeature: function (feature, layer) {
                const name = displayName(feature);
                layer.bindTooltip(name, { sticky: true });
                layer.on("mouseover", function () {
                    layer.setStyle({
                        color: "#173f32",
                        weight: 2.5,
                        fillOpacity: 0.78,
                    });
                    if (typeof layer.bringToFront === "function") layer.bringToFront();
                });
                layer.on("mouseout", function () {
                    boundaryLayer.resetStyle(layer);
                });
                layer.on("click", function () {
                    updateSelection(name, false);
                });
            },
        });
        if (document.getElementById("boundaries-toggle").checked) boundaryLayer.addTo(map);
    }

    document.querySelector(".year-buttons").addEventListener("click", function (event) {
        const button = event.target.closest("[data-year]");
        if (!button) return;
        selectedYear = Number(button.dataset.year);
        selectedArea = null;
        document.querySelectorAll(".year-button").forEach(function (yearButton) {
            const active = yearButton === button;
            yearButton.classList.toggle("is-active", active);
            yearButton.setAttribute("aria-pressed", String(active));
        });
        renderSummary();
        renderRanking();
        renderBoundaries();
    });

    document.querySelector("[data-ranking-body]").addEventListener("click", function (event) {
        const button = event.target.closest("[data-area]");
        if (button) updateSelection(button.dataset.area, true);
    });

    document.querySelectorAll("[data-sort]").forEach(function (button) {
        button.addEventListener("click", function () {
            const nextKey = button.dataset.sort;
            sortDirection = sortKey === nextKey ? -sortDirection : (nextKey === "nama" ? 1 : 1);
            sortKey = nextKey;
            renderRanking();
        });
    });

    document.getElementById("boundaries-toggle").addEventListener("change", function (event) {
        if (event.target.checked) {
            if (boundaryLayer) boundaryLayer.addTo(map);
        } else {
            selectedArea = null;
            renderRanking();
            if (boundaryLayer) map.removeLayer(boundaryLayer);
            if (popup) map.closePopup(popup);
            popup = null;
        }
    });

    Promise.all([
        fetch(DBD_FILE, { headers: { "Accept": "application/json" } }),
        fetch(BOUNDS_FILE, { headers: { "Accept": "application/geo+json, application/json" } }),
    ]).then(function (responses) {
        if (!responses[0].ok) throw new Error("dbd-kecamatan.json gagal dibaca: " + responses[0].status);
        if (!responses[1].ok) throw new Error("semarang-kecamatan.geojson belum tersedia: " + responses[1].status);
        return Promise.all([responses[0].json(), responses[1].json()]);
    }).then(function (values) {
        if (JSON.stringify(values[0]) !== JSON.stringify(data)) {
            data = values[0];
        }
        const geojson = values[1];
        if (!geojson || geojson.type !== "FeatureCollection" || !Array.isArray(geojson.features)) {
            throw new Error("GeoJSON batas wilayah tidak valid.");
        }

        boundaries = geojson;
        const featureProperties = boundaries.features.map(function (feature) {
            return feature.properties || {};
        });
        const missingPropertyCount = featureProperties.filter(function (properties) {
            return properties[DISTRICT_NAME_PROPERTY] == null;
        }).length;
        if (missingPropertyCount > 0) {
            console.warn("Konstanta DISTRICT_NAME_PROPERTY tidak cocok. " + missingPropertyCount +
                " fitur tidak memiliki properti \"" + DISTRICT_NAME_PROPERTY + "\".");
        }

        const unmatchedFeatures = [];
        boundaries.features.forEach(function (feature) {
            const name = displayName(feature);
            if (!observationFor(name)) unmatchedFeatures.push(name || "(nama kosong)");
        });
        if (unmatchedFeatures.length) {
            console.warn("Fitur GeoJSON tanpa pasangan data DBD:", unmatchedFeatures);
        }

        const districtLayer = L.geoJSON(boundaries);
        const districtBounds = districtLayer.getBounds();
        if (!districtBounds.isValid()) throw new Error("Batas wilayah tidak memiliki koordinat yang valid.");
        map.fitBounds(districtBounds, { padding: [12, 12], maxZoom: 12 });
        map.setMaxBounds(districtBounds.pad(0.02));
        renderBoundaries();
        mapMessage.hidden = true;
        document.getElementById("map-data-status").textContent =
            unmatchedFeatures.length
                ? "Sebagian kecamatan tidak memiliki pasangan data dan ditampilkan abu-abu."
                : "Peta menampilkan data DBD tahun " + selectedYear + ".";
    }).catch(function (error) {
        showMapError(
            "Batas wilayah tidak dapat dimuat. Sediakan php-app/data/semarang-kecamatan.geojson.",
            "Gagal memuat GeoJSON/data DBD:",
            error
        );
    });

    renderSummary();
    renderRanking();
}());
