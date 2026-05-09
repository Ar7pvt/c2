function generateEmissionInsight({ yearlyEmissions, industry }) {
  const baseline = industry === 'manufacturing' ? 8000 : 5000;
  const ratio = yearlyEmissions / baseline;

  if (ratio > 1) {
    return 'AI Insight: Emissions exceed industry baseline. Prioritize renewable power contracts and fleet optimization.';
  }

  if (ratio > 0.7) {
    return 'AI Insight: Performance is near benchmark. Introduce waste-to-energy and smart metering to improve efficiency.';
  }

  return 'AI Insight: Strong performance. Expand verified offsets and publish quarterly ESG disclosures for market credibility.';
}

function detectAnomaly(transactions) {
  const suspicious = transactions.filter((tx) => tx.totalAmount > 1000000 || tx.credits > 100000);
  return {
    flaggedCount: suspicious.length,
    suspicious
  };
}

module.exports = {
  generateEmissionInsight,
  detectAnomaly
};
