import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import { Play, Pause, Radio, Maximize2, Globe, Satellite, Map as MapIcon } from 'lucide-react';

const AIRLINE_COLORS_DARK = {
  UBG: '#38bdf8', // Electric Cyan
  AWA: '#ec4899', // Neon Magenta
  NVQ: '#a855f7', // Violet
};

const AIRLINE_COLORS_LIGHT = {
  UBG: '#047857', // Deep Emerald
  AWA: '#0284c7', // Sky Blue
  NVQ: '#d97706', // Amber
};

function computeArcPoints(origLat, origLon, destLat, destLon, isDomestic, steps = 28) {
  const pts = [];
  const curveAmp = isDomestic ? 0.14 : 1.4;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const offset = Math.sin(t * Math.PI) * curveAmp;
    const lat = origLat + (destLat - origLat) * t + offset * 0.45;
    const lon = origLon + (destLon - origLon) * t;
    pts.push([lat, lon]);
  }
  return pts;
}

function interpolateArc(origLat, origLon, destLat, destLon, t, isDomestic) {
  const curveAmp = isDomestic ? 0.14 : 1.4;
  const offset = Math.sin(t * Math.PI) * curveAmp;
  const lat = origLat + (destLat - origLat) * t + offset * 0.45;
  const lon = origLon + (destLon - origLon) * t;
  return [lat, lon];
}

function computeBearing(lat1, lon1, lat2, lon2) {
  const toRad = (d) => (d * Math.PI) / 180;
  const p1 = toRad(lat1);
  const p2 = toRad(lat2);
  const dl = toRad(lon2 - lon1);
  const y = Math.sin(dl) * Math.cos(p2);
  const x = Math.cos(p1) * Math.sin(p2) - Math.sin(p1) * Math.cos(p2) * Math.cos(dl);
  return ((Math.atan2(y, x) * 180) / Math.PI + 360) % 360;
}

function formatTime(mins) {
  const m = Math.floor(mins) % 1440;
  const hh = Math.floor(m / 60);
  const mm = m % 60;
  const period = hh >= 12 ? 'PM' : 'AM';
  const h12 = hh % 12 === 0 ? 12 : hh % 12;
  return `${String(h12).padStart(2, '0')}:${String(mm).padStart(2, '0')} ${period}`;
}

