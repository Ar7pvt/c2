import { useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import { API_ORIGIN } from '../config';

interface Tick {
  symbol: string;
  price: number;
  change: number;
}

const defaultTicks: Tick[] = [
  { symbol: 'C6-RE', price: 21.3, change: 1.4 },
  { symbol: 'C6-CC', price: 18.6, change: -0.9 },
  { symbol: 'C6-WM', price: 15.2, change: 0.6 }
];

export function MarketTicker() {
  const [ticks, setTicks] = useState(defaultTicks);

  useEffect(() => {
    const socket = io(API_ORIGIN, { autoConnect: false });
    socket.connect();
    socket.on('market:ticker', (incoming: Tick[]) => setTicks(incoming));
    return () => {
      socket.disconnect();
    };
  }, []);

  return (
    <div className="glass mb-6 flex gap-4 overflow-x-auto rounded-xl p-3 text-sm">
      {ticks.map((tick) => (
        <div key={tick.symbol} className="min-w-40 rounded-lg border border-white/10 px-4 py-2">
          <p className="font-semibold text-blue-300">{tick.symbol}</p>
          <p>${tick.price.toFixed(2)}</p>
          <p className={tick.change >= 0 ? 'text-blue-400' : 'text-rose-400'}>{tick.change >= 0 ? '+' : ''}{tick.change}%</p>
        </div>
      ))}
    </div>
  );
}
