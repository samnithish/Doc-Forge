import React, { useCallback, useState } from 'react';
import Papa from 'papaparse';
import * as XLSX from 'xlsx';

function DatasetUpload({ dataset, setDataset, onNext }) {
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState('');

  const parseFile = useCallback((file) => {
    setError('');
    const fileName = file.name;
    const extension = fileName.split('.').pop().toLowerCase();

    if (extension === 'csv') {
      Papa.parse(file, {
        header: true,
        skipEmptyLines: true,
        complete: (results) => {
          if (results.errors.length > 0) {
            setError(`Parse error: ${results.errors[0].message}`);
            return;
          }
          setDataset({
            headers: results.meta.fields,
            rows: results.data,
            fileName,
          });
        },
        error: (err) => setError(`Failed to parse: ${err.message}`),
      });
    } else if (['xlsx', 'xls'].includes(extension)) {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const workbook = XLSX.read(e.target.result, { type: 'array' });
          const sheetName = workbook.SheetNames[0];
          const sheet = workbook.Sheets[sheetName];
          const data = XLSX.utils.sheet_to_json(sheet, { defval: '' });
          const headers = Object.keys(data[0] || {});
          setDataset({ headers, rows: data, fileName });
        } catch (err) {
          setError(`Failed to parse Excel: ${err.message}`);
        }
      };
      reader.readAsArrayBuffer(file);
    } else {
      setError('Unsupported file format. Please upload a CSV or Excel file.');
    }
  }, [setDataset]);

  const handleFileDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) parseFile(file);
  };

  const handleFileInput = (e) => {
    const file = e.target.files[0];
    if (file) parseFile(file);
  };

  const handleElectronSelect = async () => {
    if (window.electronAPI) {
      const result = await window.electronAPI.selectFile();
      if (result) {
        // Create a File-like object from the buffer
        const blob = new Blob([result.content]);
        const fileName = result.path.split('\\').pop().split('/').pop();
        const file = new File([blob], fileName);
        parseFile(file);
      }
    }
  };

  return (
    <div className="step-container">
      <div className="step-header">
        <h1 className="step-title">Upload Dataset</h1>
        <p className="step-description">
          Import your CSV or Excel file. Each row becomes a document, each column becomes a template variable.
        </p>
      </div>

      <div className="step-body">
        {!dataset ? (
          <div
            className={`drop-zone ${isDragging ? 'dragging' : ''}`}
            onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleFileDrop}
          >
            <div className="drop-zone-content">
              <div className="drop-icon">
                <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                  <polyline points="17 8 12 3 7 8" />
                  <line x1="12" y1="3" x2="12" y2="15" />
                </svg>
              </div>
              <h3>Drop your file here</h3>
              <p>or click to browse</p>
              <div className="drop-actions">
                <label className="btn btn-primary">
                  Browse Files
                  <input
                    type="file"
                    accept=".csv,.xlsx,.xls"
                    onChange={handleFileInput}
                    hidden
                  />
                </label>
                {window.electronAPI && (
                  <button className="btn btn-secondary" onClick={handleElectronSelect}>
                    System File Picker
                  </button>
                )}
              </div>
              <span className="drop-hint">Supports CSV, XLSX, XLS</span>
            </div>
          </div>
        ) : (
          <div className="dataset-preview">
            <div className="dataset-meta">
              <div className="meta-item">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                  <polyline points="14 2 14 8 20 8" />
                </svg>
                <span>{dataset.fileName}</span>
              </div>
              <div className="meta-item">
                <span className="meta-badge">{dataset.rows.length} records</span>
                <span className="meta-badge">{dataset.headers.length} columns</span>
              </div>
              <button className="btn btn-ghost" onClick={() => setDataset(null)}>
                Change File
              </button>
            </div>

            <div className="table-container">
              <table className="data-table">
                <thead>
                  <tr>
                    <th className="row-num">#</th>
                    {dataset.headers.map((h) => (
                      <th key={h}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {dataset.rows.slice(0, 10).map((row, i) => (
                    <tr key={i}>
                      <td className="row-num">{i + 1}</td>
                      {dataset.headers.map((h) => (
                        <td key={h}>{row[h]}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
              {dataset.rows.length > 10 && (
                <div className="table-footer">
                  Showing 10 of {dataset.rows.length} records
                </div>
              )}
            </div>
          </div>
        )}

        {error && <div className="error-message">{error}</div>}
      </div>

      <div className="step-footer">
        <div></div>
        <button
          className="btn btn-primary btn-lg"
          disabled={!dataset}
          onClick={onNext}
        >
          Continue to Template
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <polyline points="9 18 15 12 9 6" />
          </svg>
        </button>
      </div>
    </div>
  );
}

export default DatasetUpload;
