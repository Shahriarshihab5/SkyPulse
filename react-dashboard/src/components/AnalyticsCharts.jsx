import React, { useMemo } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  LineChart,
  Line,
  ScatterChart,
  Scatter,
  ZAxis,
  ReferenceLine,
  Legend,
  Cell,
  PieChart,
  Pie,
} from 'recharts';

function CardShell({ title, subtitle, badge, height = '220px', children }) {
  return (
    <div
      className="cockpit-card"
      style={{
        padding: '12px 14px',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
        <div>
          <div className="font-display" style={{ fontSize: '13px', fontWeight: 700, color: 'var(--text-primary)' }}>
            {title}
          </div>
          {subtitle && <div style={{ fontSize: '10.5px', color: 'var(--text-secondary)', marginTop: '1px' }}>{subtitle}</div>}
        </div>
        {badge && (
          <span
            style={{
              fontSize: '10px',
              fontWeight: 700,
              background: 'var(--badge-bg)',
              color: 'var(--badge-text)',
              border: '1px solid var(--badge-border)',
              padding: '2px 7px',
              borderRadius: '999px',
            }}
          >
            {badge}
          </span>
        )}
      </div>
      <div style={{ width: '100%', height }}>{children}</div>
    </div>
  );
}

export function LeftRailCharts({
  theme,
  airlines,
  routesSummary,
  liveFlights,
  selectedAirline,
  selectedRouteType,
  simMinutes,
  onSelectAirline,
}) {
  const palette =
    theme === 'dark'
      ? { UBG: '#38bdf8', AWA: '#ec4899', NVQ: '#a855f7' }
      : { UBG: '#059669', AWA: '#0284c7', NVQ: '#eab308' };

  const shareData = useMemo(() => {
    const map = {};
    airlines.forEach((a) => {
      map[a.airline_id] = {
        airlineId: a.airline_id,
        name: a.airline_name.replace(' Airlines', ''),
        flights: 0,
        passengers: 0,
      };
    });
    routesSummary.forEach((r) => {
      if (selectedRouteType !== 'ALL' && r.routeType !== selectedRouteType) return;
      if (map[r.airlineId]) {
        map[r.airlineId].flights += r.flights;
        map[r.airlineId].passengers += r.passengers;
      }
    });
    return Object.values(map);
  }, [airlines, routesSummary, selectedRouteType]);

  const totalFlights = shareData.reduce((s, d) => s + d.flights, 0);

  const hourlyTraffic = useMemo(() => {
    const hours = Array.from({ length: 24 }, (_, hr) => ({
      hour: hr,
      label: `${String(hr).padStart(2, '0')}:00`,
      flightsInAir: 0,
      airbornePax: 0,
    }));

    liveFlights.forEach((f) => {
      if (selectedAirline !== 'ALL' && f.airlineId !== selectedAirline) return;
      if (selectedRouteType !== 'ALL' && f.routeType !== selectedRouteType) return;

      for (let hr = 0; hr < 24; hr++) {
        const t = hr * 60 + 30;
        let elapsed = t - f.depMins;
        if (elapsed < 0) elapsed += 1440;
        if (elapsed >= 0 && elapsed <= f.durationMins) {
          hours[hr].flightsInAir += 1;
          hours[hr].airbornePax += f.passengers;
        }
      }
    });
    return hours;
  }, [liveFlights, selectedAirline, selectedRouteType]);

  const currentHourLabel = `${String(Math.floor(simMinutes / 60) % 24).padStart(2, '0')}:00`;

  return (
    <div className="cockpit-left-rail" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
      {/* Donut Ring like reference image */}
      <CardShell title="Carrier Flight Share" subtitle="30-day operations split" badge="SHARE" height="175px">
        <div style={{ position: 'relative', width: '100%', height: '100%' }}>
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={shareData}
                dataKey="flights"
                nameKey="name"
                innerRadius={48}
                outerRadius={70}
                paddingAngle={3}
                stroke="none"
                onClick={(d) => onSelectAirline(d.airlineId === selectedAirline ? 'ALL' : d.airlineId)}
                style={{ cursor: 'pointer' }}
              >
                {shareData.map((entry) => (
                  <Cell
                    key={entry.airlineId}
                    fill={palette[entry.airlineId]}
                    fillOpacity={selectedAirline === 'ALL' || selectedAirline === entry.airlineId ? 1 : 0.3}
                  />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  background: 'var(--bg-card)',
                  border: '1px solid var(--border-card)',
                  borderRadius: '8px',
                  fontSize: '11.5px',
                  color: 'var(--text-primary)',
                }}
              />
            </PieChart>
          </ResponsiveContainer>
          <div
            style={{
              position: 'absolute',
              inset: 0,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              pointerEvents: 'none',
            }}
          >
            <span className="tabular-nums font-display" style={{ fontSize: '20px', fontWeight: 800, color: 'var(--text-primary)' }}>
              {totalFlights.toLocaleString()}
            </span>
            <span style={{ fontSize: '10px', color: 'var(--text-secondary)' }}>Flights</span>
          </div>
        </div>
      </CardShell>

      {/* Live 24h Hourly Line Chart right in the front cockpit */}
      <CardShell title="Live 24h Airborne Flow" subtitle="Tracks current radar hour" badge="LIVE SYNC" height="190px">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={hourlyTraffic} margin={{ top: 8, right: 6, left: -18, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" vertical={false} />
            <XAxis dataKey="label" tick={{ fontSize: 9.5, fill: 'var(--text-secondary)' }} interval={5} axisLine={false} tickLine={false} />
            <YAxis tick={{ fontSize: 10, fill: 'var(--text-secondary)' }} axisLine={false} tickLine={false} />
            <Tooltip
              contentStyle={{
                background: 'var(--bg-card)',
                border: '1px solid var(--border-card)',
                borderRadius: '8px',
                fontSize: '11.5px',
              }}
            />
            <ReferenceLine x={currentHourLabel} stroke="var(--accent-warn)" strokeWidth={2} />
            <Line
              type="monotone"
              dataKey="flightsInAir"
              name="Flights in Air"
              stroke="var(--accent-primary)"
              strokeWidth={2.5}
              dot={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </CardShell>
    </div>
  );
}

export default function AnalyticsCharts({
  theme,
  airlines,
  routesSummary,
  dailyTrend,
  selectedAirline,
  selectedRouteType,
  onSelectAirline,
}) {
  const palette =
    theme === 'dark'
      ? { UBG: '#38bdf8', AWA: '#ec4899', NVQ: '#a855f7', rev: '#ec4899', trend1: '#38bdf8', trend2: '#ec4899' }
      : { UBG: '#059669', AWA: '#10b981', NVQ: '#eab308', rev: '#facc15', trend1: '#059669', trend2: '#eab308' };

  const airlineComparison = useMemo(() => {
    const map = {};
    airlines.forEach((a) => {
      map[a.airline_id] = {
        airlineId: a.airline_id,
        name: a.airline_name.replace(' Airlines', ''),
        passengers: 0,
        revenueCrore: 0,
      };
    });

    routesSummary.forEach((r) => {
      if (selectedRouteType !== 'ALL' && r.routeType !== selectedRouteType) return;
      if (!map[r.airlineId]) return;
      map[r.airlineId].passengers += r.passengers;
      map[r.airlineId].revenueCrore += r.revenueBdt / 10000000;
    });

    return Object.values(map).map((d) => ({
      ...d,
      revenueCrore: Number(d.revenueCrore.toFixed(2)),
    }));
  }, [airlines, routesSummary, selectedRouteType]);

  const dailySeries = useMemo(() => {
    const byDate = {};
    dailyTrend.forEach((row) => {
      if (selectedAirline !== 'ALL' && row.airlineId !== selectedAirline) return;
      if (selectedRouteType !== 'ALL' && row.routeType !== selectedRouteType) return;
      if (!byDate[row.date]) {
        byDate[row.date] = { date: row.date.slice(5), passengers: 0, revenueCrore: 0 };
      }
      byDate[row.date].passengers += row.passengers;
      byDate[row.date].revenueCrore += row.revenueBdt / 10000000;
    });
    return Object.values(byDate).map((d) => ({
      ...d,
      revenueCrore: Number(d.revenueCrore.toFixed(2)),
    }));
  }, [dailyTrend, selectedAirline, selectedRouteType]);

  const scatterGroups = useMemo(() => {
    const groups = { UBG: [], AWA: [], NVQ: [] };
    routesSummary.forEach((r) => {
      if (selectedAirline !== 'ALL' && r.airlineId !== selectedAirline) return;
      if (selectedRouteType !== 'ALL' && r.routeType !== selectedRouteType) return;
      if (groups[r.airlineId]) {
        groups[r.airlineId].push({
          route: r.routeCode,
          airline: r.airlineName,
          distanceKm: r.distanceKm,
          avgFareBdt: r.avgFareBdt,
          passengers: r.passengers,
        });
      }
    });
    return groups;
  }, [routesSummary, selectedAirline, selectedRouteType]);

  return (
    <div id="section-charts" className="bottom-analytics-grid">
      <CardShell
        title="Passenger Volume & Income by Airline"
        subtitle="Click a bar to cross-filter"
        badge="30-Day"
      >
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={airlineComparison} margin={{ top: 8, right: 8, left: -10, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" vertical={false} />
            <XAxis dataKey="name" tick={{ fontSize: 11, fill: 'var(--text-secondary)' }} axisLine={false} tickLine={false} />
            <YAxis yAxisId="left" tick={{ fontSize: 10.5, fill: 'var(--text-secondary)' }} axisLine={false} tickLine={false} />
            <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 10.5, fill: 'var(--text-secondary)' }} axisLine={false} tickLine={false} />
            <Tooltip
              contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border-card)', borderRadius: '8px', fontSize: '12px' }}
              formatter={(value, name) =>
                name === 'Income (Cr BDT)' ? [`৳${value} Cr`, name] : [value.toLocaleString(), name]
              }
            />
            <Legend wrapperStyle={{ fontSize: '11px' }} />
            <Bar
              yAxisId="left"
              dataKey="passengers"
              name="Passengers"
              radius={[5, 5, 0, 0]}
              cursor="pointer"
              onClick={(data) => onSelectAirline(data.airlineId === selectedAirline ? 'ALL' : data.airlineId)}
            >
              {airlineComparison.map((entry) => (
                <Cell
                  key={entry.airlineId}
                  fill={palette[entry.airlineId]}
                  fillOpacity={selectedAirline === 'ALL' || selectedAirline === entry.airlineId ? 1 : 0.3}
                />
              ))}
            </Bar>
            <Bar
              yAxisId="right"
              dataKey="revenueCrore"
              name="Income (Cr BDT)"
              fill={palette.rev}
              radius={[5, 5, 0, 0]}
              cursor="pointer"
              onClick={(data) => onSelectAirline(data.airlineId === selectedAirline ? 'ALL' : data.airlineId)}
            />
          </BarChart>
        </ResponsiveContainer>
      </CardShell>

      <CardShell
        title="30-Day Daily Revenue & Passenger Trend"
        subtitle="November 2026 operational curve"
        badge="Line Chart"
      >
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={dailySeries} margin={{ top: 8, right: 8, left: -10, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" vertical={false} />
            <XAxis dataKey="date" tick={{ fontSize: 10, fill: 'var(--text-secondary)' }} interval={4} axisLine={false} tickLine={false} />
            <YAxis yAxisId="left" tick={{ fontSize: 10.5, fill: 'var(--text-secondary)' }} axisLine={false} tickLine={false} />
            <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 10.5, fill: 'var(--text-secondary)' }} axisLine={false} tickLine={false} />
            <Tooltip
              contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border-card)', borderRadius: '8px', fontSize: '12px' }}
              formatter={(val, name) => (name.includes('Income') ? [`৳${val} Cr`, name] : [val.toLocaleString(), name])}
            />
            <Legend wrapperStyle={{ fontSize: '11px' }} />
            <Line yAxisId="left" type="monotone" dataKey="passengers" name="Daily Passengers" stroke={palette.trend1} strokeWidth={2.2} dot={false} />
            <Line yAxisId="right" type="monotone" dataKey="revenueCrore" name="Daily Income (Cr BDT)" stroke={palette.trend2} strokeWidth={2.4} dot={false} />
          </LineChart>
        </ResponsiveContainer>
      </CardShell>

      <CardShell
        title="Route Distance vs. Avg Ticket Fare (BDT)"
        subtitle="Bubble size = 30-day passenger volume"
        badge="Scatter"
      >
        <ResponsiveContainer width="100%" height="100%">
          <ScatterChart margin={{ top: 8, right: 10, left: -6, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" />
            <XAxis type="number" dataKey="distanceKm" name="Distance" unit=" km" tick={{ fontSize: 10.5, fill: 'var(--text-secondary)' }} axisLine={false} tickLine={false} />
            <YAxis type="number" dataKey="avgFareBdt" name="Avg Fare" unit="৳" tick={{ fontSize: 10.5, fill: 'var(--text-secondary)' }} axisLine={false} tickLine={false} />
            <ZAxis type="number" dataKey="passengers" range={[40, 320]} name="Passengers" />
            <Tooltip
              cursor={{ strokeDasharray: '3 3' }}
              contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border-card)', borderRadius: '8px', fontSize: '12px' }}
              formatter={(val, name) => [name === 'Avg Fare' ? `৳${val.toLocaleString()}` : val.toLocaleString(), name]}
              labelFormatter={(_, payload) =>
                payload && payload[0] ? `${payload[0].payload.route} (${payload[0].payload.airline})` : ''
              }
            />
            <Legend wrapperStyle={{ fontSize: '11px' }} />
            <Scatter name="US-Bangla" data={scatterGroups.UBG} fill={palette.UBG} fillOpacity={0.85} />
            <Scatter name="Air Astra" data={scatterGroups.AWA} fill={palette.AWA} fillOpacity={0.85} />
            <Scatter name="NOVOAIR" data={scatterGroups.NVQ} fill={palette.NVQ} fillOpacity={0.9} />
          </ScatterChart>
        </ResponsiveContainer>
      </CardShell>

      <CardShell
        title="Load Factor vs. Avg Fare Comparison"
        subtitle="Route efficiency across carriers"
        badge="Efficiency"
      >
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={routesSummary
              .filter((r) => (selectedAirline === 'ALL' || r.airlineId === selectedAirline) && (selectedRouteType === 'ALL' || r.routeType === selectedRouteType))
              .slice(0, 8)}
            margin={{ top: 8, right: 8, left: -12, bottom: 0 }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" vertical={false} />
            <XAxis dataKey="routeCode" tick={{ fontSize: 10, fill: 'var(--text-secondary)' }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fontSize: 10.5, fill: 'var(--text-secondary)' }} domain={[0, 100]} unit="%" axisLine={false} tickLine={false} />
            <Tooltip contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border-card)', borderRadius: '8px', fontSize: '12px' }} />
            <Legend wrapperStyle={{ fontSize: '11px' }} />
            <Bar dataKey="loadFactorPct" name="Load Factor %" fill={palette.trend1} radius={[4, 4, 0, 0]} />
            <Bar dataKey="onTimePct" name="On-Time %" fill={palette.trend2} radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </CardShell>
    </div>
  );
}
