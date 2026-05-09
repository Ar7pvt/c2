function startTicker(io) {
  setInterval(() => {
    const data = [
      { symbol: 'CRDX-RE', price: Number((20 + Math.random() * 5).toFixed(2)), change: Number((Math.random() * 4 - 2).toFixed(2)) },
      { symbol: 'CRDX-CC', price: Number((16 + Math.random() * 5).toFixed(2)), change: Number((Math.random() * 4 - 2).toFixed(2)) },
      { symbol: 'CRDX-WM', price: Number((12 + Math.random() * 5).toFixed(2)), change: Number((Math.random() * 4 - 2).toFixed(2)) }
    ];

    io.emit('market:ticker', data);
  }, 3000);
}

module.exports = { startTicker };
