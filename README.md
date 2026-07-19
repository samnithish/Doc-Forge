# DocForge — Bulk Document Generator

**Generate personalized PDF/Word documents for every record in your dataset.**

Upload a CSV or Excel file, design a template with column variables, and DocForge generates individual documents for each row — certificates, offer letters, ID cards, invoices, anything.

---

## Features

- **CSV & Excel Import** — Drag-and-drop or browse. Supports `.csv`, `.xlsx`, `.xls`
- **Rich Template Editor** — Word-like editor with formatting (bold, italic, underline, headings, images)
- **@@@ Column Autocomplete** — Type `@@@` to insert dynamic column values with autocomplete suggestions
- **Output Formats** — Generate as PDF or DOCX (Word)
- **Custom File Naming** — Name each output file by any column (e.g., StudentID, Name)
- **Live Preview** — Preview a single record before bulk generation
- **Real-time Progress** — Watch documents generate with live logs and progress bar
- **Portable Desktop App** — Ships as a single `.exe` (Electron) — no install needed
- **Browser Mode** — Also runs in any browser via `npm start` (files download to Downloads folder)

---

## Quick Start

### Run in Browser (Development)

```bash
cd docforge
npm install
npm start
```

Opens at `http://localhost:3000`

### Run as Desktop App

```bash
npm run electron-dev
```

### Build Portable .exe

```bash
npm run electron-build
```

Output: `dist/DocForge.exe` — single file, no installation required.

---

## How to Use

### Step 1: Upload Dataset

- Drag-and-drop or browse for a `.csv` or `.xlsx` file
- The app reads column headers and displays a data preview table

### Step 2: Design Template

- Use the rich text editor to write your document template
- Type `@@@` to trigger column autocomplete — select a column to insert it as a variable
- Format text (bold, italic, headings), insert images, add structure
- Example: `Dear @@@Name, your ID is @@@StudentID`

### Step 3: Configure Output

- **Output Location** — Choose a folder (desktop app) or files download automatically (browser)
- **Format** — PDF or DOCX
- **File Name** — Select which column value to use as the filename

### Step 4: Preview

- Navigate through records to verify the template renders correctly
- Approve to proceed to generation

### Step 5: Generate

- Click "Start Generation" — documents are created one by one
- Real-time progress bar and output log show status
- Do not close the application during generation (v1 limitation)

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| UI Framework | React 18 |
| Desktop Shell | Electron 28 |
| CSV Parsing | PapaParse |
| Excel Parsing | SheetJS (xlsx) |
| Rich Text Editor | React-Quill |
| Word Generation | docx.js (Packer.toBlob) |
| PDF Generation | pdfmake |
| File I/O | Node.js fs + PowerShell scripts |
| Build/Package | electron-builder (portable .exe) |

---

## Project Structure

```
docforge/
├── package.json
├── public/
│   ├── index.html
│   ├── electron.js          # Electron main process
│   └── preload.js           # Secure IPC bridge
├── scripts/
│   ├── generate-file.ps1    # Single file PowerShell generator
│   └── batch-generate.ps1   # Batch generation script
├── sample-data/
│   ├── students.csv         # Sample dataset (CSV)
│   └── students.xlsx        # Sample dataset (Excel)
├── dist/
│   └── DocForge.exe         # Built portable app
└── src/
    ├── index.js
    ├── App.js                # Main app with step state machine
    ├── styles/
    │   └── global.css        # Full dark theme UI
    ├── components/
    │   ├── TitleBar.js       # Custom window controls
    │   ├── Sidebar.js        # Step navigation + dataset stats
    │   ├── DatasetUpload.js  # File import with drag-drop
    │   ├── TemplateEditor.js # Rich text editor with @@@ autocomplete
    │   ├── Configuration.js  # Output path, format, naming
    │   ├── Preview.js        # Single record document preview
    │   └── Processing.js     # Progress bar + live logs
    └── utils/
        ├── docxGenerator.js  # DOCX generation (browser-safe)
        └── pdfGenerator.js   # PDF generation
```

---

## Configuration

### Output Formats

- **PDF** — Universal, non-editable. Best for certificates, official letters.
- **DOCX** — Editable Word document. Best when recipients need to modify content.

### File Naming

Each generated document is named using a column value. Example:
- Column: `StudentID` → Files: `STU001.pdf`, `STU002.pdf`, ...
- Column: `Name` → Files: `Aravind Kumar.pdf`, `Priya Sharma.pdf`, ...

---

## Limitations (v1)

- **Client-side processing** — All generation happens on the user's device. Do not close the app during bulk generation.
- **No cloud sync** — Files are saved locally only.
- **Template stored in memory** — Refreshing the page resets progress.
- **Browser mode** — Cannot choose output folder; all files download via browser download manager.

---

## Roadmap (v2 — Cloud)

- [ ] Move document generation to a Node.js cloud backend
- [ ] Upload dataset → process on server → email notification when done
- [ ] User accounts and saved templates
- [ ] Batch ZIP download
- [ ] Progress tracking via WebSocket (close browser safely)
- [ ] Template library (pre-made certificate, letter, invoice templates)

---

## Scripts

| Command | Description |
|---------|-------------|
| `npm start` | Start React dev server (browser mode) |
| `npm run electron-dev` | Launch as desktop app with hot reload |
| `npm run electron-build` | Build portable `.exe` for distribution |
| `npm run build` | Create optimized production build |

---

## Sample Data

Included in `sample-data/`:
- `students.csv` — 10 student records
- `students.xlsx` — Same data in Excel format

Columns: StudentID, Name, Department, Year, CGPA, Email, Phone, DOB, Address, BloodGroup

---

## Requirements

- Node.js 18+
- npm 9+
- Windows 10/11 (for .exe build)

---

## Author

Built with DocForge — because every record deserves its own document.

---

## License

MIT
