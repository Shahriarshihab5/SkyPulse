import React from 'react';
import { ArrowDown, Plane, Sparkles } from 'lucide-react';

const PLANE_IMAGES = {
  UBG: '/planes/us-bangla.jpg',
  AWA: '/planes/air-astra.jpg',
  NVQ: '/planes/novoair.jpg',
};

export default function HeroShowcase({
  airlines,
  airlineMetrics,
  selectedAirline,
  onSelectPlaneAndScroll,
  onScrollToDashboard,
}) {
  return (
    <section
      style={{
        background: 'linear-gradient(180deg, #ffffff 0%, #eff5f1 100%)',
        borderBottom: '1px solid rgba(15, 23, 42, 0.07)',
        padding: '32px 20px 0',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      <div style={{ maxWidth: '1320px', margin: '0 auto', textAlign: 'center' }}>
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            background: '#ecfdf5',
            border: '1px solid #a7f3d0',
            color: '#065f46',
            fontSize: '11.5px',
            fontWeight: 700,
            padding: '5px 14px',
            borderRadius: '999px',
            marginBottom: '14px',
          }}
        >
          <Sparkles size={13} color="#eab308" /> BANGLADESH AVIATION LIVE INTELLIGENCE
        </div>

        <h2
          className="font-display"
          style={{
            fontSize: 'clamp(26px, 4vw, 44px)',
            fontWeight: 800,
            color: '#052e22',
            letterSpacing: '-0.03em',
            lineHeight: 1.12,
            maxWidth: '780px',
            margin: '0 auto 10px',
          }}
        >
          Explore Bangladesh’s Skies in Real Time
        </h2>

        <p
          style={{
            fontSize: '14px',
            color: '#475569',
            maxWidth: '600px',
            margin: '0 auto 28px',
            lineHeight: 1.55,
          }}
        >
          Click any aircraft below to inspect carrier performance, live satellite radar routes, airport schedules, and ticket fares.
        </p>

        {/* Floating Interactive Aircraft Cards */}
        <div className="hero-planes-grid" style={{ maxWidth: '1100px', margin: '0 auto 30px' }}>
          {airlines.map((airline, idx) => {
            const m = airlineMetrics[airline.airline_id] || { passengers: 0, revenueCrore: 0, flights: 0 };
            const isSelected = selectedAirline === airline.airline_id;

            return (
              <div
                key={airline.airline_id}
                onClick={() => onSelectPlaneAndScroll(airline.airline_id)}
                className={`plane-float-${idx}`}
                style={{
                  background: '#ffffff',
                  border: isSelected ? '2px solid #eab308' : '1px solid rgba(15, 23, 42, 0.08)',
                  borderRadius: '18px',
                  padding: '12px',
                  boxShadow: isSelected
                    ? '0 14px 30px rgba(234, 179, 8, 0.2)'
                    : '0 12px 28px rgba(6, 78, 59, 0.08)',
                  cursor: 'pointer',
                  textAlign: 'left',
                  transition: 'transform 0.25s ease, box-shadow 0.25s ease',
                }}
              >
                <div
                  style={{
                    position: 'relative',
                    height: '155px',
                    borderRadius: '12px',
                    overflow: 'hidden',
                    background: '#e9f0ec',
                    marginBottom: '10px',
                  }}
                >
                  <img
                    src={PLANE_IMAGES[airline.airline_id]}
                    alt={airline.airline_name}
                    style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                  />
                  <span
                    style={{
                      position: 'absolute',
                      top: '10px',
                      left: '10px',
                      background: 'rgba(5, 46, 34, 0.85)',
                      color: '#facc15',
                      fontSize: '10.5px',
                      fontWeight: 700,
                      padding: '3px 9px',
                      borderRadius: '999px',
                    }}
                  >
                    {airline.iata_code} • {airline.fleet_size} Aircraft
                  </span>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                  <div className="font-display" style={{ fontSize: '15px', fontWeight: 700, color: '#0f172a' }}>
                    {airline.airline_name}
                  </div>
                  <Plane size={15} color="#059669" />
                </div>

                <div style={{ fontSize: '11.5px', color: '#64748b', marginBottom: '10px' }}>
                  {airline.primary_aircraft}
                </div>

                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    paddingTop: '8px',
                    borderTop: '1px solid rgba(15, 23, 42, 0.06)',
                    fontSize: '11.5px',
                  }}
                >
                  <span className="tabular-nums" style={{ color: '#475569' }}>
                    <strong style={{ color: '#065f46' }}>{m.passengers.toLocaleString()}</strong> pax
                  </span>
                  <span className="tabular-nums" style={{ fontWeight: 700, color: '#047857' }}>
                    ৳{m.revenueCrore.toFixed(1)} Cr
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Curved Emerald CTA Dome (inspired by Agrumea bottom arch) */}
        <div style={{ display: 'flex', justifyContent: 'center' }}>
          <button
            onClick={onScrollToDashboard}
            style={{
              background: '#064e3b',
              color: '#ffffff',
              border: 'none',
              borderTopLeftRadius: '999px',
              borderTopRightRadius: '999px',
              padding: '14px 36px 12px',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              fontSize: '12px',
              fontWeight: 700,
              letterSpacing: '0.06em',
              textTransform: 'uppercase',
              cursor: 'pointer',
              boxShadow: '0 -4px 20px rgba(6, 78, 59, 0.16)',
            }}
          >
            <span>Scroll to Live Radar & Analytics</span>
            <ArrowDown size={14} color="#facc15" />
          </button>
        </div>
      </div>
    </section>
  );
}

