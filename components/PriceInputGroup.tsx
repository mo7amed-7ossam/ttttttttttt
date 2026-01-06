
import React from 'react';
import { Pricing, UnitNames } from '../types';

interface PriceInputGroupProps {
  label: string;
  values: Pricing;
  unitNames: UnitNames;
  hasLevel2: boolean;
  onChange: (field: keyof Pricing, value: number) => void;
  colorClass: string;
}

export const PriceInputGroup: React.FC<PriceInputGroupProps> = ({ label, values, unitNames, hasLevel2, onChange, colorClass }) => {
  return (
    <div className={`p-5 rounded-2xl border-2 ${colorClass} bg-white shadow-sm transition-all hover:shadow-md`}>
      <h3 className="font-black text-sm text-slate-700 mb-4 flex items-center gap-2">
        <span className="w-2 h-2 rounded-full bg-current"></span>
        {label}
      </h3>
      <div className="grid grid-cols-1 gap-3.5">
        <div className="relative">
          <label className="block text-[10px] font-black text-slate-400 mb-1 uppercase tracking-tight">{unitNames.level1}</label>
          <div className="relative">
            <input
              type="number"
              value={values.level1 || ''}
              onChange={(e) => onChange('level1', parseFloat(e.target.value) || 0)}
              className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-100 rounded-xl focus:ring-4 focus:ring-indigo-50 focus:border-indigo-500 outline-none text-right font-black transition-all"
              placeholder="0.00"
            />
            <span className="absolute left-3 inset-y-0 flex items-center text-[10px] text-slate-400 font-bold pointer-events-none">ج.م</span>
          </div>
        </div>
        
        {hasLevel2 && (
          <div className="relative">
            <label className="block text-[10px] font-black text-slate-400 mb-1 uppercase tracking-tight">{unitNames.level2}</label>
            <div className="relative">
              <input
                type="number"
                value={values.level2 || ''}
                onChange={(e) => onChange('level2', parseFloat(e.target.value) || 0)}
                className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-100 rounded-xl focus:ring-4 focus:ring-indigo-50 focus:border-indigo-500 outline-none text-right font-black transition-all"
                placeholder="0.00"
              />
              <span className="absolute left-3 inset-y-0 flex items-center text-[10px] text-slate-400 font-bold pointer-events-none">ج.م</span>
            </div>
          </div>
        )}

        <div className="relative">
          <label className="block text-[10px] font-black text-slate-400 mb-1 uppercase tracking-tight">{unitNames.level3}</label>
          <div className="relative">
            <input
              type="number"
              value={values.level3 || ''}
              onChange={(e) => onChange('level3', parseFloat(e.target.value) || 0)}
              className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-100 rounded-xl focus:ring-4 focus:ring-indigo-50 focus:border-indigo-500 outline-none text-right font-black transition-all"
              placeholder="0.00"
            />
            <span className="absolute left-3 inset-y-0 flex items-center text-[10px] text-slate-400 font-bold pointer-events-none">ج.م</span>
          </div>
        </div>
      </div>
    </div>
  );
};
