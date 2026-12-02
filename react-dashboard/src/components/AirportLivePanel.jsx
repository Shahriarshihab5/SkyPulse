import React, { useMemo, useState } from 'react';
import { Building2, Clock, PlaneTakeoff, PlaneLanding, Search } from 'lucide-react';

export default function AirportLivePanel({
  airports,
  liveFlights,
  selectedAirport,
  onSelectAirport,
  selectedAirline,
  simMinutes,
}) {
  const [query, setQuery] = useState('');
  const airport = airports.find((a) => a.iata_code === selectedAirport) || airports[0];

  const { departures, arrivals } = useMemo(() => {
    const deps = [];
    const arrs = [];
    const q = query.trim().toLowerCase();

    liveFlights.forEach((f) => {
      if (selectedAirline !== 'ALL' && f.airlineId !== selectedAirline) return;
      if (
        q &&
        !f.flightNumber.toLowerCase().includes(q) &&
        !f.dest.toLowerCase().includes(q) &&
        !f.destCity.toLowerCase().includes(q) &&
        !f.airlineName.toLowerCase().includes(q)
      ) {
        return;
      }

      let elapsed = simMinutes - f.depMins;
      if (elapsed < 0) elapsed += 1440;
      const inFlight = elapsed >= 0 && elapsed <= f.durationMins;
      const liveStatus = inFlight ? 'In Flight' : f.status;

      if (f.origin === airport.iata_code) deps.push({ ...f, liveStatus, inFlight });
      if (f.dest === airport.iata_code) arrs.push({ ...f, liveStatus, inFlight });
    });

    deps.sort((a, b) => a.depMins - b.depMins);
    arrs.sort((a, b) => a.depMins - b.depMins);
    return { departures: deps, arrivals: arrs };
  }, [liveFlights, airport.iata_code, selectedAirline, simMinutes, query]);

  return (
    <section id="section-airports" className="cockpit-card" style={{ overflow: 'hidden' }}>
      <div
        style={{
          padding: '12px 16px',
          borderBottom: '1px solid var(--border-card)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '10px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div
            style={{
              width: '30px',
              height: '30px',
              borderRadius: '8px',
              background: 'var(--badge-bg)',
              color: 'var(--badge-text)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Building2 size={15} />
          </div>
          <div>
            <div className="font-display" style={{ fontSize: '14px', fontWeight: 700, color: 'var(--text-primary)' }}>
              Live Airport Schedule & Fares — {airport.iata_code} ({airport.city})
            </div>
            <div style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>
              {airport.airport_name} • Click any airport pill or map dot
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
          <div style={{ position: 'relative' }}>
            <Search size={13} color="var(--text-muted)" style={{ position: 'absolute', left: 9, top: '50%', transform: 'translateY(-50%)' }} />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search flight, city, airline..."
              style={{
                background: 'var(--bg-pill)',
                border: '1px solid var(--border-card)',
                borderRadius: '8px',
                padding: '5px 10px 5px 28px',
                color: 'var(--text-primary)',
                fontSize: '12px',
                outline: 'none',
                width: '190px',
              }}
            />
          </div>

          <span
            className="tabular-nums"
            style={{
              fontSize: '11px',
              fontWeight: 600,
              background: 'var(--badge-bg)',
              color: 'var(--badge-text)',
              padding: '4px 10px',
              borderRadius: '999px',
            }}
          >
            <PlaneTakeoff size={12} style={{ verticalAlign: '-2px', marginRight: 4 }} />
            {departures.length} Dep
          </span>
          <span
            className="tabular-nums"
            style={{
              fontSize: '11px',
              fontWeight: 600,
              background: 'rgba(236, 72, 153, 0.14)',
              color: 'var(--accent-secondary)',
              padding: '4px 10px',
              borderRadius: '999px',
            }}
          >
            <PlaneLanding size={12} style={{ verticalAlign: '-2px', marginRight: 4 }} />
            {arrivals.length} Arr
          </span>
        </div>
      </div>

      {/* Airport Pills */}
      <div
        style={{
          padding: '9px 16px',
          background: 'var(--bg-card-alt)',
          borderBottom: '1px solid var(--border-card)',
          display: 'flex',
          gap: '6px',
          overflowX: 'auto',
        }}
      >
        {airports.slice(0, 14).map((ap) => {
          const active = ap.iata_code === airport.iata_code;
          return (
            <button
              key={ap.iata_code}
              onClick={() => onSelectAirport(ap.iata_code)}
              style={{
                padding: '5px 10px',
                borderRadius: '7px',
                border: active ? '1px solid var(--accent-primary)' : '1px solid var(--border-card)',
                background: active ? 'var(--accent-primary)' : 'var(--bg-card)',
                color: active ? '#070a13' : 'var(--text-secondary)',
                fontSize: '11.5px',
                fontWeight: active ? 700 : 500,
                cursor: 'pointer',
                whiteSpace: 'nowrap',
              }}
            >
              {ap.iata_code} • {ap.city}
            </button>
          );
        })}
      </div>

      {/* Schedule Table */}
      <div style={{ overflowX: 'auto', maxHeight: '260px' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px' }}>
          <thead style={{ position: 'sticky', top: 0, background: 'var(--bg-card-alt)', zIndex: 2 }}>
            <tr style={{ color: 'var(--text-secondary)', textAlign: 'left', borderBottom: '1px solid var(--border-card)' }}>
              <th style={{ padding: '8px 14px', fontWeight: 600 }}>Flight</th>
              <th style={{ padding: '8px 14px', fontWeight: 600 }}>Airline</th>
              <th style={{ padding: '8px 14px', fontWeight: 600 }}>Destination</th>
              <th style={{ padding: '8px 14px', fontWeight: 600 }}>Time (Local)</th>
              <th style={{ padding: '8px 14px', fontWeight: 600 }}>Aircraft</th>
              <th style={{ padding: '8px 14px', fontWeight: 600, textAlign: 'right' }}>Live Fare</th>
              <th style={{ padding: '8px 14px', fontWeight: 600, textAlign: 'right' }}>Status</th>
            </tr>
          </thead>
          <tbody>
            {departures.length === 0 ? (
              <tr>
                <td colSpan={7} style={{ padding: '20px', textAlign: 'center', color: 'var(--text-muted)' }}>
                  No matching departures from {airport.iata_code}. ({arrivals.length} scheduled arrivals)
                </td>
              </tr>
            ) : (
              departures.slice(0, 15).map((f) => (
                <tr key={f.id} style={{ borderBottom: '1px solid var(--border-card)' }}>
                  <td className="tabular-nums" style={{ padding: '8px 14px', fontWeight: 700, color: 'var(--accent-primary)' }}>
                    {f.flightNumber}
                  </td>
                  <td style={{ padding: '8px 14px', fontWeight: 500, color: 'var(--text-primary)' }}>{f.airlineName}</td>
                  <td style={{ padding: '8px 14px', color: 'var(--text-primary)' }}>
                    <strong>{f.dest}</strong> <span style={{ color: 'var(--text-secondary)' }}>({f.destCity})</span>
                  </td>
                  <td className="tabular-nums" style={{ padding: '8px 14px', color: 'var(--text-secondary)' }}>
                    <Clock size={11} style={{ verticalAlign: '-1px', marginRight: 4, color: 'var(--accent-primary)' }} />
                    {f.depTime} → {f.arrTime}
                  </td>
                  <td style={{ padding: '8px 14px', color: 'var(--text-secondary)' }}>{f.aircraft}</td>
                  <td className="tabular-nums" style={{ padding: '8px 14px', textAlign: 'right', fontWeight: 700, color: 'var(--accent-success)' }}>
                    ৳{f.fareBdt.toLocaleString()}
                  </td>
                  <td style={{ padding: '8px 14px', textAlign: 'right' }}>
                    <span
                      style={{
                        fontSize: '10.5px',
                        fontWeight: 700,
                        padding: '2px 8px',
                        borderRadius: '999px',
                        background: f.inFlight ? 'rgba(56, 189, 248, 0.16)' : f.liveStatus === 'On Time' ? 'rgba(52, 211, 153, 0.16)' : 'rgba(236, 72, 153, 0.16)',
                        color: f.inFlight ? 'var(--accent-primary)' : f.liveStatus === 'On Time' ? 'var(--accent-success)' : 'var(--accent-secondary)',
                      }}
                    >
                      {f.inFlight ? '● In Flight' : f.liveStatus}
                    </span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
