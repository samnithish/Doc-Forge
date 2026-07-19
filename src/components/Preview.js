import React, { useState, useMemo } from 'react';

function Preview({ dataset, template, config, onApprove, onBack }) {
  const [currentRecord, setCurrentRecord] = useState(0);

  const previewContent = useMemo(() => {
    if (!dataset || !template) return '';
    const row = dataset.rows[currentRecord];
    if (!row) return template;

    let content = template;
    dataset.headers.forEach((header) => {
      const regex = new RegExp(`@@@${header}`, 'g');
      content = content.replace(regex, row[header] || '');
    });
    return content;
  }, [dataset, template, currentRecord]);

  const fileName = useMemo(() => {
    if (!dataset || !config.fileNamePattern) return 'document';
    const row = dataset.rows[currentRecord];
    return row?.[config.fileNamePattern] || 'document';
  }, [dataset, config, currentRecord]);

  return (
    <div className="step-container">
      <div className="step-header">
        <h1 className="step-title">Preview & Approve</h1>
        <p className="step-description">
          Review a single record to verify the template output looks correct before generating all documents.
        </p>
      </div>

      <div className="step-body preview-body">
        <div className="preview-controls">
          <div className="record-nav">
            <button
              className="btn btn-icon"
              disabled={currentRecord === 0}
              onClick={() => setCurrentRecord((prev) => prev - 1)}
              aria-label="Previous record"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <polyline points="15 18 9 12 15 6" />
              </svg>
            </button>
            <span className="record-indicator">
              Record {currentRecord + 1} of {dataset?.rows.length || 0}
            </span>
            <button
              className="btn btn-icon"
              disabled={currentRecord >= (dataset?.rows.length || 1) - 1}
              onClick={() => setCurrentRecord((prev) => prev + 1)}
              aria-label="Next record"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <polyline points="9 18 15 12 9 6" />
              </svg>
            </button>
          </div>
          <div className="file-name-preview">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
              <polyline points="14 2 14 8 20 8" />
            </svg>
            <span>{fileName}.{config.format}</span>
          </div>
        </div>

        <div className="preview-document">
          <div className="document-page">
            <div
              className="document-content"
              dangerouslySetInnerHTML={{ __html: previewContent }}
            />
          </div>
        </div>

        <div className="preview-data-panel">
          <h4>Record Data</h4>
          <div className="record-data">
            {dataset?.headers.map((h) => (
              <div key={h} className="record-field">
                <span className="field-name">{h}</span>
                <span className="field-value">{dataset.rows[currentRecord]?.[h] || '—'}</span>
              </div>
            ))}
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
        <button className="btn btn-success btn-lg" onClick={onApprove}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <polyline points="20 6 9 17 4 12" />
          </svg>
          Approve & Start Generation
        </button>
      </div>
    </div>
  );
}

export default Preview;
