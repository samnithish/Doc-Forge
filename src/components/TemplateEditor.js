import React, { useState, useRef, useCallback, useMemo, useEffect } from 'react';
import ReactQuill from 'react-quill';
import 'react-quill/dist/quill.snow.css';

function TemplateEditor({ dataset, template, setTemplate, onNext, onBack }) {
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [suggestionFilter, setSuggestionFilter] = useState('');
  const [suggestionPosition, setSuggestionPosition] = useState({ top: 0, left: 0 });
  const [selectedSuggestion, setSelectedSuggestion] = useState(0);
  const quillRef = useRef(null);

  const filteredColumns = dataset?.headers.filter((h) =>
    h.toLowerCase().includes(suggestionFilter.toLowerCase())
  ) || [];

  // Quill toolbar configuration — MS Word-like
  const modules = useMemo(() => ({
    toolbar: [
      [{ 'header': [1, 2, 3, false] }],
      ['bold', 'italic', 'underline', 'strike'],
      [{ 'color': [] }, { 'background': [] }],
      [{ 'align': [] }],
      [{ 'list': 'ordered' }, { 'list': 'bullet' }],
      [{ 'indent': '-1' }, { 'indent': '+1' }],
      ['blockquote'],
      ['link', 'image'],
      [{ 'font': [] }],
      [{ 'size': ['small', false, 'large', 'huge'] }],
      ['clean'],
    ],
  }), []);

  const formats = [
    'header', 'bold', 'italic', 'underline', 'strike',
    'color', 'background', 'align',
    'list', 'bullet', 'indent',
    'blockquote', 'link', 'image',
    'font', 'size',
  ];

  const handleChange = useCallback((content, delta, source, editor) => {
    setTemplate(content);

    if (source !== 'user') return;

    // Check for @@@ trigger in plain text
    const quill = quillRef.current?.getEditor();
    if (!quill) return;

    const selection = quill.getSelection();
    if (!selection) return;

    const text = quill.getText(0, selection.index);
    const lastTrigger = text.lastIndexOf('@@@');

    if (lastTrigger !== -1) {
      const afterTrigger = text.substring(lastTrigger + 3);
      if (afterTrigger.includes(' ') || afterTrigger.includes('\n')) {
        setShowSuggestions(false);
      } else {
        setSuggestionFilter(afterTrigger);
        setSelectedSuggestion(0);
        setShowSuggestions(true);

        // Position the dropdown near the cursor
        const bounds = quill.getBounds(selection.index);
        setSuggestionPosition({
          top: bounds.top + bounds.height + 5,
          left: bounds.left,
        });
      }
    } else {
      setShowSuggestions(false);
    }
  }, [setTemplate]);

  const insertColumn = useCallback((column) => {
    const quill = quillRef.current?.getEditor();
    if (!quill) return;

    const selection = quill.getSelection();
    if (!selection) return;

    const text = quill.getText(0, selection.index);
    const lastTrigger = text.lastIndexOf('@@@');

    if (lastTrigger !== -1) {
      // Delete from @@@ to cursor
      const deleteLength = selection.index - lastTrigger;
      quill.deleteText(lastTrigger, deleteLength);
      // Insert the column variable with special styling
      quill.insertText(lastTrigger, `@@@${column}`, {
        'color': '#6366f1',
        'bold': true,
      });
      // Move cursor after the inserted text
      quill.setSelection(lastTrigger + column.length + 3);
    }

    setShowSuggestions(false);
  }, []);

  const insertChip = useCallback((column) => {
    const quill = quillRef.current?.getEditor();
    if (!quill) return;

    const selection = quill.getSelection();
    const index = selection ? selection.index : quill.getLength() - 1;

    quill.insertText(index, `@@@${column}`, {
      'color': '#6366f1',
      'bold': true,
    });
    quill.setSelection(index + column.length + 3);
    quill.focus();
  }, []);

  // Handle keyboard navigation in suggestions
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (!showSuggestions || filteredColumns.length === 0) return;

      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedSuggestion((prev) =>
          prev < filteredColumns.length - 1 ? prev + 1 : 0
        );
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedSuggestion((prev) =>
          prev > 0 ? prev - 1 : filteredColumns.length - 1
        );
      } else if (e.key === 'Enter' || e.key === 'Tab') {
        if (showSuggestions && filteredColumns.length > 0) {
          e.preventDefault();
          insertColumn(filteredColumns[selectedSuggestion]);
        }
      } else if (e.key === 'Escape') {
        setShowSuggestions(false);
      }
    };

    document.addEventListener('keydown', handleKeyDown, true);
    return () => document.removeEventListener('keydown', handleKeyDown, true);
  }, [showSuggestions, filteredColumns, selectedSuggestion, insertColumn]);

  // Count variables in template (plain text)
  const variableCount = useMemo(() => {
    const quill = quillRef.current?.getEditor();
    if (!quill) return 0;
    const text = quill?.getText() || '';
    return (text.match(/@@@\w+/g) || []).length;
  }, [template]);

  return (
    <div className="step-container">
      <div className="step-header">
        <h1 className="step-title">Template Editor</h1>
        <p className="step-description">
          Design your document template with rich formatting. Type <code className="trigger-code">@@@</code> to insert column values.
          Use the toolbar for bold, italic, headings, images, and more.
        </p>
      </div>

      <div className="step-body template-body">
        <div className="columns-panel">
          <h3 className="panel-title">Available Columns</h3>
          <div className="column-chips">
            {dataset?.headers.map((h) => (
              <button
                key={h}
                className="column-chip"
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => insertChip(h)}
                title={`Click to insert @@@${h}`}
              >
                {h}
              </button>
            ))}
          </div>
          <div className="column-help">
            <h4>How it works</h4>
            <ul>
              <li>Type <code>@@@</code> → suggestions appear</li>
              <li>Select a column or keep typing to filter</li>
              <li>Press <kbd>Space</kbd> → suggestions dismiss</li>
              <li>Press <kbd>Enter</kbd> or <kbd>Tab</kbd> → insert column</li>
              <li>Or click a chip above to insert directly</li>
            </ul>
            <h4 style={{ marginTop: '12px' }}>Formatting</h4>
            <ul>
              <li><kbd>Ctrl+B</kbd> → Bold</li>
              <li><kbd>Ctrl+I</kbd> → Italic</li>
              <li><kbd>Ctrl+U</kbd> → Underline</li>
              <li>Use toolbar for headings, lists, images</li>
            </ul>
          </div>
        </div>

        <div className="editor-panel">
          <div className="editor-toolbar-info">
            <span className="toolbar-label">Document Template</span>
            <span className="toolbar-hint">
              {variableCount > 0 ? `${variableCount} variables used` : 'Start typing...'}
            </span>
          </div>
          <div className="editor-wrapper">
            <ReactQuill
              ref={quillRef}
              theme="snow"
              value={template}
              onChange={handleChange}
              modules={modules}
              formats={formats}
              placeholder="Start designing your document template here...

Example:
Dear @@@Name,

This is to certify that @@@Name (ID: @@@StudentID) is a student of @@@Department department."
            />
            {showSuggestions && filteredColumns.length > 0 && (
              <div
                className="suggestions-dropdown"
                style={{ top: suggestionPosition.top + 50, left: suggestionPosition.left + 20 }}
              >
                {filteredColumns.map((col, i) => (
                  <button
                    key={col}
                    type="button"
                    className={`suggestion-item ${i === selectedSuggestion ? 'selected' : ''}`}
                    onMouseDown={(e) => {
                      e.preventDefault();
                      insertColumn(col);
                    }}
                  >
                    <span className="suggestion-icon">⟨⟩</span>
                    {col}
                  </button>
                ))}
              </div>
            )}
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
          disabled={!template || template === '<p><br></p>'}
          onClick={onNext}
        >
          Configure Output
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <polyline points="9 18 15 12 9 6" />
          </svg>
        </button>
      </div>
    </div>
  );
}

export default TemplateEditor;
