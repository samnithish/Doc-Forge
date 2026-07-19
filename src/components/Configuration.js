import React from 'react';

function Configuration({ dataset, config, setConfig, onNext, onBack }) {
  const handleSelectDirectory = async () => {
    if (window.electronAPI) {
      const dir = await window.electronAPI.selectDirectory();
      if (dir) {
        setConfig((prev) => ({ ...prev, outputPath: dir }));
      }
    } else {
      // Browser fallback - let user type manually
      const dir = prompt('Enter output directory path:');
      if (dir) {
        setConfig((prev) => ({ ...prev, outputPath: dir }));
      }
    }
  };

  return (
    <div className="step-container">
      <div className="step-header">
        <h1 className="step-title">Configuration</h1>
        <p className="step-description">
          Set output location, file format, and naming pattern for generated documents.
        </p>
      </div>

      <div className="step-body config-body">
        <div className="config-grid">
          {/* Output Location */}
          <div className="config-card">
            <div className="config-card-header">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" />
              </svg>
              <h3>Output Location</h3>
            </div>
            <div className="config-card-body">
              <div className="directory-picker">
                <input
                  type="text"
                  className="input"
                  value={config.outputPath}
                  onChange={(e) => setConfig((prev) => ({ ...prev, outputPath: e.target.value }))}
                  placeholder="C:\Users\Documents\Output"
                />
                <button className="btn btn-secondary" onClick={handleSelectDirectory}>
                  Browse
                </button>
              </div>
              <p className="config-hint">Documents will be saved to this folder</p>
            </div>
          </div>

          {/* Output Format */}
          <div className="config-card">
            <div className="config-card-header">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                <polyline points="14 2 14 8 20 8" />
              </svg>
              <h3>Output Format</h3>
            </div>
            <div className="config-card-body">
              <div className="format-options">
                <label className={`format-option ${config.format === 'pdf' ? 'selected' : ''}`}>
                  <input
                    type="radio"
                    name="format"
                    value="pdf"
                    checked={config.format === 'pdf'}
                    onChange={(e) => setConfig((prev) => ({ ...prev, format: e.target.value }))}
                  />
                  <div className="format-icon pdf-icon">PDF</div>
                  <span>PDF Document</span>
                  <small>Universal, non-editable</small>
                </label>
                <label className={`format-option ${config.format === 'docx' ? 'selected' : ''}`}>
                  <input
                    type="radio"
                    name="format"
                    value="docx"
                    checked={config.format === 'docx'}
                    onChange={(e) => setConfig((prev) => ({ ...prev, format: e.target.value }))}
                  />
                  <div className="format-icon docx-icon">DOCX</div>
                  <span>Word Document</span>
                  <small>Editable, Office compatible</small>
                </label>
              </div>
            </div>
          </div>

          {/* File Naming */}
          <div className="config-card full-width">
            <div className="config-card-header">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <polyline points="4 7 4 4 20 4 20 7" />
                <line x1="9" y1="20" x2="15" y2="20" />
                <line x1="12" y1="4" x2="12" y2="20" />
              </svg>
              <h3>File Naming Pattern</h3>
            </div>
            <div className="config-card-body">
              <p className="config-hint" style={{ marginBottom: '12px' }}>
                Choose a column to use as the file name for each generated document.
              </p>
              <div className="naming-options">
                {dataset?.headers.map((h) => (
                  <label
                    key={h}
                    className={`naming-chip ${config.fileNamePattern === h ? 'selected' : ''}`}
                  >
                    <input
                      type="radio"
                      name="fileNamePattern"
                      value={h}
                      checked={config.fileNamePattern === h}
                      onChange={(e) => setConfig((prev) => ({ ...prev, fileNamePattern: e.target.value }))}
                    />
                    {h}
                  </label>
                ))}
              </div>
              {config.fileNamePattern && (
                <div className="naming-preview">
                  <span className="preview-label">Example:</span>
                  <code>{dataset.rows[0]?.[config.fileNamePattern] || 'value'}.{config.format}</code>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Summary */}
        <div className="config-summary">
          <h3>Summary</h3>
          <div className="summary-grid">
            <div className="summary-item">
              <span className="summary-label">Documents to generate</span>
              <span className="summary-value">{dataset?.rows.length || 0}</span>
            </div>
            <div className="summary-item">
              <span className="summary-label">Format</span>
              <span className="summary-value">{config.format.toUpperCase()}</span>
            </div>
            <div className="summary-item">
              <span className="summary-label">Named by</span>
              <span className="summary-value">{config.fileNamePattern || '—'}</span>
            </div>
            <div className="summary-item">
              <span className="summary-label">Output</span>
              <span className="summary-value path-value">{config.outputPath || '—'}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="step-footer">
        <button className="btn btn-secondary" onClick={onBack}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <polyline points="15 18 9 12 15 6" />
          </svg>
          Back
        </button>
        <button
          className="btn btn-primary btn-lg"
          disabled={!config.outputPath || !config.fileNamePattern}
          onClick={onNext}
        >
          Preview Document
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <polyline points="9 18 15 12 9 6" />
          </svg>
        </button>
      </div>
    </div>
  );
}

export default Configuration;
