import { CheckCircle, XCircle, HelpCircle } from 'lucide-react';

export default function ChecklistItem({ check }) {
  const verifiable = check.verifiable !== false;
  const passed = check.passed;

  const severityColor = {
    CRITICAL: 'text-red-600 bg-red-50 border-red-200',
    HIGH: 'text-orange-600 bg-orange-50 border-orange-200',
    MEDIUM: 'text-yellow-600 bg-yellow-50 border-yellow-200',
  };

  return (
    <div className={`border rounded-lg p-4 ${passed ? 'border-green-200 bg-green-50' : verifiable ? 'border-red-200 bg-red-50' : 'border-gray-200 bg-gray-50'}`}>
      <div className="flex items-start gap-3">
        <div className="mt-0.5 flex-shrink-0">
          {!verifiable ? (
            <HelpCircle size={20} className="text-gray-400" />
          ) : passed ? (
            <CheckCircle size={20} className="text-green-600" />
          ) : (
            <XCircle size={20} className="text-red-600" />
          )}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-medium text-gray-900 text-sm">{check.name}</span>
            <span className={`inline-flex px-2 py-0.5 rounded text-xs font-medium border ${severityColor[check.severity] || severityColor.MEDIUM}`}>
              {check.severity}
            </span>
            {!verifiable && (
              <span className="text-xs text-gray-500 italic">Manual review required</span>
            )}
          </div>
          <p className="text-xs text-gray-500 mt-1">{check.reference}</p>
          {verifiable && (
            <div className="mt-2 grid grid-cols-2 gap-2 text-xs">
              <div>
                <span className="text-gray-500">Found: </span>
                <span className={`font-medium ${passed ? 'text-green-700' : 'text-red-700'}`}>
                  {check.extracted_value || 'N/A'}
                </span>
              </div>
              <div>
                <span className="text-gray-500">Required: </span>
                <span className="font-medium text-gray-700">{check.required_value || 'N/A'}</span>
              </div>
            </div>
          )}
          {check.notes && (
            <p className="mt-2 text-xs text-red-700 font-medium">{check.notes}</p>
          )}
        </div>
      </div>
    </div>
  );
}
