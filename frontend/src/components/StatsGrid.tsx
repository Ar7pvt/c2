const stats = [
  { label: 'Live CO2 Reduced', value: '128.2M tons' },
  { label: 'Credits Traded', value: '42.8M' },
  { label: 'Verified Projects', value: '6,740' },
  { label: 'Active Companies', value: '12,300' }
];

export function StatsGrid() {
  return (
    <section className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      {stats.map((stat) => (
        <div key={stat.label} className="metric-card">
          <p className="text-sm text-slate-300">{stat.label}</p>
          <p className="text-2xl font-bold text-emerald-300">{stat.value}</p>
        </div>
      ))}
    </section>
  );
}
