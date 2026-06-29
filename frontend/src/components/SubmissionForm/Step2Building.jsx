function Field({ label, required, children }) {
  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1">
        {label} {required && <span className="text-red-500">*</span>}
      </label>
      {children}
    </div>
  );
}

const inputCls = "w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500";

export default function Step2Building({ form, onChange }) {
  const set = (k, v) => onChange({ ...form, [k]: v });

  return (
    <div className="space-y-4">
      <h2 className="text-lg font-semibold text-gray-900">New Building Details</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Field label="Project / Building Name" required>
          <input required value={form.project_name || ''} onChange={(e) => set('project_name', e.target.value)} className={inputCls} />
        </Field>
        <Field label="Building Type" required>
          <select required value={form.building_type || ''} onChange={(e) => set('building_type', e.target.value)} className={inputCls}>
            <option value="">Select type</option>
            {['Residential', 'Commercial', 'Industrial', 'Mixed-use', 'Warehouse'].map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </Field>
        <div className="sm:col-span-2">
          <Field label="Full Address" required>
            <textarea required value={form.address || ''} onChange={(e) => set('address', e.target.value)}
              rows={2} placeholder="Street, area, emirate" className={inputCls} />
          </Field>
        </div>
        <Field label="Plot Number">
          <input value={form.plot_number || ''} onChange={(e) => set('plot_number', e.target.value)}
            placeholder="Dubai Municipality plot number" className={inputCls} />
        </Field>
        <Field label="Total Area (m²)" required>
          <input required type="number" min="0" value={form.total_area_m2 || ''} onChange={(e) => set('total_area_m2', e.target.value)} className={inputCls} />
        </Field>
        <Field label="Number of Floors" required>
          <input required type="number" min="1" value={form.number_of_floors || ''} onChange={(e) => set('number_of_floors', e.target.value)}
            placeholder="Including basement and roof plant rooms" className={inputCls} />
        </Field>
        <Field label="Estimated Occupancy" required>
          <input required type="number" min="1" value={form.estimated_occupancy || ''} onChange={(e) => set('estimated_occupancy', e.target.value)}
            placeholder="Max number of occupants" className={inputCls} />
        </Field>
        <Field label="Building Height (m)" required>
          <input required type="number" min="0" step="0.1" value={form.building_height_m || ''} onChange={(e) => set('building_height_m', e.target.value)}
            placeholder="Ground to highest roof point" className={inputCls} />
        </Field>
        <div className="sm:col-span-2 flex items-center gap-4 p-3 border border-gray-200 rounded-lg bg-gray-50">
          <span className="text-sm font-medium text-gray-700">Sprinklered Building?</span>
          <button type="button" onClick={() => set('sprinklered', !form.sprinklered)}
            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${form.sprinklered ? 'bg-green-600' : 'bg-gray-300'}`}>
            <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${form.sprinklered ? 'translate-x-6' : 'translate-x-1'}`} />
          </button>
          <span className="text-sm text-gray-500">{form.sprinklered ? 'Yes' : 'No'}</span>
        </div>
        <Field label="Architect / Engineer Name" required>
          <input required value={form.engineer_name || ''} onChange={(e) => set('engineer_name', e.target.value)} className={inputCls} />
        </Field>
        <Field label="Engineer License Number" required>
          <input required value={form.engineer_license || ''} onChange={(e) => set('engineer_license', e.target.value)}
            placeholder="DCD registered engineer number" className={inputCls} />
        </Field>
        <Field label="Contact Phone" required>
          <input required type="tel" value={form.contact_phone || ''} onChange={(e) => set('contact_phone', e.target.value)}
            placeholder="+971" className={inputCls} />
        </Field>
        <Field label="Contact Email" required>
          <input required type="email" value={form.contact_email || ''} onChange={(e) => set('contact_email', e.target.value)} className={inputCls} />
        </Field>
      </div>
    </div>
  );
}