export default function LiveFlightMap({
  theme,
  airports,
  liveFlights,
  selectedAirline,
  selectedRouteType,
  selectedAirport,
  onSelectAirport,
  simMinutes,
  isPlaying,
  speed,
  onTogglePlay,
  onChangeSpeed,
  onScrubTime,
  onSelectAirline,
  activeFlightsCount,
  airbornePaxCount,
}) {
  const mapContainerRef = useRef(null);
  const mapRef = useRef(null);
  const tileLayerRef = useRef(null);
  const labelLayerRef = useRef(null);
  const staticLayerRef = useRef(null);
  const dynamicLayerRef = useRef(null);

  const [bdZoomOnly, setBdZoomOnly] = useState(true);
  const [mapStyle, setMapStyle] = useState('satellite'); // 'satellite' | 'clean'

  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return;

    const map = L.map(mapContainerRef.current, {
      center: [23.75, 90.35],
      zoom: 7,
      zoomControl: true,
      attributionControl: false,
    });

    tileLayerRef.current = L.tileLayer(
      'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
      { maxZoom: 15 }
    ).addTo(map);

    labelLayerRef.current = L.tileLayer(
      'https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}',
      { maxZoom: 15, opacity: 0.9 }
    ).addTo(map);

    staticLayerRef.current = L.layerGroup().addTo(map);
    dynamicLayerRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !tileLayerRef.current || !labelLayerRef.current) return;

    map.removeLayer(tileLayerRef.current);
    map.removeLayer(labelLayerRef.current);

    if (mapStyle === 'satellite') {
      tileLayerRef.current = L.tileLayer(
        'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
        { maxZoom: 15 }
      ).addTo(map);
      labelLayerRef.current = L.tileLayer(
        'https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}',
        { maxZoom: 15, opacity: 0.9 }
      ).addTo(map);
    } else if (theme === 'dark') {
      // Dark Canvas via Esri Dark Gray Base
      tileLayerRef.current = L.tileLayer(
        'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}',
        { maxZoom: 15 }
      ).addTo(map);
      labelLayerRef.current = L.tileLayer(
        'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Reference/MapServer/tile/{z}/{y}/{x}',
        { maxZoom: 15, opacity: 0.85 }
      ).addTo(map);
    } else {
      tileLayerRef.current = L.tileLayer(
        'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}',
        { maxZoom: 15 }
      ).addTo(map);
      labelLayerRef.current = L.tileLayer(
        'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Reference/MapServer/tile/{z}/{y}/{x}',
        { maxZoom: 15, opacity: 0.85 }
      ).addTo(map);
    }

    tileLayerRef.current.bringToBack();
  }, [mapStyle, theme]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    if (selectedRouteType === 'International') {
      setBdZoomOnly(false);
      map.flyTo([21.5, 80.5], 4, { duration: 0.7 });
    } else if (bdZoomOnly) {
      map.flyTo([23.75, 90.35], 7, { duration: 0.7 });
    } else {
      map.flyTo([21.5, 80.5], 4, { duration: 0.7 });
    }
  }, [selectedRouteType, bdZoomOnly]);

  useEffect(() => {
    const layer = staticLayerRef.current;
    if (!layer) return;
    layer.clearLayers();

    airports.forEach((ap) => {
      if (selectedRouteType === 'Domestic' && ap.region_type !== 'Domestic') return;
      if (selectedRouteType === 'International' && ap.region_type !== 'International' && ap.iata_code !== 'DAC') return;

      const isSelected = ap.iata_code === selectedAirport;
      const isHub = ap.iata_code === 'DAC';
      const marker = L.circleMarker([ap.latitude, ap.longitude], {
        radius: isSelected ? 8 : isHub ? 6 : 4.5,
        color: isSelected ? '#facc15' : '#ffffff',
        weight: isSelected ? 2.5 : 1.5,
        fillColor: isSelected ? '#38bdf8' : isHub ? '#ec4899' : '#34d399',
        fillOpacity: 0.95,
      });
      marker.bindTooltip(
        `<div style="font-size:11px;font-weight:700;color:#0f172a;">${ap.iata_code} — ${ap.city}</div>
         <div style="font-size:10px;color:#475569;">Click for live flights & fares</div>`,
        { direction: 'top', offset: [0, -5] }
      );
      marker.on('click', () => onSelectAirport(ap.iata_code));
      marker.addTo(layer);
    });
  }, [airports, selectedRouteType, selectedAirport, onSelectAirport]);

  const palette = theme === 'dark' || mapStyle === 'satellite' ? AIRLINE_COLORS_DARK : AIRLINE_COLORS_LIGHT;

  useEffect(() => {
    const layer = dynamicLayerRef.current;
    if (!layer) return;
    layer.clearLayers();

    liveFlights.forEach((f) => {
      if (selectedAirline !== 'ALL' && f.airlineId !== selectedAirline) return;
      if (selectedRouteType !== 'ALL' && f.routeType !== selectedRouteType) return;

      let elapsed = simMinutes - f.depMins;
      if (elapsed < 0) elapsed += 1440;
      if (elapsed < 0 || elapsed > f.durationMins) return;

      const progress = elapsed / Math.max(1, f.durationMins);
      const isDomestic = f.routeType === 'Domestic';
      const [oLon, oLat] = f.originCoords;
      const [dLon, dLat] = f.destCoords;
      const color = palette[f.airlineId] || '#38bdf8';

      const arcPts = computeArcPoints(oLat, oLon, dLat, dLon, isDomestic);

      L.polyline(arcPts, {
        color,
        weight: isDomestic ? 2.8 : 2.2,
        opacity: 0.25,
      }).addTo(layer);

      const arcLine = L.polyline(arcPts, {
        color,
        weight: isDomestic ? 2.6 : 2.1,
        opacity: 0.95,
        dashArray: '10, 8',
        className: 'flowing-flight-line',
      });
      arcLine.on('click', () => onSelectAirline(f.airlineId));
      arcLine.addTo(layer);

      const [curLat, curLon] = interpolateArc(oLat, oLon, dLat, dLon, progress, isDomestic);
      const nextT = Math.min(1, progress + 0.025);
      const prevT = Math.max(0, progress - 0.025);
      const [pLat1, pLon1] = interpolateArc(oLat, oLon, dLat, dLon, prevT, isDomestic);
      const [pLat2, pLon2] = interpolateArc(oLat, oLon, dLat, dLon, nextT, isDomestic);
      const bearing = computeBearing(pLat1, pLon1, pLat2, pLon2);

      const planeHtml = `
        <div style="transform: rotate(${bearing}deg); width: 24px; height: 24px; display:flex; align-items:center; justify-content:center; filter: drop-shadow(0 0 6px ${color});">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="${color}" stroke="#ffffff" stroke-width="1.2">
            <path d="M21 16v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z"/>
          </svg>
        </div>
      `;

      const icon = L.divIcon({
        html: planeHtml,
        className: 'plane-marker-icon',
        iconSize: [24, 24],
        iconAnchor: [12, 12],
      });

      const planeMarker = L.marker([curLat, curLon], { icon });
      planeMarker.bindTooltip(
        `<div style="font-size:11px;font-weight:700;color:#0f172a;">${f.flightNumber} • ${f.airlineName}</div>
         <div style="font-size:11px;color:#334155;">${f.origin} (${f.originCity}) → ${f.dest} (${f.destCity})</div>
         <div style="font-size:10px;color:#475569;">${f.aircraft} • Fare ৳${f.fareBdt.toLocaleString()} • ${Math.round(progress * 100)}%</div>`,
        { direction: 'top', offset: [0, -8] }
      );
      planeMarker.on('click', () => onSelectAirline(f.airlineId));
      planeMarker.addTo(layer);
    });
  }, [liveFlights, selectedAirline, selectedRouteType, simMinutes, onSelectAirline, palette]);

  return (
    <div
      className="cockpit-card"
      style={{
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
        height: '100%',
      }}
    >
      {/* Header */}
      <div
        style={{
          padding: '11px 14px',
          borderBottom: '1px solid var(--border-card)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '8px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '5px',
              background: 'var(--badge-bg)',
              color: 'var(--badge-text)',
              border: '1px solid var(--badge-border)',
              fontSize: '10.5px',
              fontWeight: 700,
              padding: '3px 8px',
              borderRadius: '999px',
            }}
          >
            <Radio size={11} /> LIVE RADAR
          </span>
          <span className="font-display" style={{ fontSize: '13.5px', fontWeight: 700, color: 'var(--text-primary)' }}>
            Live Flight Network
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
          <span
            className="tabular-nums"
            style={{
              fontSize: '11px',
              color: 'var(--text-secondary)',
              background: 'var(--bg-pill)',
              padding: '4px 9px',
              borderRadius: '999px',
              fontWeight: 600,
            }}
          >
            <strong style={{ color: 'var(--accent-primary)' }}>{activeFlightsCount}</strong> in air •{' '}
            <strong style={{ color: 'var(--accent-success)' }}>{airbornePaxCount.toLocaleString()}</strong> pax
          </span>

          <button
            onClick={() => setMapStyle((s) => (s === 'satellite' ? 'clean' : 'satellite'))}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '4px',
              border: '1px solid var(--border-card)',
              background: mapStyle === 'satellite' ? 'var(--accent-primary)' : 'var(--bg-pill)',
              color: mapStyle === 'satellite' ? '#070a13' : 'var(--text-primary)',
              fontSize: '11px',
              fontWeight: 700,
              padding: '4px 9px',
              borderRadius: '7px',
              cursor: 'pointer',
            }}
          >
            {mapStyle === 'satellite' ? <Satellite size={12} /> : <MapIcon size={12} />}
            {mapStyle === 'satellite' ? 'Satellite' : 'Vector'}
          </button>

          <button
            onClick={() => setBdZoomOnly((prev) => !prev)}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '4px',
              border: '1px solid var(--border-card)',
              background: 'var(--bg-pill)',
              color: 'var(--text-primary)',
              fontSize: '11px',
              fontWeight: 600,
              padding: '4px 9px',
              borderRadius: '7px',
              cursor: 'pointer',
            }}
          >
            {bdZoomOnly ? <Globe size={12} /> : <Maximize2 size={12} />}
            {bdZoomOnly ? 'Asia/ME' : 'Bangladesh'}
          </button>
        </div>
      </div>

      {/* Map */}
      <div style={{ position: 'relative', flex: 1, minHeight: '360px' }}>
        <div ref={mapContainerRef} style={{ width: '100%', height: '100%', minHeight: '360px' }} />

        <div
          style={{
            position: 'absolute',
            top: '10px',
            right: '10px',
            zIndex: 500,
            background: 'rgba(11, 16, 30, 0.85)',
            backdropFilter: 'blur(8px)',
            border: '1px solid rgba(148, 163, 184, 0.25)',
            borderRadius: '9px',
            padding: '7px 11px',
            display: 'flex',
            flexDirection: 'column',
            gap: '4px',
            fontSize: '11px',
            fontWeight: 600,
            color: '#f8fafc',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '7px' }}>
            <span style={{ width: 11, height: 3, borderRadius: 2, background: palette.UBG, display: 'inline-block' }} />
            <span>US-Bangla</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '7px' }}>
            <span style={{ width: 11, height: 3, borderRadius: 2, background: palette.AWA, display: 'inline-block' }} />
            <span>Air Astra</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '7px' }}>
            <span style={{ width: 11, height: 3, borderRadius: 2, background: palette.NVQ, display: 'inline-block' }} />
            <span>NOVOAIR</span>
          </div>
        </div>
      </div>

      {/* Playback Bar */}
      <div
        style={{
          padding: '9px 14px',
          background: 'var(--bg-card-alt)',
          borderTop: '1px solid var(--border-card)',
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          flexWrap: 'wrap',
        }}
      >
        <button
          onClick={onTogglePlay}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '5px',
            background: 'var(--accent-primary)',
            color: theme === 'dark' ? '#070a13' : '#ffffff',
            border: 'none',
            borderRadius: '7px',
            padding: '6px 12px',
            fontSize: '12px',
            fontWeight: 700,
            cursor: 'pointer',
          }}
        >
          {isPlaying ? <Pause size={13} /> : <Play size={13} />}
          {isPlaying ? 'Pause' : 'Play'}
        </button>

        <div style={{ display: 'inline-flex', background: 'var(--bg-pill)', padding: '2px', borderRadius: '7px', gap: '2px' }}>
          {[1, 5, 15].map((spd) => (
            <button
              key={spd}
              onClick={() => onChangeSpeed(spd)}
              style={{
                padding: '4px 8px',
                fontSize: '11px',
                fontWeight: 600,
                borderRadius: '5px',
                border: 'none',
                background: speed === spd ? 'var(--bg-card)' : 'transparent',
                color: speed === spd ? 'var(--accent-primary)' : 'var(--text-secondary)',
                cursor: 'pointer',
              }}
            >
              {spd}x
            </button>
          ))}
        </div>

        <input
          type="range"
          min={0}
          max={1439}
          value={Math.floor(simMinutes) % 1440}
          onChange={(e) => onScrubTime(Number(e.target.value))}
          style={{ flex: 1, minWidth: '110px', accentColor: 'var(--accent-primary)', cursor: 'pointer' }}
        />

        <div
          className="tabular-nums"
          style={{
            background: 'var(--badge-bg)',
            color: 'var(--badge-text)',
            border: '1px solid var(--badge-border)',
            fontWeight: 700,
            fontSize: '12px',
            padding: '4px 10px',
            borderRadius: '7px',
            minWidth: '78px',
            textAlign: 'center',
          }}
        >
          {formatTime(simMinutes)}
        </div>
      </div>
    </div>
  );
}
