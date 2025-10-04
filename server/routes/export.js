const express = require('express');
const router = express.Router();
const path = require('path');
const fs = require('fs');
const { generateCSV, generateJSON, generatePDF } = require('../services/export');

/**
 * POST /api/export/csv
 * Export weather data as CSV
 */
router.post('/csv', async (req, res) => {
  try {
    const data = req.body;
    
    if (!data || !data.location || !data.date || !data.likelihoods) {
      return res.status(400).json({ error: 'Invalid data provided' });
    }
    
    const csv = generateCSV(data);
    
    // Set headers for file download
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename="weather-likelihood-${Date.now()}.csv"`);
    
    res.send(csv);
    
  } catch (error) {
    console.error('CSV export error:', error);
    res.status(500).json({
      error: 'Failed to generate CSV',
      message: error.message
    });
  }
});

/**
 * POST /api/export/json
 * Export weather data as JSON
 */
router.post('/json', async (req, res) => {
  try {
    const data = req.body;
    
    if (!data || !data.location || !data.date || !data.likelihoods) {
      return res.status(400).json({ error: 'Invalid data provided' });
    }
    
    const json = generateJSON(data);
    
    // Set headers for file download
    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Content-Disposition', `attachment; filename="weather-likelihood-${Date.now()}.json"`);
    
    res.send(json);
    
  } catch (error) {
    console.error('JSON export error:', error);
    res.status(500).json({
      error: 'Failed to generate JSON',
      message: error.message
    });
  }
});

/**
 * POST /api/export/pdf
 * Export weather data as PDF
 */
router.post('/pdf', async (req, res) => {
  try {
    const data = req.body;
    
    if (!data || !data.location || !data.date || !data.likelihoods) {
      return res.status(400).json({ error: 'Invalid data provided' });
    }
    
    // Create exports directory if it doesn't exist
    const exportsDir = path.join(__dirname, '../../exports');
    if (!fs.existsSync(exportsDir)) {
      fs.mkdirSync(exportsDir, { recursive: true });
    }
    
    const filename = `weather-likelihood-${Date.now()}.pdf`;
    const filepath = path.join(exportsDir, filename);
    
    await generatePDF(data, filepath);
    
    // Send the file
    res.download(filepath, filename, (err) => {
      if (err) {
        console.error('PDF download error:', err);
      }
      
      // Delete the file after sending
      setTimeout(() => {
        if (fs.existsSync(filepath)) {
          fs.unlinkSync(filepath);
        }
      }, 5000);
    });
    
  } catch (error) {
    console.error('PDF export error:', error);
    res.status(500).json({
      error: 'Failed to generate PDF',
      message: error.message
    });
  }
});

module.exports = router;