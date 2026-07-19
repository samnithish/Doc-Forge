import React, { useState, useEffect, useRef, useCallback } from 'react';
import { generateDocx } from '../utils/docxGenerator';
import { generatePdf } from '../utils/pdfGenerator';

function Processing({ dataset, template, config, processingState, setProcessingState }) {
  const [isStarted, setIsStarted] = useState(false);
  const logsEndRef = useRef(null);
  const abortRef = useRef(false);

  const scrollToBottom = () => {
    logsEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [processingState.logs]);

  const addLog = useCallback((type, message) => {
    setProcessingState((prev) => ({
      ...prev,
      logs: [...prev.logs, { type, message, timestamp: new Date().toLocaleTimeString() }],
    }));
  }, [setProcessingState]);

  const startProcessing = async () => {
    setIsStarted(true);
    abortRef.current = false;

    setProcessingState({
      isProcessing: true,
      total: dataset.rows.length,
      completed: 0,
      failed: 0,
      logs: [],
    });

    addLog('info', `Starting document generation...`);
    addLog('info', `Format: ${config.format.toUpperCase()} | Records: ${dataset.rows.length}`);
    addLog('info', `Output: ${config.outputPath}`);
    addLog('info', '─'.repeat(50));

    for (let i = 0; i < dataset.rows.length; i++) {
      if (abortRef.current) {
        addLog('warning', 'Process aborted by user.');
        break;
      }

      const row = dataset.rows[i];
      const fileName = row[config.fileNamePattern] || `document_${i + 1}`;

      try {
        // Replace template variables
        let content = template;
        dataset.headers.forEach((header) => {
          const regex = new RegExp(`@@@${header}`, 'g');
          content = content.replace(regex, row[header] || '');
        });

        // Generate document
        let fileBlob;
        if (config.format === 'docx') {
          const arrayBuf = await generateDocx(content);
          fileBlob = new Blob([arrayBuf], {
            type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
          });
        } else {
          const arrayBuf = await generatePdf(content);
          fileBlob = new Blob([arrayBuf], {
            type: 'application/pdf'
          });
        }

        // Save via Electron or download in browser
        if (window.electronAPI) {
          const arrayBuf = await fileBlob.arrayBuffer();
          await window.electronAPI.generateDocument({
            content: Array.from(new Uint8Array(arrayBuf)),
            outputPath: config.outputPath,
            fileName: sanitizeFileName(fileName),
            format: config.format,
          });
        } else {
          // Browser fallback - trigger actual download
          const url = URL.createObjectURL(fileBlob);
          const a = document.createElement('a');
          a.href = url;
          a.download = `${sanitizeFileName(fileName)}.${config.format}`;
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          setTimeout(() => URL.revokeObjectURL(url), 500);
        }

        setProcessingState((prev) => ({
          ...prev,
          completed: prev.completed + 1,
        }));
        addLog('success', `✓ ${fileName}.${config.format}`);
      } catch (error) {
        setProcessingState((prev) => ({
          ...prev,
          failed: prev.failed + 1,
        }));
        addLog('error', `✗ ${fileName}.${config.format} — ${error.message}`);
      }

      // Delay between downloads — browser needs time, also prevents download blocking
      await new Promise((resolve) => setTimeout(resolve, window.electronAPI ? 50 : 300));
    }

    setProcessingState((prev) => ({ ...prev, isProcessing: false }));
    addLog('info', '─'.repeat(50));
    addLog('info', `Process complete. ${processingState.completed + 1} generated, ${processingState.failed} failed.`);
  };

  const handleAbort = () => {
    abortRef.current = true;
  };

  const handleOpenFolder = () => {
    if (window.electronAPI) {
      window.electronAPI.openFolder(config.outputPath);
    }
  };

  const progress = processingState.total > 0
    ? ((processingState.completed + processingState.failed) / processingState.total) * 100
    : 0;

  return (
    <div className="step-container">
      <div className="step-header">
        <h1 className="step-title">Document Generation</h1>
        <p className="step-description">
          {!isStarted
            ? 'Ready to generate documents. Please do not close the application during processing.'
            : processingState.isProcessing
              ? 'Generating documents... Do not close or shutdown the device.'
              : 'Generation complete!'
          }
        </p>
      </div>

      <div className="step-body processing-body">
        {!isStarted ? (
          <div className="processing-ready">
            <div className="ready-icon">
              <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <polygon points="5 3 19 12 5 21 5 3" />
              </svg>
            </div>
            <h2>Ready to Generate</h2>
            <div className="ready-stats">
              <div className="ready-stat">
                <span className="stat-number">{dataset.rows.length}</span>
                <span className="stat-label">Documents</span>
              </div>
              <div className="ready-stat">
                <span className="stat-number">{config.format.toUpperCase()}</span>
                <span className="stat-label">Format</span>
              </div>
            </div>
            <div className="warning-banner">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
                <line x1="12" y1="9" x2="12" y2="13" />
                <line x1="12" y1="17" x2="12.01" y2="17" />
              </svg>
              <span>v1.0 — Client-side processing. Do not close or shutdown the device during generation.</span>
            </div>
            <button className="btn btn-success btn-xl" onClick={startProcessing}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <polygon points="5 3 19 12 5 21 5 3" />
              </svg>
              Start Generation
            </button>
          </div>
        ) : (
          <div className="processing-active">
            {/* Progress Bar */}
            <div className="progress-section">
              <div className="progress-header">
                <span className="progress-text">
                  {processingState.isProcessing ? 'Processing...' : 'Complete'}
                </span>
                <span className="progress-count">
                  {processingState.completed + processingState.failed} / {processingState.total}
                </span>
              </div>
              <div className="progress-bar">
                <div
                  className="progress-fill"
                  style={{ width: `${progress}%` }}
                />
              </div>
              <div className="progress-stats">
                <span className="stat stat-success">
                  <span className="stat-dot success" />
                  {processingState.completed} Success
                </span>
                <span className="stat stat-error">
                  <span className="stat-dot error" />
                  {processingState.failed} Failed
                </span>
                <span className="stat stat-remaining">
                  <span className="stat-dot remaining" />
                  {processingState.total - processingState.completed - processingState.failed} Remaining
                </span>
              </div>
            </div>

            {/* Live Logs */}
            <div className="logs-section">
              <div className="logs-header">
                <span>Output Log</span>
                {processingState.isProcessing && <span className="pulse-dot" />}
              </div>
              <div className="logs-container">
                {processingState.logs.map((log, i) => (
                  <div key={i} className={`log-entry log-${log.type}`}>
                    <span className="log-time">{log.timestamp}</span>
                    <span className="log-msg">{log.message}</span>
                  </div>
                ))}
                <div ref={logsEndRef} />
              </div>
            </div>

            {/* Actions */}
            <div className="processing-actions">
              {processingState.isProcessing ? (
                <button className="btn btn-danger" onClick={handleAbort}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <rect x="6" y="6" width="12" height="12" />
                  </svg>
                  Abort
                </button>
              ) : (
                <>
                  {window.electronAPI && (
                    <button className="btn btn-primary" onClick={handleOpenFolder}>
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" />
                      </svg>
                      Open Output Folder
                    </button>
                  )}
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function sanitizeFileName(name) {
  return String(name).replace(/[<>:"/\\|?*]/g, '_').trim();
}

export default Processing;
