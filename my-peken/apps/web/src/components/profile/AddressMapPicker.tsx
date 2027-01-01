"use client";

import { useEffect, useRef, useState } from "react";
import "leaflet/dist/leaflet.css";
import type * as Leaflet from "leaflet";
import { LocateFixed, MapPin, Search } from "lucide-react";
import {
  SARBAGITA_BOUNDS,
  isWithinSarbagitaBounds,
  reverseGeocodeCoords,
  type ReverseGeocodeResult,
} from "../../services/address.service";
import { Button } from "../ui/button";
import { Spinner } from "../ui/spinner";

interface AddressMapPickerProps {
  latitude: number | null;
  longitude: number | null;
  onChange: (lat: number, lng: number) => void;
  onReverseGeocode: (result: ReverseGeocodeResult) => void;
}

const MAP_VIEWPORT = {
  lat: (SARBAGITA_BOUNDS.minLat + SARBAGITA_BOUNDS.maxLat) / 2,
  lng: (SARBAGITA_BOUNDS.minLng + SARBAGITA_BOUNDS.maxLng) / 2,
  zoom: 10,
} as const;

const PIN_ICON_HTML = `<div style="width:28px;height:28px;border-radius:9999px;background:#2E6F40;border:3px solid #ffffff;box-shadow:0 2px 8px rgba(0,0,0,0.35);display:flex;align-items:center;justify-content:center;"><div style="width:8px;height:8px;border-radius:9999px;background:#ffffff;"></div></div>`;

function createPinMarker(
  L: typeof Leaflet,
  map: Leaflet.Map,
  lat: number,
  lng: number,
  onDragEnd: (lat: number, lng: number) => void,
): Leaflet.Marker {
  const pinIcon = L.divIcon({
    html: PIN_ICON_HTML,
    className: "",
    iconSize: [28, 28],
    iconAnchor: [14, 14],
  });

  const marker = L.marker([lat, lng], {
    draggable: true,
    icon: pinIcon,
  }).addTo(map);

  marker.on("dragend", () => {
    const pos = marker.getLatLng();
    onDragEnd(Number(pos.lat.toFixed(7)), Number(pos.lng.toFixed(7)));
  });

  return marker;
}

