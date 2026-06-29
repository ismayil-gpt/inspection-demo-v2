import { useState, useRef } from 'react';
import { Upload, FileText, X } from 'lucide-react';

const ACCEPTED = '.pdf,.png,.jpg,.jpeg';
const MAX_SIZE_MB = 50;

export default function Step3Upload({ file, onChange }) {
  const [drag, setDrag] = useState(false);
  const inputRef = useRef(null);

  function handleFile(f) {
    if (!f) return;
    if (f.size > MAX_SIZE_MB * 1024 * 1024) {
      alert(`File too large. Maximum size is ${MAX_SIZE_MB} MB.`);
      return;
    }
    onChange(f);
  }

  function onDrop(e) {
    e.preventDefault();
    setDrag(false);
    handleFile(e.dataTransfer.files[0]);
  }

  return (
    <div className="space-y-4">
      <h2 className="text-lg font-semibold text-gray-900">Upload Blueprint</h2>
      <p className="text-sm text-gray-500">Upload your building plan in PDF, PNG, or JPG format. Maximum 50 MB.</p>

      {!file ? (
        <div
          onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
          onDragLeave={() => setDrag(false)}
          onDrop={onDrop}
          onClick={() => inputRef.current?.click()}
          className={`border-2 border-dashed rounded-xl p-12 text-center cursor-pointer transition-colors ${
            drag ? 'border-green-500 bg-green-50' : 'border-gray-300 hover:border-green-400 hover:bg-gray-50'
          }`}
        >
          <Upload size={40} className="mx-auto text-gray-300 mb-3" />
          <p className="text-sm font-medium text-gray-700">Drag and drop your blueprint here</p>
          <p className="text-xs text-gray-400 mt-1">or click to browse</p>
          <p className="text-xs text-gray-400 mt-2">PDF, PNG, JPG — up to 50 MB</p>
          <input
            ref={inputRef}
            type="file"
            accept={ACCEPTED}
            className="hidden"
            onChange={(e) => handleFile(e.target.files[0])}
          />
        </div>
      ) : (
        <div className="flex items-center gap-4 p-4 border border-green-200 bg-green-50 rounded-xl">
          <FileText size={36} className="text-green-600 flex-shrink-0" />
          <div className="flex-1 min-w-0">
            <p className="font-medium text-sm text-gray-800 truncate">{file.name}</p>
            <p className="text-xs text-gray-500">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
          </div>
          <button type="button" onClick={() => onChange(null)} className="text-gray-400 hover:text-red-500">
            <X size={20} />
          </button>
        </div>
      )}
    </div>
  );
}
