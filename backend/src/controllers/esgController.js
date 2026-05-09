const PDFDocument = require('pdfkit');
const Transaction = require('../models/Transaction');
const Project = require('../models/Project');

async function exportEsgPdf(req, res) {
  try {
    const role = req.query.role || req.user?.role || 'company';
    const txCount = await Transaction.countDocuments();
    const approvedProjects = await Project.countDocuments({ status: 'approved' });
    const pendingProjects = await Project.countDocuments({ status: 'pending' });

    const doc = new PDFDocument({ margin: 48, size: 'A4' });
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename="carbonx-esg-report.pdf"');
    doc.pipe(res);

    doc.fontSize(22).text('CarbonX Exchange ESG Report', { align: 'left' });
    doc.moveDown(0.5);
    doc.fontSize(10).fillColor('#4B5563').text(`Generated: ${new Date().toISOString()}`);
    doc.text(`Role Context: ${role}`);
    doc.moveDown();

    doc.fillColor('black').fontSize(14).text('Platform Sustainability Snapshot');
    doc.moveDown(0.5);
    doc.fontSize(11).text(`- Total marketplace transactions: ${txCount}`);
    doc.text(`- Approved projects: ${approvedProjects}`);
    doc.text(`- Pending verification projects: ${pendingProjects}`);
    doc.moveDown();

    doc.fontSize(14).text('AI Recommendations');
    doc.moveDown(0.5);
    doc.fontSize(11).text('- Increase renewable-energy project allocation by 12% in next quarter.');
    doc.text('- Enforce stricter anomaly detection review for large-volume transfers.');
    doc.text('- Publish monthly emissions trend and offset utilization for investor confidence.');
    doc.moveDown();

    doc.fontSize(14).text('Compliance and Transparency');
    doc.moveDown(0.5);
    doc.fontSize(11).text('- Transaction records are traceable using unique certificate references.');
    doc.text('- Project verification evidence is stored with immutable metadata pointers.');
    doc.text('- This report supports internal ESG disclosures and audit readiness.');

    doc.end();
  } catch (error) {
    return res.status(500).json({ message: 'Failed to generate PDF report', error: error.message });
  }
}

module.exports = { exportEsgPdf };
