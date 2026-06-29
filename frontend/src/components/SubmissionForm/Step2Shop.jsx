const inputCls = "w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500";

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

export default function Step2Shop({ form, onChange }) {
  const set = (k, v) => onChange({ ...form, [k]: v });

  return (
    <div className="space-y-4">
      <h2 className="text-lg font-semibold text-gray-900">Shop / Office Details</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Field label="Shop / Unit Name" required>
          <input required value={form.shop_name || ''} onChange={(e) => set('shop_name', e.target.value)}
            placeholder="Business trading name" className={inputCls} />
        </Field>
        <Field label="Shop / Unit Number" required>
          <input required value={form.unit_number || ''} onChange={(e) => set('unit_number', e.target.value)} className={inputCls} />
        </Field>
        <Field label="Mall / Building Name" required>
          <input required value={form.building_name || ''} onChange={(e) => set('building_name', e.target.value)}
            placeholder="e.g. Dubai Mall, Business Bay Tower 5" className={inputCls} />
        </Field>
        <Field label="Floor Number" required>
          <input required type="number" value={form.floor_number || ''} onChange={(e) => set('floor_number', e.target.value)} className={inputCls} />
        </Field>
        <Field label="Unit Area (m²)" required>
          <input required type="number" min="0" value={form.unit_area_m2 || ''} onChange={(e) => set('unit_area_m2', e.target.value)} className={inputCls} />
        </Field>
        <Field label="Business Type / Activity" required>
          <select required value={form.business_type || ''} onChange={(e) => set('business_type', e.target.value)} className={inputCls}>
            <option value="">Select type</option>
            {['Retail', 'Food & Beverage', 'Office', 'Medical', 'Salon', 'Other'].map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </Field>
        <Field label="Estimated Occupancy" required>
          <input required type="number" min="1" value={form.estimated_occupancy || ''} onChange={(e) => set('estimated_occupancy', e.target.value)}
            placeholder="Max customers + staff at any time" className={inputCls} />
        </Field>
        <div className="sm:col-span-2">
          <Field label="Full Address of Building" required>
            <textarea required value={form.address || ''} onChange={(e) => set('address', e.target.value)}
              rows={2} placeholder="Street, area, emirate" className={inputCls} />
          </Field>
        </div>
        <Field label="Fit-out Contractor Name" required>
          <input required value={form.contractor_name || ''} onChange={(e) => set('contractor_name', e.target.value)} className={inputCls} />
        </Field>
        <Field label="Engineer License Number" required>
          <input required value={form.engineer_license || ''} onChange={(e) => set('engineer_license', e.target.value)}
            placeholder="DCD registered number" className={inputCls} />
        </Field>
        <Field label="Contact Phone" required>
          <input required type="tel" value={form.contact_phone || ''} onChange={(e) => set('contact_phone', e.target.value)}
            placeholder="+971" className={inputCls} />
        </Field>
        <Field label="Contact Email" required>
          <input required type="email" value={form.contact_email || ''} onChange={(e) => set('contact_email', e.target.value)} className={inputCls} />
        </Field>
        <div className="sm:col-span-2">
          <label className="flex items-start gap-3 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={!!form.mall_noc_uploaded}
              onChange={(e) => set('mall_noc_uploaded', e.target.checked)}
              className="mt-0.5 h-4 w-4 rounded border-gray-300 text-green-600 focus:ring-green-500"
            />
            <span className="text-sm text-gray-700">
              <span className="font-medium">Mall NOC / Landlord Approval uploaded</span>
              <span className="text-gray-400 ml-1">— include the approval letter in your uploaded document package</span>
            </span>
          </label>
        </div>
      </div>
    </div>
  );
}
