const { generateEmissionInsight } = require('../services/aiService');

function calculate(req, res) {
  const { electricity, fuel, transportation, manufacturing, waste, travel, industry = 'general' } = req.body;
  const total = (electricity + fuel + transportation + manufacturing + waste + travel) * 0.42;
  const yearly = total * 12;
  const insight = generateEmissionInsight({ yearlyEmissions: yearly, industry });

  return res.json({
    total,
    monthly: total,
    yearly,
    sustainabilityScore: Math.max(0, 100 - yearly / 120),
    recommendation: insight
  });
}

module.exports = { calculate };
