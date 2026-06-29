import { Building2, Store, Users, AlertTriangle } from 'lucide-react';

const TYPES = [
  { id: 'new_building', label: 'New Building', desc: 'Standalone construction project', Icon: Building2 },
  { id: 'shop_office', label: 'Shop / Office in Mall or Building', desc: 'Fit-out or commercial unit', Icon: Store },
  { id: 'event', label: 'Event / Crowd Management Plan', desc: 'Public event or gathering', Icon: Users },
  { id: 'hazmat', label: 'Hazmat Facility', desc: 'Hazardous materials storage or handling', Icon: AlertTriangle },
];

export default function Step1Type({ value, onChange }) {
  return (
    <div className="space-y-4">
      <h2 className="text-lg font-semibold text-gray-900">Select Submission Type</h2>
      <p className="text-sm text-gray-500">Choose the type of plan you are submitting for review.</p>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4">
        {TYPES.map(({ id, label, desc, Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => onChange(id)}
            className={`flex items-start gap-4 p-4 border-2 rounded-xl text-left transition-all ${
              value === id
                ? 'border-green-600 bg-green-50'
                : 'border-gray-200 hover:border-green-300 hover:bg-gray-50'
            }`}
          >
            <Icon size={24} className={value === id ? 'text-green-600' : 'text-gray-400'} />
            <div>
              <div className={`font-medium text-sm ${value === id ? 'text-green-700' : 'text-gray-800'}`}>{label}</div>
              <div className="text-xs text-gray-500 mt-0.5">{desc}</div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
