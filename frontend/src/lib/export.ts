/**
 * Export utilities for CSV and HTML/PDF generation
 */

/**
 * Convert array of objects to CSV string
 */
export function exportToCSV(data: Record<string, any>[], filename: string): void {
  if (!data.length) {
    alert('No data to export');
    return;
  }

  // Get headers from first object
  const headers = Object.keys(data[0]);
  
  // Create CSV header row
  const csvHeader = headers.map(h => `"${h}"`).join(',');
  
  // Create CSV data rows
  const csvRows = data.map(row =>
    headers.map(header => {
      const value = row[header];
      if (value === null || value === undefined) return '';
      if (typeof value === 'object') return `"${JSON.stringify(value)}"`;
      const stringValue = String(value).replace(/"/g, '""');
      return `"${stringValue}"`;
    }).join(',')
  );
  
  const csv = [csvHeader, ...csvRows].join('\n');
  
  // Trigger download
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  link.setAttribute('href', url);
  link.setAttribute('download', `${filename}-${new Date().toISOString().split('T')[0]}.csv`);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

/**
 * Generate styled HTML for printing/PDF conversion
 */
export function exportToHTML(title: string, subtitle: string, htmlContent: string): void {
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>${title}</title>
      <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body {
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
          color: #1e293b;
          line-height: 1.5;
          background: #fff;
          padding: 40px;
        }
        .header {
          margin-bottom: 30px;
          border-bottom: 2px solid #e2e8f0;
          padding-bottom: 20px;
        }
        h1 {
          font-size: 24px;
          font-weight: 600;
          margin-bottom: 8px;
          color: #0f172a;
        }
        .subtitle {
          font-size: 14px;
          color: #64748b;
        }
        .timestamp {
          font-size: 12px;
          color: #94a3b8;
          margin-top: 12px;
        }
        table {
          width: 100%;
          border-collapse: collapse;
          margin-top: 20px;
        }
        th {
          background-color: #f1f5f9;
          padding: 12px;
          text-align: left;
          font-weight: 600;
          border-bottom: 1px solid #e2e8f0;
          font-size: 13px;
          text-transform: uppercase;
          letter-spacing: 0.5px;
          color: #334155;
        }
        td {
          padding: 12px;
          border-bottom: 1px solid #e2e8f0;
          font-size: 13px;
        }
        tr:nth-child(even) {
          background-color: #f8fafc;
        }
        .badge {
          display: inline-block;
          padding: 4px 8px;
          border-radius: 4px;
          font-size: 11px;
          font-weight: 600;
        }
        .badge-red { background-color: #fee2e2; color: #991b1b; }
        .badge-green { background-color: #dcfce7; color: #166534; }
        .badge-amber { background-color: #fef3c7; color: #b45309; }
        .badge-blue { background-color: #dbeafe; color: #0c4a6e; }
        .currency { font-family: 'Courier New', monospace; }
        @media print {
          body { padding: 0; }
          a { text-decoration: none; }
        }
      </style>
    </head>
    <body>
      <div class="header">
        <h1>${title}</h1>
        <p class="subtitle">${subtitle}</p>
        <p class="timestamp">Generated: ${new Date().toLocaleString()}</p>
      </div>
      ${htmlContent}
    </body>
    </html>
  `;

  const blob = new Blob([html], { type: 'text/html;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  link.setAttribute('href', url);
  link.setAttribute('download', `${title.replace(/\s+/g, '-').toLowerCase()}-${new Date().toISOString().split('T')[0]}.html`);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

/**
 * Generate a simple HTML table from data
 */
export function generateTable(headers: string[], rows: string[][]): string {
  return `
    <table>
      <thead>
        <tr>
          ${headers.map(h => `<th>${h}</th>`).join('')}
        </tr>
      </thead>
      <tbody>
        ${rows.map(row => `<tr>${row.map(cell => `<td>${cell}</td>`).join('')}</tr>`).join('')}
      </tbody>
    </table>
  `;
}
