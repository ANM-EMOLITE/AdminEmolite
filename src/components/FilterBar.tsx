'use client';

import { useEffect, useRef, useState } from 'react';

export interface FilterField {
  key: string;
  label: string;
  type: 'text' | 'select' | 'date';
  placeholder?: string;
  options?: { label: string; value: string }[];
}

type Values = Record<string, string>;

export function FilterBar({
  fields,
  initialValues = {},
  onChange,
  children,
}: {
  fields: FilterField[];
  initialValues?: Values;
  onChange: (values: Values) => void;
  children?: React.ReactNode;
}) {
  const [values, setValues] = useState<Values>(() => Object.fromEntries(fields.map(f => [f.key, initialValues[f.key] ?? ''])));
  const first = useRef(true);
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    const timer = setTimeout(() => onChangeRef.current(values), 500);
    return () => clearTimeout(timer);
  }, [values]);

  const set = (key: string, value: string) => setValues(v => ({ ...v, [key]: value }));

  const reset = () => setValues(Object.fromEntries(fields.map(f => [f.key, ''])));

  const inputClass =
    'h-9 w-full rounded-md border border-gray-200 bg-white px-3 text-sm text-gray-800 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/15';

  return (
    <div className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
        {fields.map(field => (
          <label key={field.key} className="flex flex-col gap-1">
            <span className="text-xs font-medium text-gray-500">{field.label}</span>
            {field.type === 'select' ? (
              <select value={values[field.key]} onChange={e => set(field.key, e.target.value)} className={inputClass}>
                <option value="">{field.placeholder || 'Tất cả'}</option>
                {field.options?.map(o => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            ) : (
              <input
                type={field.type === 'date' ? 'date' : 'text'}
                value={values[field.key]}
                placeholder={field.placeholder}
                onChange={e => set(field.key, e.target.value)}
                className={inputClass}
              />
            )}
          </label>
        ))}
        <div className="flex items-end gap-2">
          <button
            type="button"
            onClick={reset}
            className="h-9 rounded-lg border border-gray-300 px-4 text-sm font-medium text-gray-700 transition hover:bg-gray-50"
          >
            Đặt lại
          </button>
          {children}
        </div>
      </div>
    </div>
  );
}
