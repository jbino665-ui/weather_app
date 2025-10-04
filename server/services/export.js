const PDFDocument = require('pdfkit');
const { Parser } = require('json2csv');
const fs = require('fs');
const path = require('path');

/**
 * Export Service
 * Handles CSV, JSON, and PDF exports
 */

/**
 * Generate CSV export
 */
function generateCSV(data) {
  try {
    const { location, date, likelihoods, historicalData, trends } = data;
    
    // Prepare data for CSV
    const csvData = [];
    
    // Summary row
    csvData.push({
      Type: 'Summary',
      Location: `${location.name || 'Unknown'}`,
      Latitude: location.lat,
      Longitude: location.lon,
      Date: `${date.month}/${date.day}`,
      Condition: 'Very Hot',
      Probability: `${(likelihoods.veryHot.probability * 100).toFixed(1)}%`,
      Threshold: `${likelihoods.veryHot.thresholdF}°F`,
      Description: likelihoods.veryHot.description
    });
    
    csvData.push({
      Type: 'Summary',
      Location: `${location.name || 'Unknown'}`,
      Latitude: location.lat,
      Longitude: location.lon,
      Date: `${date.month}/${date.day}`,
      Condition: 'Very Cold',
      Probability: `${(likelihoods.veryCold.probability * 100).toFixed(1)}%`,
      Threshold: `${likelihoods.veryCold.thresholdF}°F`,
      Description: likelihoods.veryCold.description
    });
    
    csvData.push({
      Type: 'Summary',
      Location: `${location.name || 'Unknown'}`,
      Latitude: location.lat,
      Longitude: location.lon,
      Date: `${date.month}/${date.day}`,
      Condition: 'Very Wet',
      Probability: `${(likelihoods.veryWet.probability * 100).toFixed(1)}%`,
      Threshold: `${likelihoods.veryWet.threshold}mm`,
      Description: likelihoods.veryWet.description
    });
    
    csvData.push({
      Type: 'Summary',
      Location: `${location.name || 'Unknown'}`,
      Latitude: location.lat,
      Longitude: location.lon,
      Date: `${date.month}/${date.day}`,
      Condition: 'Very Windy',
      Probability: `${(likelihoods.veryWindy.probability * 100).toFixed(1)}%`,
      Threshold: `${likelihoods.veryWindy.thresholdMph} mph`,
      Description: likelihoods.veryWindy.description
    });
    
    csvData.push({
      Type: 'Summary',
      Location: `${location.name || 'Unknown'}`,
      Latitude: location.lat,
      Longitude: location.lon,
      Date: `${date.month}/${date.day}`,
      Condition: 'Very Uncomfortable',
      Probability: `${(likelihoods.veryUncomfortable.probability * 100).toFixed(1)}%`,
      Threshold: `${likelihoods.veryUncomfortable.thresholdF}°F heat index`,
      Description: likelihoods.veryUncomfortable.description
    });
    
    const parser = new Parser();
    const csv = parser.parse(csvData);
    
    return csv;
  } catch (error) {
    console.error('CSV generation error:', error);
    throw new Error('Failed to generate CSV');
  }
}

/**
 * Generate JSON export
 */
function generateJSON(data) {
  return JSON.stringify(data, null, 2);
}

/**
 * Generate PDF export
 */
