function startTicker(io) {
  setInterval(() => {
    const data = [
      { symbol: 'C6-RE', price: Number((20 + Math.random() * 5).toFixed(2)), change: Number((Math.random() * 4 - 2).toFixed(2)) },
      { symbol: 'C6-CC', price: Number((16 + Math.random() * 5).toFixed(2)), change: Number((Math.random() * 4 - 2).toFixed(2)) },
      { symbol: 'C6-WM', price: Number((12 + Math.random() * 5).toFixed(2)), change: Number((Math.random() * 4 - 2).toFixed(2)) }
    ];

    io.emit('market:ticker', data);
  }, 3000);
}

module.exports = { startTicker };
