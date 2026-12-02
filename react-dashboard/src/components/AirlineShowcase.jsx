import React from 'react';
import { Plane, MapPin, Users, Wallet, CheckCircle2, Layers } from 'lucide-react';

const PLANE_IMAGES = {
  UBG: '/planes/us-bangla.jpg',
  AWA: '/planes/air-astra.jpg',
  NVQ: '/planes/novoair.jpg',
};

export default function AirlineShowcase({
  airlines,
  selectedAirline,
  onSelectAirline,
  airlineMetrics,
}) {
  const activeId = selectedAirline === 'ALL' ? 'UBG' : selectedAirline;
  const airline = airlines.find((a) => a.airline_id === activeId) || airlines[0];
  const stats = airlineMetrics[activeId] || {
    flights: 0,
    passengers: 0,
    revenueCrore: 0,
    loadFactorPct: 0,
    onTimePct: 0,
  };

  return (
    <div
      id="section-carriers"
      className="cockpit-card"
      style={{
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
        height: '100%',
      }}
    >
      <div
        style={{
          padding: '11px 14px',
          borderBottom: '1px solid var(--border-card)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <div
            style={{
              width: '26px',
              height: '26px',
              borderRadius: '7px',
              background: 'var(--badge-bg)',
              color: 'var(--badge-text)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Plane size={14} />
          </div>
          <span className="font-display" style={{ fontSize: '13.5px', fontWeight: 700, color: 'var(--text-primary)' }}>
            Carrier Spotlight
          </span>
        </div>
        <span
          style={{
            fontSize: '10.5px',
            fontWeight: 700,
            background: 'var(--badge-bg)',
            color: 'var(--badge-text)',
            border: '1px solid var(--badge-border)',
            padding: '2px 8px',
            borderRadius: '999px',
          }}
        >
          {airline.iata_code} / {airline.icao_code}
        </span>
      </div>

      {/* Carrier Switcher */}
      <div style={{ padding: '10px 12px 0' }}>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: '4px',
            padding: '3px',
            background: 'var(--bg-pill)',
            borderRadius: '9px',
          }}
        >
          {airlines.map((a) => {
            const isActive = a.airline_id === activeId;
            return (
              <button
                key={a.airline_id}
                onClick={() => onSelectAirline(a.airline_id)}
                style={{
                  border: 'none',
                  background: isActive ? 'var(--bg-card)' : 'transparent',
                  color: isActive ? 'var(--accent-primary)' : 'var(--text-secondary)',
                  fontWeight: isActive ? 700 : 500,
                  fontSize: '11px',
                  padding: '6px 4px',
                  borderRadius: '7px',
                  cursor: 'pointer',
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                }}
                title={a.airline_name}
              >
                {a.airline_name.replace(' Airlines', '')}
              </button>
            );
          })}
        </div>
      </div>

      {/* Aircraft Photo */}
      <div style={{ padding: '10px 12px 0' }}>
        <div
          style={{
            position: 'relative',
            height: '155px',
            borderRadius: '10px',
            overflow: 'hidden',
            background: 'var(--bg-card-alt)',
            border: '1px solid var(--border-card)',
          }}
        >
          <img
            src={PLANE_IMAGES[activeId]}
            alt={airline.airline_name}
            style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
          />
          <div
            style={{
              position: 'absolute',
              bottom: 0,
              left: 0,
              right: 0,
              padding: '22px 12px 9px',
              background: 'linear-gradient(transparent, rgba(7, 10, 19, 0.88))',
              color: '#ffffff',
            }}
          >
            <div className="font-display" style={{ fontSize: '14.5px', fontWeight: 700 }}>
              {airline.airline_name}
            </div>
            <div style={{ fontSize: '11px', color: '#cbd5e1', display: 'flex', alignItems: 'center', gap: '4px' }}>
              <MapPin size={11} /> {airline.headquarters}
            </div>
          </div>
        </div>
      </div>

      {/* Metrics */}
      <div style={{ padding: '11px 12px 12px', display: 'flex', flexDirection: 'column', gap: '8px', flex: 1 }}>
        <div style={{ background: 'var(--bg-card-alt)', borderRadius: '8px', padding: '8px 10px', border: '1px solid var(--border-card)' }}>
          <div style={{ fontSize: '10px', textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-muted)', fontWeight: 600 }}>
            Primary Fleet • {airline.fleet_size} Aircraft
          </div>
          <div style={{ fontSize: '11.5px', fontWeight: 600, color: 'var(--text-primary)', marginTop: '2px' }}>
            {airline.primary_aircraft}
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
          <div style={{ background: 'var(--bg-card-alt)', border: '1px solid var(--border-card)', borderRadius: '9px', padding: '8px 10px' }}>
            <div style={{ fontSize: '10.5px', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '4px' }}>
              <Users size={11} color="var(--accent-primary)" /> Passengers
            </div>
            <div className="tabular-nums font-display" style={{ fontSize: '15px', fontWeight: 700, color: 'var(--text-primary)', marginTop: '2px' }}>
              {stats.passengers.toLocaleString()}
            </div>
          </div>

          <div style={{ background: 'var(--bg-card-alt)', border: '1px solid var(--border-card)', borderRadius: '9px', padding: '8px 10px' }}>
            <div style={{ fontSize: '10.5px', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '4px' }}>
              <Wallet size={11} color="var(--accent-secondary)" /> Income
            </div>
            <div className="tabular-nums font-display" style={{ fontSize: '15px', fontWeight: 700, color: 'var(--accent-primary)', marginTop: '2px' }}>
              ৳{stats.revenueCrore.toFixed(1)} Cr
            </div>
          </div>

          <div style={{ background: 'var(--bg-card-alt)', border: '1px solid var(--border-card)', borderRadius: '9px', padding: '8px 10px' }}>
            <div style={{ fontSize: '10.5px', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '4px' }}>
              <Layers size={11} color="var(--accent-tertiary)" /> Load Factor
            </div>
            <div className="tabular-nums font-display" style={{ fontSize: '15px', fontWeight: 700, color: 'var(--text-primary)', marginTop: '2px' }}>
              {stats.loadFactorPct.toFixed(1)}%
            </div>
          </div>

          <div style={{ background: 'var(--bg-card-alt)', border: '1px solid var(--border-card)', borderRadius: '9px', padding: '8px 10px' }}>
            <div style={{ fontSize: '10.5px', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '4px' }}>
              <CheckCircle2 size={11} color="var(--accent-success)" /> On-Time %
            </div>
            <div className="tabular-nums font-display" style={{ fontSize: '15px', fontWeight: 700, color: 'var(--accent-success)', marginTop: '2px' }}>
              {stats.onTimePct.toFixed(1)}%
            </div>
          </div>
        </div>

        {selectedAirline !== 'ALL' && (
          <button
            onClick={() => onSelectAirline('ALL')}
            style={{
              marginTop: 'auto',
              width: '100%',
              padding: '7px',
              background: 'var(--badge-bg)',
              border: '1px solid var(--badge-border)',
              borderRadius: '8px',
              color: 'var(--badge-text)',
              fontSize: '11.5px',
              fontWeight: 700,
              cursor: 'pointer',
            }}
          >
            Show All 3 Carriers
          </button>
        )}
      </div>
    </div>
  );
}