async function generatePDF(data, outputPath) {
  return new Promise((resolve, reject) => {
    try {
      const { location, date, likelihoods, trends } = data;
      
      const doc = new PDFDocument({ margin: 50 });
      const stream = fs.createWriteStream(outputPath);
      
      doc.pipe(stream);
      
      // Title
      doc.fontSize(24)
         .font('Helvetica-Bold')
         .text('NASA Weather Likelihood Report', { align: 'center' });
      
      doc.moveDown();
      
      // Location and Date
      doc.fontSize(12)
         .font('Helvetica')
         .text(`Location: ${location.name || 'Unknown'}`, { continued: false });
      doc.text(`Coordinates: ${location.lat.toFixed(4)}°, ${location.lon.toFixed(4)}°`);
      doc.text(`Date: ${getMonthName(date.month)} ${date.day}`);
      doc.text(`Generated: ${new Date().toLocaleDateString()}`);
      
      doc.moveDown();
      doc.moveTo(50, doc.y).lineTo(550, doc.y).stroke();
      doc.moveDown();
      
      // Weather Likelihood Summary
      doc.fontSize(16)
         .font('Helvetica-Bold')
         .text('Weather Likelihood Summary');
      
      doc.moveDown();
      
      // Very Hot
      addConditionSection(doc, 'Very Hot Conditions', likelihoods.veryHot, '🌡️');
      
      // Very Cold
      addConditionSection(doc, 'Very Cold Conditions', likelihoods.veryCold, '❄️');
      
      // Very Wet
      addConditionSection(doc, 'Very Wet Conditions', likelihoods.veryWet, '🌧️');
      
      // Very Windy
      addConditionSection(doc, 'Very Windy Conditions', likelihoods.veryWindy, '💨');
      
      // Very Uncomfortable
      addConditionSection(doc, 'Very Uncomfortable Conditions', likelihoods.veryUncomfortable, '🥵');
      
      // Trends
      if (trends && (trends.temperature || trends.precipitation || trends.wind)) {
        doc.addPage();
        doc.fontSize(16)
           .font('Helvetica-Bold')
           .text('Historical Trends');
        
        doc.moveDown();
        
        if (trends.temperature) {
          doc.fontSize(12)
             .font('Helvetica-Bold')
             .text('Temperature Trend:');
          doc.font('Helvetica')
             .text(`Change: ${trends.temperature.change > 0 ? '+' : ''}${trends.temperature.change.toFixed(2)}°C (${trends.temperature.percentChange.toFixed(1)}%)`);
          doc.text(`Direction: ${trends.temperature.direction}`);
          doc.text(`${trends.temperature.firstPeriod.years}: ${trends.temperature.firstPeriod.mean.toFixed(1)}°C`);
          doc.text(`${trends.temperature.secondPeriod.years}: ${trends.temperature.secondPeriod.mean.toFixed(1)}°C`);
          doc.moveDown();
        }
        
        if (trends.precipitation) {
          doc.fontSize(12)
             .font('Helvetica-Bold')
             .text('Precipitation Trend:');
          doc.font('Helvetica')
             .text(`Change: ${trends.precipitation.change > 0 ? '+' : ''}${trends.precipitation.change.toFixed(2)}mm (${trends.precipitation.percentChange.toFixed(1)}%)`);
          doc.text(`Direction: ${trends.precipitation.direction}`);
          doc.moveDown();
        }
        
        if (trends.wind) {
          doc.fontSize(12)
             .font('Helvetica-Bold')
             .text('Wind Speed Trend:');
          doc.font('Helvetica')
             .text(`Change: ${trends.wind.change > 0 ? '+' : ''}${trends.wind.change.toFixed(2)}m/s (${trends.wind.percentChange.toFixed(1)}%)`);
          doc.text(`Direction: ${trends.wind.direction}`);
          doc.moveDown();
        }
      }
      
      // Footer
      doc.fontSize(8)
         .font('Helvetica')
         .text('Data Source: NASA POWER Project', 50, doc.page.height - 50, { align: 'center' });
      doc.text('https://power.larc.nasa.gov/', { align: 'center' });
      
      doc.end();
      
      stream.on('finish', () => {
        resolve(outputPath);
      });
      
      stream.on('error', (error) => {
        reject(error);
      });
      
    } catch (error) {
      console.error('PDF generation error:', error);
      reject(error);
    }
  });
}

/**
 * Helper function to add condition section to PDF
 */
function addConditionSection(doc, title, condition, emoji) {
  doc.fontSize(14)
     .font('Helvetica-Bold')
     .text(`${emoji} ${title}`);
  
  doc.fontSize(11)
     .font('Helvetica');
  
  // Probability bar
  const probability = condition.probability;
  const barWidth = 200;
  const filledWidth = barWidth * probability;
  
  const barY = doc.y + 5;
  
  // Background bar
  doc.rect(50, barY, barWidth, 15)
     .fillAndStroke('#e0e0e0', '#999');
  
  // Filled bar (color based on probability)
  let barColor = '#4CAF50'; // Green
  if (probability > 0.7) barColor = '#f44336'; // Red
  else if (probability > 0.5) barColor = '#FF9800'; // Orange
  else if (probability > 0.3) barColor = '#FFC107'; // Yellow
  
  doc.rect(50, barY, filledWidth, 15)
     .fill(barColor);
  
  // Probability text
  doc.fillColor('#000')
     .text(`${(probability * 100).toFixed(0)}%`, 260, barY + 2);
  
  doc.moveDown(2);
  
  doc.text(condition.message);
  doc.text(`Risk Level: ${condition.description}`);
  
  if (condition.stats) {
    doc.text(`Historical Average: ${condition.stats.mean.toFixed(1)}`);
    doc.text(`Range: ${condition.stats.min.toFixed(1)} - ${condition.stats.max.toFixed(1)}`);
  }
  
  doc.moveDown();
}

/**
 * Helper function to get month name
 */
function getMonthName(month) {
  const months = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];
  return months[month - 1] || 'Unknown';
}

module.exports = {
  generateCSV,
  generateJSON,
  generatePDF
};