import React, { useState } from 'react';
import { exportCSV, exportJSON, exportPDF } from '../services/api';

const ExportButtons = ({ data }) => {
  const [exporting, setExporting] = useState(null);

  const handleExport = async (format) => {
    setExporting(format);
    try {
      switch (format) {
        case 'csv':
          await exportCSV(data);
          break;
        case 'json':
          await exportJSON(data);
          break;
        case 'pdf':
          await exportPDF(data);
          break;
        default:
          break;
      }
    } catch (error) {
      alert(`Failed to export ${format.toUpperCase()}: ${error.message}`);
    } finally {
      setExporting(null);
    }
  };

  return (
    <div className="flex space-x-2">
      <button
        onClick={() => handleExport('csv')}
        disabled={exporting === 'csv'}
        className="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors disabled:bg-gray-300 text-sm font-medium flex items-center"
      >
        {exporting === 'csv' ? (
          <>
            <svg className="animate-spin h-4 w-4 mr-2" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
            </svg>
            Exporting...
          </>
        ) : (
          <>📊 CSV</>
        )}
      </button>

      <button
        onClick={() => handleExport('json')}
        disabled={exporting === 'json'}
        className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors disabled:bg-gray-300 text-sm font-medium flex items-center"
      >
        {exporting === 'json' ? (
          <>
            <svg className="animate-spin h-4 w-4 mr-2" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
            </svg>
            Exporting...
          </>
        ) : (
          <>📄 JSON</>
        )}
      </button>

      <button
        onClick={() => handleExport('pdf')}
        disabled={exporting === 'pdf'}
        className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors disabled:bg-gray-300 text-sm font-medium flex items-center"
      >
        {exporting === 'pdf' ? (
          <>
            <svg className="animate-spin h-4 w-4 mr-2" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
            </svg>
            Exporting...
          </>
        ) : (
          <>📑 PDF</>
        )}
      </button>
    </div>
  );
};

export default ExportButtons;