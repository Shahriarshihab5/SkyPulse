import React, { useEffect, useMemo, useState } from 'react';
import {
  PlaneTakeoff,
  Users,
  Wallet,
  Gauge,
  Clock,
  RotateCcw,
  Sun,
  Moon,
  Radio,
  Building2,
  BarChart3,
  Plane,
} from 'lucide-react';
import dashboardData from './data/dashboardData.json';
import LiveFlightMap from './components/LiveFlightMap';
import AirlineShowcase from './components/AirlineShowcase';
import AirportLivePanel from './components/AirportLivePanel';
import AnalyticsCharts, { LeftRailCharts } from './components/AnalyticsCharts';

export default function App() {
  const { airlines, airports, liveFlights, dailyTrend, routesSummary } = dashboardData;

  const [theme, setTheme] = useState('dark'); // 'dark' (cockpit) | 'light' (green & white)
  const [selectedAirline, setSelectedAirline] = useState('ALL');
  const [selectedRouteType, setSelectedRouteType] = useState('ALL');
  const [selectedAirport, setSelectedAirport] = useState('DAC');
  const [simMinutes, setSimMinutes] = useState(540);
  const [isPlaying, setIsPlaying] = useState(true);
  const [speed, setSpeed] = useState(5);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  useEffect(() => {
    if (!isPlaying) return;
    let lastTime = performance.now();
    let frameId;

    const tick = (now) => {
      const dtSec = (now - lastTime) / 1000;
      lastTime = now;
      setSimMinutes((prev) => (prev + dtSec * speed * 1.6) % 1440);
      frameId = requestAnimationFrame(tick);
    };

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [isPlaying, speed]);

  const scrollTo = (id) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const liveStats = useMemo(() => {
    let activeFlights = 0;
    let airbornePax = 0;
    liveFlights.forEach((f) => {
      if (selectedAirline !== 'ALL' && f.airlineId !== selectedAirline) return;
      if (selectedRouteType !== 'ALL' && f.routeType !== selectedRouteType) return;
      let elapsed = simMinutes - f.depMins;
      if (elapsed < 0) elapsed += 1440;
      if (elapsed >= 0 && elapsed <= f.durationMins) {
        activeFlights += 1;
        airbornePax += f.passengers;
      }
    });
    return { activeFlights, airbornePax };
  }, [liveFlights, selectedAirline, selectedRouteType, simMinutes]);

  const { kpis, airlineMetrics, filteredRoutes } = useMemo(() => {
    let flights = 0;
    let passengers = 0;
    let capacity = 0;
    let revenueBdt = 0;
    let onTimeWeighted = 0;

    const perAirline = {};
    airlines.forEach((a) => {
      perAirline[a.airline_id] = {
        flights: 0,
        passengers: 0,
        capacity: 0,
        revenueBdt: 0,
        onTimeWeighted: 0,
      };
    });

    const filtered = [];
    routesSummary.forEach((r) => {
      if (selectedRouteType !== 'ALL' && r.routeType !== selectedRouteType) return;

      const pa = perAirline[r.airlineId];
      if (pa) {
        pa.flights += r.flights;
        pa.passengers += r.passengers;
        pa.capacity += r.capacity;
        pa.revenueBdt += r.revenueBdt;
        pa.onTimeWeighted += (r.onTimePct / 100) * r.flights;
      }

      if (selectedAirline !== 'ALL' && r.airlineId !== selectedAirline) return;

      filtered.push(r);
      flights += r.flights;
      passengers += r.passengers;
      capacity += r.capacity;
      revenueBdt += r.revenueBdt;
      onTimeWeighted += (r.onTimePct / 100) * r.flights;
    });

    const airlineMetricsOut = {};
    Object.entries(perAirline).forEach(([id, m]) => {
      airlineMetricsOut[id] = {
        flights: m.flights,
        passengers: m.passengers,
        revenueCrore: m.revenueBdt / 10000000,
        loadFactorPct: m.capacity ? (m.passengers / m.capacity) * 100 : 0,
        onTimePct: m.flights ? (m.onTimeWeighted / m.flights) * 100 : 0,
      };
    });

    filtered.sort((a, b) => b.revenueBdt - a.revenueBdt);

    return {
      kpis: {
        flights,
        passengers,
        revenueCrore: revenueBdt / 10000000,
        loadFactorPct: capacity ? (passengers / capacity) * 100 : 0,
        onTimePct: flights ? (onTimeWeighted / flights) * 100 : 0,
      },
      airlineMetrics: airlineMetricsOut,
      filteredRoutes: filtered.slice(0, 12),
    };
  }, [airlines, routesSummary, selectedAirline, selectedRouteType]);

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', background: 'var(--bg-app)' }}>
      {/* Fast, Sticky Top Bar */}
      <header
        style={{
          background: 'var(--bg-header)',
          backdropFilter: 'blur(12px)',
          borderBottom: '1px solid var(--border-card)',
          padding: '10px 18px',
          position: 'sticky',
          top: 0,
          zIndex: 800,
        }}
      >
        <div
          style={{
            maxWidth: '1540px',
            margin: '0 auto',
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
                width: '34px',
                height: '34px',
                borderRadius: '9px',
                background: 'linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))',
                color: '#ffffff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <PlaneTakeoff size={17} />
            </div>
            <div>
              <h1 className="font-display" style={{ fontSize: '16px', fontWeight: 700, color: 'var(--text-primary)' }}>
                SkyPulse BD
              </h1>
              <p style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>
                US-Bangla • Air Astra • NOVOAIR
              </p>
            </div>
          </div>

          {/* Slicers + Theme Toggle */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
            <div style={{ display: 'inline-flex', background: 'var(--bg-pill)', padding: '3px', borderRadius: '9px', gap: '2px', flexWrap: 'wrap' }}>
              {[
                { id: 'ALL', label: 'All' },
                ...airlines.map((a) => ({ id: a.airline_id, label: a.airline_name.replace(' Airlines', '') })),
              ].map((opt) => {
                const active = selectedAirline === opt.id;
                return (
                  <button
                    key={opt.id}
                    onClick={() => setSelectedAirline(opt.id)}
                    style={{
                      padding: '5px 10px',
                      fontSize: '11.5px',
                      fontWeight: active ? 700 : 500,
                      borderRadius: '7px',
                      border: 'none',
                      background: active ? 'var(--accent-primary)' : 'transparent',
                      color: active ? (theme === 'dark' ? '#070a13' : '#ffffff') : 'var(--text-secondary)',
                      cursor: 'pointer',
                    }}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>

            <div style={{ display: 'inline-flex', background: 'var(--bg-pill)', padding: '3px', borderRadius: '9px', gap: '2px' }}>
              {['ALL', 'Domestic', 'International'].map((rt) => {
                const active = selectedRouteType === rt;
                return (
                  <button
                    key={rt}
                    onClick={() => setSelectedRouteType(rt)}
                    style={{
                      padding: '5px 10px',
                      fontSize: '11.5px',
                      fontWeight: active ? 700 : 500,
                      borderRadius: '7px',
                      border: 'none',
                      background: active ? 'var(--accent-secondary)' : 'transparent',
                      color: active ? '#ffffff' : 'var(--text-secondary)',
                      cursor: 'pointer',
                    }}
                  >
                    {rt === 'ALL' ? 'All Routes' : rt}
                  </button>
                );
              })}
            </div>

            {/* Dark / Light Theme Switch */}
            <button
              onClick={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '5px',
                padding: '6px 11px',
                fontSize: '11.5px',
                fontWeight: 700,
                background: 'var(--bg-pill)',
                color: 'var(--text-primary)',
                border: '1px solid var(--border-card)',
                borderRadius: '8px',
                cursor: 'pointer',
              }}
              title="Switch Dark / Light Theme"
            >
              {theme === 'dark' ? <Sun size={13} color="#facc15" /> : <Moon size={13} color="#065f46" />}
              {theme === 'dark' ? 'Light' : 'Dark'}
            </button>

            {(selectedAirline !== 'ALL' || selectedRouteType !== 'ALL') && (
              <button
                onClick={() => {
                  setSelectedAirline('ALL');
                  setSelectedRouteType('ALL');
                }}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '4px',
                  padding: '6px 9px',
                  fontSize: '11px',
                  fontWeight: 600,
                  background: 'var(--badge-bg)',
                  color: 'var(--badge-text)',
                  border: '1px solid var(--badge-border)',
                  borderRadius: '8px',
                  cursor: 'pointer',
                }}
              >
                <RotateCcw size={12} /> Reset
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main 1-Scan Cockpit */}
      <main
        style={{
          maxWidth: '1540px',
          width: '100%',
          margin: '0 auto',
          padding: '14px 16px 28px',
          display: 'flex',
          flexDirection: 'column',
          gap: '12px',
        }}
      >
        {/* Top KPI Strip */}
        <section className="kpi-strip">
          {[
            { label: 'Total Flights (30d)', value: kpis.flights.toLocaleString(), sub: `${liveStats.activeFlights} airborne now`, icon: PlaneTakeoff },
            { label: 'Total Passengers', value: kpis.passengers.toLocaleString(), sub: `${liveStats.airbornePax.toLocaleString()} airborne now`, icon: Users },
            { label: 'Estimated Income', value: `৳${kpis.revenueCrore.toFixed(2)} Cr`, sub: '30-day ticket revenue', icon: Wallet },
            { label: 'Avg Load Factor', value: `${kpis.loadFactorPct.toFixed(1)}%`, sub: 'Seat capacity utilized', icon: Gauge },
            { label: 'On-Time Performance', value: `${kpis.onTimePct.toFixed(1)}%`, sub: 'Arrivals < 15 mins', icon: Clock },
          ].map((card) => {
            const Icon = card.icon;
            return (
              <div
                key={card.label}
                className="cockpit-card"
                style={{ padding: '12px 14px', display: 'flex', flexDirection: 'column', gap: '4px' }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '11.5px', color: 'var(--text-secondary)', fontWeight: 500 }}>
                  <span>{card.label}</span>
                  <Icon size={14} color="var(--accent-primary)" />
                </div>
                <div className="tabular-nums font-display" style={{ fontSize: '21px', fontWeight: 700, color: 'var(--text-primary)' }}>
                  {card.value}
                </div>
                <div style={{ fontSize: '10.5px', color: 'var(--accent-success)', fontWeight: 600 }}>{card.sub}</div>
              </div>
            );
          })}
        </section>

        {/* Front Stage: Left Charts + Center Satellite Map + Right Carrier Spotlight */}
        <section id="section-radar" className="cockpit-main-grid">
          <LeftRailCharts
            theme={theme}
            airlines={airlines}
            routesSummary={routesSummary}
            liveFlights={liveFlights}
            selectedAirline={selectedAirline}
            selectedRouteType={selectedRouteType}
            simMinutes={simMinutes}
            onSelectAirline={setSelectedAirline}
          />

          <LiveFlightMap
            theme={theme}
            airports={airports}
            liveFlights={liveFlights}
            selectedAirline={selectedAirline}
            selectedRouteType={selectedRouteType}
            selectedAirport={selectedAirport}
            onSelectAirport={setSelectedAirport}
            simMinutes={simMinutes}
            isPlaying={isPlaying}
            speed={speed}
            onTogglePlay={() => setIsPlaying((p) => !p)}
            onChangeSpeed={setSpeed}
            onScrubTime={(val) => {
              setIsPlaying(false);
              setSimMinutes(val);
            }}
            onSelectAirline={(id) => setSelectedAirline((prev) => (prev === id ? 'ALL' : id))}
            activeFlightsCount={liveStats.activeFlights}
            airbornePaxCount={liveStats.airbornePax}
          />

          <AirlineShowcase
            airlines={airlines}
            selectedAirline={selectedAirline}
            onSelectAirline={setSelectedAirline}
            airlineMetrics={airlineMetrics}
          />
        </section>

        {/* Live Airport Schedule & Fare Board */}
        <AirportLivePanel
          airports={airports}
          liveFlights={liveFlights}
          selectedAirport={selectedAirport}
          onSelectAirport={setSelectedAirport}
          selectedAirline={selectedAirline}
          simMinutes={simMinutes}
        />

        {/* Bottom Analytical Charts */}
        <AnalyticsCharts
          theme={theme}
          airlines={airlines}
          routesSummary={routesSummary}
          dailyTrend={dailyTrend}
          selectedAirline={selectedAirline}
          selectedRouteType={selectedRouteType}
          onSelectAirline={setSelectedAirline}
        />

        {/* Top Routes Table */}
        <section className="cockpit-card" style={{ overflow: 'hidden' }}>
          <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--border-card)' }}>
            <div className="font-display" style={{ fontSize: '13.5px', fontWeight: 700, color: 'var(--text-primary)' }}>
              Top Performing Routes (30-Day Income & Load Breakdown)
            </div>
            <div style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>
              Click any row to inspect that carrier
            </div>
          </div>

          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px' }}>
              <thead>
                <tr style={{ background: 'var(--bg-card-alt)', color: 'var(--text-secondary)', textAlign: 'left', borderBottom: '1px solid var(--border-card)' }}>
                  <th style={{ padding: '9px 14px', fontWeight: 600 }}>Airline</th>
                  <th style={{ padding: '9px 14px', fontWeight: 600 }}>Route</th>
                  <th style={{ padding: '9px 14px', fontWeight: 600 }}>Type</th>
                  <th style={{ padding: '9px 14px', fontWeight: 600 }}>Aircraft</th>
                  <th style={{ padding: '9px 14px', fontWeight: 600, textAlign: 'right' }}>Flights</th>
                  <th style={{ padding: '9px 14px', fontWeight: 600, textAlign: 'right' }}>Passengers</th>
                  <th style={{ padding: '9px 14px', fontWeight: 600, textAlign: 'right' }}>Avg Fare</th>
                  <th style={{ padding: '9px 14px', fontWeight: 600, textAlign: 'right' }}>Income (BDT)</th>
                  <th style={{ padding: '9px 14px', fontWeight: 600, textAlign: 'right' }}>Load %</th>
                </tr>
              </thead>
              <tbody>
                {filteredRoutes.map((r, idx) => (
                  <tr
                    key={`${r.airlineId}-${r.routeCode}-${idx}`}
                    onClick={() => setSelectedAirline(r.airlineId)}
                    style={{ borderBottom: '1px solid var(--border-card)', cursor: 'pointer' }}
                  >
                    <td style={{ padding: '9px 14px', fontWeight: 600, color: 'var(--accent-primary)' }}>{r.airlineName}</td>
                    <td style={{ padding: '9px 14px', fontWeight: 600, color: 'var(--text-primary)' }}>
                      {r.routeCode} <span style={{ color: 'var(--text-secondary)', fontWeight: 400 }}>({r.originCity} → {r.destCity})</span>
                    </td>
                    <td style={{ padding: '9px 14px' }}>
                      <span
                        style={{
                          fontSize: '10.5px',
                          fontWeight: 600,
                          padding: '2px 8px',
                          borderRadius: '999px',
                          background: r.routeType === 'Domestic' ? 'var(--badge-bg)' : 'rgba(236, 72, 153, 0.14)',
                          color: r.routeType === 'Domestic' ? 'var(--badge-text)' : 'var(--accent-secondary)',
                        }}
                      >
                        {r.routeType}
                      </span>
                    </td>
                    <td style={{ padding: '9px 14px', color: 'var(--text-secondary)' }}>{r.aircraft}</td>
                    <td className="tabular-nums" style={{ padding: '9px 14px', textAlign: 'right' }}>{r.flights}</td>
                    <td className="tabular-nums" style={{ padding: '9px 14px', textAlign: 'right' }}>{r.passengers.toLocaleString()}</td>
                    <td className="tabular-nums" style={{ padding: '9px 14px', textAlign: 'right' }}>৳{r.avgFareBdt.toLocaleString()}</td>
                    <td className="tabular-nums" style={{ padding: '9px 14px', textAlign: 'right', fontWeight: 700, color: 'var(--accent-success)' }}>
                      ৳{(r.revenueBdt / 10000000).toFixed(2)} Cr
                    </td>
                    <td className="tabular-nums" style={{ padding: '9px 14px', textAlign: 'right' }}>{r.loadFactorPct}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </main>

      {/* Mobile Bottom Navigation Bar (like Instagram/Facebook) */}
      <nav className="mobile-bottom-nav">
        {[
          { label: 'Radar', icon: Radio, target: 'section-radar' },
          { label: 'Carriers', icon: Plane, target: 'section-carriers' },
          { label: 'Airports', icon: Building2, target: 'section-airports' },
          { label: 'Charts', icon: BarChart3, target: 'section-charts' },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.label}
              onClick={() => scrollTo(item.target)}
              style={{
                background: 'transparent',
                border: 'none',
                color: 'var(--text-secondary)',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '2px',
                fontSize: '10.5px',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              <Icon size={17} color="var(--accent-primary)" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
