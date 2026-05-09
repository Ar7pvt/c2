import { useMemo, useState } from 'react';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts';

const COLORS = ['#34d399', '#22d3ee', '#818cf8', '#f59e0b', '#f87171', '#14b8a6'];

const INPUT_UNITS = {
  electricity: 'kWh',
  fuel: 'liters',
  transportation: 'km',
  manufacturing: 'kg',
  waste: 'kg',
  travel: 'km'
} as const;

const INPUT_LABELS = {
  electricity: 'Electricity',
  fuel: 'Fuel',
  transportation: 'Transportation',
  manufacturing: 'Manufacturing',
  waste: 'Waste',
  travel: 'Travel'
} as const;

type InputKey = keyof typeof INPUT_UNITS;

type InputsState = Record<InputKey, number>;

export function CalculatorPage() {
  const [inputs, setInputs] = useState<InputsState>({ electricity: 1000, fuel: 500, transportation: 300, manufacturing: 400, waste: 120, travel: 200 });

  const total = useMemo(() => Object.values(inputs).reduce((sum, value) => sum + value, 0) * 0.42, [inputs]);
  const monthly = total;
  const yearly = total * 12;
  const sustainabilityScore = Math.max(0, 100 - yearly / 120);

  const data = Object.entries(inputs).map(([name, value]) => ({ name, value }));

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <section className="metric-card">
        <h2 className="mb-4 text-2xl font-bold">Advanced Carbon Calculator</h2>
        <div className="space-y-3">
          {Object.entries(inputs).map(([key, value]) => {
            const typedKey = key as InputKey;
            return (
              <label key={typedKey} className="block text-sm">
                {INPUT_LABELS[typedKey]} ({INPUT_UNITS[typedKey]})
                <input
                  type="number"
                  value={value}
                  onChange={(e) => setInputs((prev) => ({ ...prev, [typedKey]: Number(e.target.value) }))}
                  className="mt-1 w-full rounded-lg border border-white/20 bg-slate-900/60 p-2"
                />
              </label>
            );
          })}
        </div>
      </section>

      <section className="metric-card">
        <h3 className="text-xl font-semibold">Emission Summary</h3>
        <p className="mt-2">Total CO2: <span className="text-emerald-300">{total.toFixed(2)} tCO2e</span></p>
        <p>Monthly Emissions: {monthly.toFixed(2)} tCO2e</p>
        <p>Yearly Emissions: {yearly.toFixed(2)} tCO2e</p>
        <p>Industry Comparison: {yearly < 6000 ? 'Better than average' : 'Above average'}</p>
        <p>Sustainability Score: {sustainabilityScore.toFixed(0)}/100</p>
        <div className="mt-4 h-64">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={data} dataKey="value" cx="50%" cy="50%" outerRadius={80}>
                {data.map((entry, index) => (
                  <Cell key={`cell-${entry.name}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </section>
    </div>
  );
}