export function AddressMapPicker({
  latitude,
  longitude,
  onChange,
  onReverseGeocode,
}: AddressMapPickerProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const leafletRef = useRef<typeof Leaflet | null>(null);
  const mapRef = useRef<Leaflet.Map | null>(null);
  const markerRef = useRef<Leaflet.Marker | null>(null);
  const onChangeRef = useRef(onChange);
  const initialCoordsRef = useRef({ latitude, longitude });

  const [locating, setLocating] = useState(false);
  const [geocoding, setGeocoding] = useState(false);
  const [feedback, setFeedback] = useState<{
    kind: "error" | "info";
    text: string;
  } | null>(null);

  useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);

  useEffect(() => {
    let active = true;

    function placeOrMoveMarker(
      L: typeof Leaflet,
      map: Leaflet.Map,
      lat: number,
      lng: number,
    ) {
      if (markerRef.current) {
        markerRef.current.setLatLng([lat, lng]);
        return markerRef.current;
      }

      const marker = createPinMarker(L, map, lat, lng, (nextLat, nextLng) => {
        onChangeRef.current(nextLat, nextLng);
      });
      markerRef.current = marker;
      return marker;
    }

    async function initMap() {
      const container = containerRef.current;
      if (!container || mapRef.current) return;

      const L = await import("leaflet");
      if (!active || !containerRef.current) return;

      leafletRef.current = L;

      const { latitude: initLat, longitude: initLng } = initialCoordsRef.current;
      const hasInitialCoords = initLat !== null && initLng !== null;

      const map = L.map(containerRef.current, {
        center: hasInitialCoords
          ? [initLat, initLng]
          : [MAP_VIEWPORT.lat, MAP_VIEWPORT.lng],
        zoom: hasInitialCoords ? 14 : MAP_VIEWPORT.zoom,
      });

      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: "&copy; OpenStreetMap contributors",
        maxZoom: 19,
      }).addTo(map);

      L.rectangle(
        [
          [SARBAGITA_BOUNDS.minLat, SARBAGITA_BOUNDS.minLng],
          [SARBAGITA_BOUNDS.maxLat, SARBAGITA_BOUNDS.maxLng],
        ],
        {
          color: "#2E6F40",
          weight: 1.5,
          dashArray: "6 6",
          fillColor: "#2E6F40",
          fillOpacity: 0.04,
          interactive: false,
        },
      ).addTo(map);

      if (hasInitialCoords) {
        placeOrMoveMarker(L, map, initLat, initLng);
      }

      map.on("click", (event: Leaflet.LeafletMouseEvent) => {
        const nextLat = Number(event.latlng.lat.toFixed(7));
        const nextLng = Number(event.latlng.lng.toFixed(7));
        placeOrMoveMarker(L, map, nextLat, nextLng);
        onChangeRef.current(nextLat, nextLng);
      });

      mapRef.current = map;

      setTimeout(() => {
        if (active) {
          map.invalidateSize();
        }
      }, 150);
    }

    void initMap();

    return () => {
      active = false;
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
        markerRef.current = null;
        leafletRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    const L = leafletRef.current;
    if (!map || !L || latitude === null || longitude === null) return;

    const existing = markerRef.current;
    if (!existing) {
      markerRef.current = createPinMarker(
        L,
        map,
        latitude,
        longitude,
        (nextLat, nextLng) => {
          onChangeRef.current(nextLat, nextLng);
        },
      );
      map.panTo([latitude, longitude]);
      return;
    }

    const current = existing.getLatLng();
    if (
      Math.abs(current.lat - latitude) > 1e-6 ||
      Math.abs(current.lng - longitude) > 1e-6
    ) {
      existing.setLatLng([latitude, longitude]);
      map.panTo([latitude, longitude]);
    }
  }, [latitude, longitude]);

  function handleUseGps() {
    if (!("geolocation" in navigator)) {
      setFeedback({
        kind: "error",
        text: "Browser tidak mendukung akses lokasi GPS.",
      });
      return;
    }

    setLocating(true);
    setFeedback(null);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const lat = Number(position.coords.latitude.toFixed(7));
        const lng = Number(position.coords.longitude.toFixed(7));
        onChange(lat, lng);
        mapRef.current?.setView([lat, lng], 16);
        setLocating(false);
        setFeedback({
          kind: "info",
          text: "Titik GPS berhasil dimuat. Geser pin jika perlu penyesuaian.",
        });
      },
      () => {
        setLocating(false);
        setFeedback({
          kind: "error",
          text: "Izin lokasi GPS ditolak atau gagal dideteksi.",
        });
      },
      { enableHighAccuracy: true, timeout: 10000 },
    );
  }

  async function handleReverseGeocode() {
    if (latitude === null || longitude === null) return;

    setGeocoding(true);
    setFeedback(null);

    try {
      const result = await reverseGeocodeCoords(latitude, longitude);
      onReverseGeocode(result);
      setFeedback({
        kind: "info",
        text: "Kolom alamat diperbarui dari titik pin peta.",
      });
    } catch (err) {
      setFeedback({
        kind: "error",
        text:
          err instanceof Error
            ? err.message
            : "Gagal membaca detail alamat dari koordinat.",
      });
    } finally {
      setGeocoding(false);
    }
  }

  const hasCoords = latitude !== null && longitude !== null;
  const inSarbagita = hasCoords && isWithinSarbagitaBounds(latitude, longitude);

  return (
    <div className="space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-semibold text-mypeken-black">
          Pin Lokasi Pengiriman <span className="text-red-600">*</span>
        </span>
        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleUseGps}
            disabled={locating}
            className="border-mypeken-light-gray bg-white text-xs font-medium text-mypeken-black hover:border-mypeken-brand hover:bg-white hover:text-mypeken-brand dark:border-mypeken-light-gray dark:bg-white dark:hover:bg-white"
          >
            {locating ? (
              <Spinner className="size-3.5" />
            ) : (
              <LocateFixed className="size-3.5" aria-hidden="true" />
            )}
            Gunakan GPS Saya
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleReverseGeocode}
            disabled={geocoding || !hasCoords}
            className="border-mypeken-brand/40 bg-emerald-50 text-xs font-medium text-mypeken-brand hover:bg-emerald-100 hover:text-mypeken-brand dark:border-mypeken-brand/40 dark:bg-emerald-50 dark:hover:bg-emerald-100"
          >
            {geocoding ? (
              <Spinner className="size-3.5" />
            ) : (
              <Search className="size-3.5" aria-hidden="true" />
            )}
            Isi Alamat dari Pin
          </Button>
        </div>
      </div>

      <div
        ref={containerRef}
        className="relative z-0 h-56 w-full overflow-hidden rounded-xl border border-mypeken-light-gray bg-neutral-100"
      />

      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        {!hasCoords ? (
          <span className="inline-flex items-center gap-1 font-medium text-mypeken-gray">
            <MapPin className="size-3.5 shrink-0" aria-hidden="true" />
            Klik peta atau gunakan GPS untuk menentukan titik pin lokasi
          </span>
        ) : (
          <>
            <span
              className={`inline-flex items-center gap-1 font-medium ${
                inSarbagita ? "text-mypeken-brand" : "text-mypeken-highligh"
              }`}
            >
              <MapPin className="size-3.5 shrink-0" aria-hidden="true" />
              {inSarbagita ? (
                <>Sudah Pinpoint &middot; Wilayah Sarbagita</>
              ) : (
                "Di luar area jangkauan Sarbagita"
              )}
            </span>
            <span className="font-mono text-[11px] text-mypeken-gray">
              {latitude.toFixed(6)}, {longitude.toFixed(6)}
            </span>
          </>
        )}
      </div>

      {feedback && (
        <p
          role={feedback.kind === "error" ? "alert" : "status"}
          className={`text-xs ${
            feedback.kind === "error"
              ? "text-mypeken-highligh"
              : "text-mypeken-brand"
          }`}
        >
          {feedback.text}
        </p>
      )}
    </div>
  );
}
