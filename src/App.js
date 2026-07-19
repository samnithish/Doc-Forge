import React, { useState } from 'react';
import TitleBar from './components/TitleBar';
import Sidebar from './components/Sidebar';
import DatasetUpload from './components/DatasetUpload';
import TemplateEditor from './components/TemplateEditor';
import Configuration from './components/Configuration';
import Preview from './components/Preview';
import Processing from './components/Processing';

const STEPS = [
  { id: 'upload', label: 'Dataset', icon: 'upload' },
  { id: 'template', label: 'Template', icon: 'template' },
  { id: 'config', label: 'Configure', icon: 'config' },
  { id: 'preview', label: 'Preview', icon: 'preview' },
  { id: 'process', label: 'Generate', icon: 'process' },
];

function App() {
  const [currentStep, setCurrentStep] = useState('upload');
  const [dataset, setDataset] = useState(null); // { headers: [], rows: [], fileName: '' }
  const [template, setTemplate] = useState('');
  const [config, setConfig] = useState({
    outputPath: '',
    format: 'pdf',
    fileNamePattern: '',
  });
  const [processingState, setProcessingState] = useState({
    isProcessing: false,
    total: 0,
    completed: 0,
    failed: 0,
    logs: [],
  });

  const isTemplateValid = template && template.length > 0 && template !== '<p><br></p>' && template !== '<p></p>';

  const canNavigateTo = (stepId) => {
    const stepIndex = STEPS.findIndex(s => s.id === stepId);
    if (stepIndex === 0) return true;
    if (stepIndex === 1) return dataset !== null;
    if (stepIndex === 2) return dataset !== null && isTemplateValid;
    if (stepIndex === 3) return dataset !== null && isTemplateValid && config.outputPath && config.fileNamePattern;
    if (stepIndex === 4) return dataset !== null && isTemplateValid && config.outputPath && config.fileNamePattern;
    return false;
  };

  const goToStep = (stepId) => {
    if (canNavigateTo(stepId)) {
      setCurrentStep(stepId);
    }
  };

  const renderStep = () => {
    switch (currentStep) {
      case 'upload':
        return (
          <DatasetUpload
            dataset={dataset}
            setDataset={setDataset}
            onNext={() => goToStep('template')}
          />
        );
      case 'template':
        return (
          <TemplateEditor
            dataset={dataset}
            template={template}
            setTemplate={setTemplate}
            onNext={() => goToStep('config')}
            onBack={() => goToStep('upload')}
          />
        );
      case 'config':
        return (
          <Configuration
            dataset={dataset}
            config={config}
            setConfig={setConfig}
            onNext={() => goToStep('preview')}
            onBack={() => goToStep('template')}
          />
        );
      case 'preview':
        return (
          <Preview
            dataset={dataset}
            template={template}
            config={config}
            onApprove={() => goToStep('process')}
            onBack={() => goToStep('config')}
          />
        );
      case 'process':
        return (
          <Processing
            dataset={dataset}
            template={template}
            config={config}
            processingState={processingState}
            setProcessingState={setProcessingState}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div className="app">
      <TitleBar />
      <div className="app-body">
        <Sidebar
          steps={STEPS}
          currentStep={currentStep}
          onStepClick={goToStep}
          canNavigateTo={canNavigateTo}
          dataset={dataset}
        />
        <main className="main-content">
          {renderStep()}
        </main>
      </div>
    </div>
  );
}

export default App;
