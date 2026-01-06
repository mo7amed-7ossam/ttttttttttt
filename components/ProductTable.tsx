
import React from 'react';
import { Product, Pricing } from '../types';

interface ProductTableProps {
  products: Product[];
  onDelete: (id: string) => void;
  onEdit: (product: Product) => void;
}

export const ProductTable: React.FC<ProductTableProps> = ({ products, onDelete, onEdit }) => {
  if (products.length === 0) {
    return (
      <div className="text-center py-24 bg-white rounded-[3rem] border-2 border-dashed border-slate-200 shadow-sm">
        <div className="bg-slate-50 w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-6">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 text-slate-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
          </svg>
        </div>
        <p className="text-slate-500 font-black text-2xl">لا توجد أصناف في السجل</p>
        <p className="text-slate-400 font-bold mt-2">ابدأ بإضافة منتجاتك من القائمة الجانبية لعرضها وتحليلها</p>
      </div>
    );
  }

  const PriceDisplay = ({ pricing, unitNames, hasL2, colorClass }: { pricing: Pricing, unitNames: any, hasL2: boolean, colorClass: string }) => (
    <div className="flex flex-col items-center gap-1.5 py-1">
      <div className={`text-sm font-black ${colorClass} bg-white px-2.5 py-1 rounded-lg border border-current/10 shadow-sm`}>
        {pricing.level1.toLocaleString()} <span className="text-[10px] font-normal opacity-70">ج.م / {unitNames.level1}</span>
      </div>
      {hasL2 && (
        <div className="text-[11px] text-slate-500 font-bold">
          {pricing.level2.toLocaleString()} <span className="text-[9px] font-normal opacity-60">ج.م / {unitNames.level2}</span>
        </div>
      )}
      <div className="text-[11px] text-slate-400 font-medium">
        {pricing.level3.toLocaleString()} <span className="text-[9px] font-normal opacity-60">ج.م / {unitNames.level3}</span>
      </div>
    </div>
  );

  const ProfitDisplay = ({ p, hasL2 }: { p: Product, hasL2: boolean }) => {
    const calcProfit = (ours: number, wholesale: number) => {
      const profit = ours - wholesale;
      const margin = ours > 0 ? (profit / ours) * 100 : 0;
      return { profit, margin, isPositive: profit >= 0 };
    };

    const l1 = calcProfit(p.ours.level1, p.wholesale.level1);
    const l2 = calcProfit(p.ours.level2, p.wholesale.level2);
    const l3 = calcProfit(p.ours.level3, p.wholesale.level3);

    const ProfitRow = ({ data, unitName, isMain = false }: { data: any, unitName: string, isMain?: boolean }) => (
      <div className={`flex flex-col items-center w-full ${!isMain ? 'mt-2 pt-2 border-t border-emerald-100/30' : ''}`}>
        <div className="flex items-center gap-2">
          <span className={`font-black ${isMain ? 'text-sm' : 'text-[11px]'} ${data.isPositive ? 'text-emerald-600' : 'text-red-600'}`}>
            {data.isPositive ? '+' : ''}{data.profit.toLocaleString()} <span className="text-[9px]">ج.م</span>
          </span>
          <span className={`text-[10px] font-black px-1.5 py-0.5 rounded-md ${data.isPositive ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'}`}>
            {data.margin.toFixed(1)}%
          </span>
        </div>
        <span className="text-[9px] font-bold text-slate-400 mt-0.5">مكسب الـ{unitName}</span>
      </div>
    );

    return (
      <div className="flex flex-col items-center p-3.5 bg-emerald-50/20 rounded-2xl border border-emerald-100/40 min-w-[150px]">
        <ProfitRow data={l1} unitName={p.unitNames.level1} isMain={true} />
        {hasL2 && <ProfitRow data={l2} unitName={p.unitNames.level2} />}
        <ProfitRow data={l3} unitName={p.unitNames.level3} />
      </div>
    );
  };

  return (
    <div className="bg-white rounded-[2.5rem] shadow-xl border border-slate-200 overflow-hidden w-full">
      {/* Desktop Version */}
      <div className="hidden md:block overflow-x-auto">
        <table className="w-full text-right border-collapse">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 text-[11px] font-black uppercase tracking-widest">
              <th className="px-10 py-6">المنتج والتفاصيل</th>
              <th className="px-4 py-6 text-center">التكلفة (جملة)</th>
              <th className="px-4 py-6 text-center">سعر السوق</th>
              <th className="px-4 py-6 text-center">سعر البيع</th>
              <th className="px-4 py-6 text-center bg-emerald-50/30 text-emerald-800">الأرباح التقديرية (%)</th>
              <th className="px-10 py-6 text-center">الإجراءات</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {products.map((p) => {
              const hasL2 = p.qtyL2InL1 > 0;
              return (
                <tr key={p.id} className="hover:bg-slate-50/50 transition-all group">
                  <td className="px-10 py-6">
                    <div className="font-black text-slate-800 text-lg group-hover:text-indigo-600 transition-colors">{p.name}</div>
                    <div className="text-[10px] text-slate-400 mt-2.5 font-bold bg-slate-100 inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-slate-200">
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                      </svg>
                      1 {p.unitNames.level1} = {hasL2 ? `${p.qtyL2InL1} ${p.unitNames.level2} | ` : ''} {p.qtyL3InL1} {p.unitNames.level3}
                    </div>
                  </td>
                  <td className="px-4 py-6">
                    <PriceDisplay pricing={p.wholesale} unitNames={p.unitNames} hasL2={hasL2} colorClass="text-blue-600" />
                  </td>
                  <td className="px-4 py-6">
                    <PriceDisplay pricing={p.market} unitNames={p.unitNames} hasL2={hasL2} colorClass="text-slate-500" />
                  </td>
                  <td className="px-4 py-6">
                    <PriceDisplay pricing={p.ours} unitNames={p.unitNames} hasL2={hasL2} colorClass="text-indigo-600" />
                  </td>
                  <td className="px-4 py-6 bg-emerald-50/10 border-x border-emerald-50/20 min-w-[180px]">
                    <ProfitDisplay p={p} hasL2={hasL2} />
                  </td>
                  <td className="px-10 py-6">
                    <div className="flex justify-center gap-3">
                      <button 
                        onClick={() => onEdit(p)} 
                        className="flex items-center justify-center p-3 bg-indigo-50 text-indigo-600 hover:bg-indigo-600 hover:text-white rounded-2xl transition-all shadow-sm active:scale-90"
                        title="تعديل بيانات الصنف"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                        </svg>
                      </button>
                      <button 
                        onClick={() => onDelete(p.id)} 
                        className="flex items-center justify-center p-3 bg-red-50 text-red-600 hover:bg-red-600 hover:text-white rounded-2xl transition-all shadow-sm active:scale-90"
                        title="حذف الصنف من السجل"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Mobile Version */}
      <div className="md:hidden divide-y divide-slate-100">
        {products.map((p) => {
          const hasL2 = p.qtyL2InL1 > 0;
          return (
            <div key={p.id} className="p-6 bg-white space-y-5">
              <div className="flex justify-between items-start">
                <div>
                  <div className="font-black text-slate-800 text-xl">{p.name}</div>
                  <div className="text-[10px] text-slate-400 font-black mt-1.5 uppercase tracking-tight">
                    1 {p.unitNames.level1} = {hasL2 ? `${p.qtyL2InL1} ${p.unitNames.level2} | ` : ''} {p.qtyL3InL1} {p.unitNames.level3}
                  </div>
                </div>
                <div className="flex gap-2">
                   <button onClick={() => onEdit(p)} className="p-3 text-indigo-600 bg-indigo-50 rounded-2xl active:scale-90 transition-all shadow-sm"><svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" /></svg></button>
                   <button onClick={() => onDelete(p.id)} className="p-3 text-red-600 bg-red-50 rounded-2xl active:scale-90 transition-all shadow-sm"><svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg></button>
                </div>
              </div>
              <div className="grid grid-cols-4 gap-2 bg-slate-50 p-4 rounded-[1.5rem] border border-slate-100">
                <div className="text-center">
                  <div className="text-[8px] text-slate-400 mb-2 font-black uppercase tracking-tight">التكلفة</div>
                  <PriceDisplay pricing={p.wholesale} unitNames={p.unitNames} hasL2={hasL2} colorClass="text-blue-600" />
                </div>
                <div className="text-center">
                  <div className="text-[8px] text-slate-400 mb-2 font-black uppercase tracking-tight">السوق</div>
                  <PriceDisplay pricing={p.market} unitNames={p.unitNames} hasL2={hasL2} colorClass="text-slate-500" />
                </div>
                <div className="text-center">
                  <div className="text-[8px] text-slate-400 mb-2 font-black uppercase tracking-tight">بيعنا</div>
                  <PriceDisplay pricing={p.ours} unitNames={p.unitNames} hasL2={hasL2} colorClass="text-indigo-600" />
                </div>
                <div className="text-center bg-white rounded-2xl py-2.5 border border-emerald-100 shadow-sm">
                  <div className="text-[8px] text-emerald-600 mb-1 font-black uppercase tracking-tight">الربح</div>
                  <ProfitDisplay p={p} hasL2={hasL2} />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
