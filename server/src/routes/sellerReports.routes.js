import { Router } from 'express';
import { requireSellerAuth } from '../middleware/authMiddleware.js';
import {
  getFinancialSummary,
  exportReportExcel,
  exportReportPdf,
} from '../services/reportService.js';

const router = Router();

// GET /api/seller/reports/summary - Full financial analysis
router.get('/summary', requireSellerAuth, async (req, res, next) => {
  try {
    const { timeframe = 'month', startDate, endDate } = req.query;
    const summary = await getFinancialSummary({ timeframe, startDate, endDate });

    res.json({
      success: true,
      data: summary,
    });
  } catch (error) {
    next(error);
  }
});

// GET /api/seller/reports/export/excel - Download Excel spreadsheet
router.get('/export/excel', requireSellerAuth, async (req, res, next) => {
  try {
    const { timeframe = 'month', startDate, endDate } = req.query;
    const summary = await getFinancialSummary({ timeframe, startDate, endDate });
    const buffer = await exportReportExcel(summary);

    const filename = `chandra-financial-report-${timeframe}-${new Date().toISOString().split('T')[0]}.xlsx`;

    res.setHeader(
      'Content-Type',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    );
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.send(buffer);
  } catch (error) {
    next(error);
  }
});

// GET /api/seller/reports/export/pdf - Download PDF Statement
router.get('/export/pdf', requireSellerAuth, async (req, res, next) => {
  try {
    const { timeframe = 'month', startDate, endDate } = req.query;
    const summary = await getFinancialSummary({ timeframe, startDate, endDate });
    const pdfBuffer = await exportReportPdf(summary);

    const filename = `chandra-financial-statement-${timeframe}-${new Date().toISOString().split('T')[0]}.pdf`;

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.send(pdfBuffer);
  } catch (error) {
    next(error);
  }
});

export default router;
