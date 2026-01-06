
import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Product, Pricing, AIInsight, UnitNames } from './types';
import { storageService } from './services/storageService';
import { PriceInputGroup } from './components/PriceInputGroup';
import { ProductTable } from './components/ProductTable';
import { EditProductModal } from './components/EditProductModal';
import { getAIInsights } from './services/geminiService';

const initialPricing: Pricing = { level1: 0, level2: 0, level3: 0 };
const L1_OPTIONS = ['كرتونة', 'شيكارة', 'بالتة', 'لفة', 'صندوق', 'جالون', 'أخرى'];
const L2_OPTIONS = ['باكت', 'علبة', 'دستة', 'مجموعة', 'ربطة', 'أخرى'];
const L3_OPTIONS = ['قطعة', 'كيلو', 'جرام', 'لتر', 'كيس', 'برطمان', 'زجاجة', 'أخرى'];

interface Toast {
  message: string;
  type: 'success' | 'error' | 'info';
}

const App: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [name, setName] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [toast, setToast] = useState<Toast | null>(null);
  
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);

  const [hasLevel2, setHasLevel2] = useState(true);
  const [unitNames, setUnitNames] = useState<UnitNames>({
    level1: 'كرتونة',
    level2: 'باكت',
    level3: 'قطعة'
  });

  const [qtyL2InL1, setQtyL2InL1] = useState<number>(0); 
  const [qtyL3InL2, setQtyL3InL2] = useState<number>(0); 
  const [qtyL3InL1, setQtyL3InL1] = useState<number>(0); 

  useEffect(() => {
    setProducts(storageService.getProducts());
  }, []);

  useEffect(() => {
    if (hasLevel2) {
      setQtyL3InL1(qtyL2InL1 * qtyL3InL2);
    }
  }, [qtyL2InL1, qtyL3InL2, hasLevel2]);

  const filteredProducts = useMemo(() => {
    return products.filter(p => 
      p.name.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [products, searchTerm]);

  const showToast = (message: string, type: 'success' | 'error' | 'info' = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const resetForm = () => {
    setName('');
    setQtyL2InL1(0);
    setQtyL3InL2(0);
    setQtyL3InL1(0);
    setWholesale({ ...initialPricing });
    setMarket({ ...initialPricing });
    setOurs({ ...initialPricing });
    setHasLevel2(true);
    setUnitNames({
        level1: 'كرتونة',
        level2: 'باكت',
        level3: 'قطعة'
    });
  };

  const [wholesale, setWholesale] = useState<Pricing>({ ...initialPricing });
  const [market, setMarket] = useState<Pricing>({ ...initialPricing });
  const [ours, setOurs] = useState<Pricing>({ ...initialPricing });
  const [aiInsight, setAiInsight] = useState<AIInsight | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const handleAddProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      showToast('يرجى إدخال اسم الصنف أولاً', 'error');
      return;
    }

    const newProduct: Product = {
      id: crypto.randomUUID(),
      name,
      unitNames: { ...unitNames },
      qtyL2InL1: hasLevel2 ? qtyL2InL1 : 0,
      qtyL3InL1: qtyL3InL1,
      wholesale: { ...wholesale, level2: hasLevel2 ? wholesale.level2 : 0 },
      market: { ...market, level2: hasLevel2 ? market.level2 : 0 },
      ours: { ...ours, level2: hasLevel2 ? ours.level2 : 0 },
      createdAt: Date.now(),
    };

    const updated = [...products, newProduct];
    setProducts(updated);
    storageService.saveProducts(updated);
    resetForm();
    showToast(`تم إضافة "${name}" بنجاح ✅`);
  };

  const handleEditClick = (product: Product) => {
    setEditingProduct(product);
    setIsEditModalOpen(true);
  };

  const handleUpdateProduct = (updatedProduct: Product) => {
    const updatedProducts = products.map(p => p.id === updatedProduct.id ? updatedProduct : p);
    setProducts(updatedProducts);
    storageService.saveProducts(updatedProducts);
    setIsEditModalOpen(false);
    setEditingProduct(null);
    showToast(`تم تحديث "${updatedProduct.name}" بنجاح ✨`);
  };

  const handleDelete = (id: string) => {
    const productToDelete = products.find(p => p.id === id);
    const updated = products.filter(p => p.id !== id);
    setProducts(updated);
    storageService.saveProducts(updated);
    showToast(`تم حذف "${productToDelete?.name}" 🗑️`, 'info');
  };

  const handleClearAll = () => {
    if (products.length === 0) return;
    if (window.confirm('هل أنت متأكد من مسح جميع البيانات؟')) {
      storageService.clearAll();
      setProducts([]);
      setAiInsight(null);
      resetForm();
      showToast('تم تنظيف كافة البيانات بنجاح 🧹');
    }
  };

  const handleExportJSON = () => {
    if (products.length === 0) return;
    const dataStr = JSON.stringify(products, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
    const exportFileDefaultName = `super-namleya-backup-${new Date().toISOString().split('T')[0]}.json`;
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
  };

  const handleImportClick = () => fileInputRef.current?.click();

  const handleFileImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      const imported = storageService.importData(content);
      if (imported.length > 0) {
        setProducts(imported);
        showToast('تم استيراد البيانات بنجاح 📁');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const runAIAnalysis = async () => {
    setIsAnalyzing(true);
    const result = await getAIInsights(products);
    if (result) setAiInsight(result);
    setIsAnalyzing(false);
  };

  const renderUnitSelector = (level: keyof UnitNames, options: string[], label: string, disabled?: boolean) => (
    <div className={`flex-1 ${disabled ? 'opacity-30 pointer-events-none' : ''}`}>
      <label className="block text-[10px] font-bold text-gray-500 mb-1">{label}</label>
      <select
        value={unitNames[level]}
        disabled={disabled}
        onChange={(e) => setUnitNames(prev => ({ ...prev, [level]: e.target.value }))}
        className="w-full px-2 py-2 text-sm border-2 border-gray-100 rounded-xl focus:border-indigo-500 outline-none appearance-none bg-white cursor-pointer hover:border-indigo-200 transition-colors shadow-sm font-bold"
      >
        {options.map(opt => <option key={opt} value={opt}>{opt}</option>)}
      </select>
    </div>
  );

  return (
    <div className="min-h-screen p-4 md:p-8 bg-slate-50 flex flex-col">
      {toast && (
        <div className={`fixed top-8 left-1/2 -translate-x-1/2 z-[110] px-8 py-4 rounded-2xl shadow-2xl text-white font-black transition-all animate-bounce flex items-center gap-3 ${
          toast.type === 'success' ? 'bg-emerald-600' : toast.type === 'error' ? 'bg-red-600' : 'bg-indigo-600'
        }`}>
          <span>{toast.message}</span>
        </div>
      )}

      {editingProduct && (
        <EditProductModal 
          isOpen={isEditModalOpen}
          product={editingProduct}
          onClose={() => setIsEditModalOpen(false)}
          onSave={handleUpdateProduct}
        />
      )}

      <header className="w-full mb-10 flex flex-col xl:flex-row items-center justify-between gap-6 px-4">
        <div className="text-center xl:text-right">
          <h1 className="text-5xl font-black text-slate-900 flex items-center gap-4 justify-center xl:justify-start">
            <div className="bg-indigo-600 text-white w-14 h-14 rounded-2xl shadow-xl flex items-center justify-center rotate-2 select-none">SN</div>
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-slate-900 to-slate-700">سوبر نمليه</span>
          </h1>
          <p className="text-slate-400 mt-2 font-bold text-lg">النظام الذكي المتكامل لإدارة أسعار التجزئة والجملة</p>
        </div>
        
        <div className="flex flex-wrap justify-center gap-3">
          <button onClick={handleImportClick} className="bg-white text-indigo-600 border-2 border-indigo-50 px-6 py-3 rounded-2xl shadow-sm hover:shadow-md hover:bg-indigo-50 text-sm font-black flex items-center gap-2.5 transition-all active:scale-95">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M4 16v1a2 2 0 002 2h12a2 2 0 002-2v-1m-4-8l-4-4m0 0L8 8m4-4v12" /></svg>
            استيراد
          </button>
          <input type="file" ref={fileInputRef} onChange={handleFileImport} accept=".json" className="hidden" />
          
          <button onClick={handleExportJSON} className="bg-white text-purple-600 border-2 border-purple-50 px-6 py-3 rounded-2xl shadow-sm hover:shadow-md hover:bg-purple-50 text-sm font-black flex items-center gap-2.5 transition-all active:scale-95">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M4 16v1a2 2 0 002 2h12a2 2 0 002-2v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
            تصدير
          </button>

          <button onClick={handleClearAll} className="bg-white text-red-600 border-2 border-red-50 px-6 py-3 rounded-2xl shadow-sm hover:shadow-md hover:bg-red-50 text-sm font-black flex items-center gap-2.5 transition-all active:scale-95">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
            تفريغ
          </button>

          <button onClick={runAIAnalysis} disabled={isAnalyzing || products.length === 0} className="bg-indigo-600 text-white px-8 py-3 rounded-2xl shadow-lg hover:shadow-indigo-200 hover:bg-indigo-700 disabled:bg-slate-300 text-sm font-black flex items-center gap-2.5 transition-all active:scale-95">
            {isAnalyzing ? (
              <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
            ) : (
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
            )}
            {isAnalyzing ? 'جاري التحليل...' : 'تحليل ذكي (AI)'}
          </button>
        </div>
      </header>

      <main className="w-full grid grid-cols-1 lg:grid-cols-12 gap-8 px-2 md:px-4 flex-grow">
        <section className="lg:col-span-3">
          <div className="bg-white p-8 rounded-[2.5rem] shadow-xl border border-slate-100 sticky top-8">
            <h2 className="text-2xl font-black text-slate-800 mb-8 border-r-8 border-indigo-600 pr-4">إضافة صنف</h2>
            <form onSubmit={handleAddProduct} className="space-y-8">
              <div className="space-y-2">
                <label className="block text-sm font-black text-slate-700">اسم المنتج</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-5 py-4 bg-slate-50 border-2 border-slate-100 rounded-2xl focus:border-indigo-500 focus:bg-white outline-none transition-all font-bold text-lg"
                  placeholder="مثال: زيت نرجس"
                />
              </div>

              <div className="bg-slate-50 p-6 rounded-[2rem] space-y-5 border border-slate-100 shadow-inner">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">تكوين التعبئة</span>
                  <label className="inline-flex items-center cursor-pointer group">
                    <div className="relative">
                      <input type="checkbox" checked={hasLevel2} onChange={() => setHasLevel2(!hasLevel2)} className="sr-only peer" />
                      <div className="w-12 h-6 bg-slate-200 rounded-full peer peer-focus:ring-4 peer-focus:ring-indigo-100 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[4px] after:left-[4px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-indigo-600 shadow-sm transition-all relative"></div>
                    </div>
                    <span className="mr-3 text-[11px] font-black text-slate-500 group-hover:text-indigo-600 transition-colors">وحدة متوسطة</span>
                  </label>
                </div>

                <div className="flex gap-2">
                  {renderUnitSelector('level1', L1_OPTIONS, 'الوحدة الكبرى')}
                  {renderUnitSelector('level2', L2_OPTIONS, 'المتوسطة', !hasLevel2)}
                  {renderUnitSelector('level3', L3_OPTIONS, 'الصغرى')}
                </div>
                
                <div className="space-y-4">
                  {hasLevel2 ? (
                    <>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                          <label className="block text-[10px] font-black text-slate-400">كم {unitNames.level2} في الـ {unitNames.level1}؟</label>
                          <input
                            type="number"
                            value={qtyL2InL1 || ''}
                            onChange={(e) => setQtyL2InL1(parseInt(e.target.value) || 0)}
                            className="w-full px-4 py-3 bg-white border-2 border-slate-100 rounded-xl text-sm font-black focus:border-indigo-400 outline-none"
                            placeholder="0"
                          />
                        </div>
                        <div className="space-y-1.5">
                          <label className="block text-[10px] font-black text-slate-400">كم {unitNames.level3} في الـ {unitNames.level2}؟</label>
                          <input
                            type="number"
                            value={qtyL3InL2 || ''}
                            onChange={(e) => setQtyL3InL2(parseInt(e.target.value) || 0)}
                            className="w-full px-4 py-3 bg-white border-2 border-slate-100 rounded-xl text-sm font-black focus:border-indigo-400 outline-none"
                            placeholder="0"
                          />
                        </div>
                      </div>
                      <div className="bg-indigo-600/5 p-4 rounded-2xl border-2 border-indigo-100/50 flex items-center justify-between shadow-sm">
                        <span className="text-[11px] font-black text-indigo-700 uppercase">إجمالي الـ{unitNames.level3}</span>
                        <div className="text-2xl font-black text-indigo-700">{qtyL3InL1}</div>
                      </div>
                    </>
                  ) : (
                    <div className="space-y-1.5">
                      <label className="block text-[10px] font-black text-slate-400">كم {unitNames.level3} في الـ {unitNames.level1}؟</label>
                      <input
                        type="number"
                        value={qtyL3InL1 || ''}
                        onChange={(e) => setQtyL3InL1(parseInt(e.target.value) || 0)}
                        className="w-full px-4 py-3 bg-white border-2 border-slate-100 rounded-xl text-sm font-black focus:border-indigo-400 outline-none"
                        placeholder="عدد الوحدات الكلي"
                      />
                    </div>
                  )}
                </div>
              </div>

              <div className="space-y-5">
                <PriceInputGroup label="التكلفة (سعر التاجر)" values={wholesale} unitNames={unitNames} hasLevel2={hasLevel2} colorClass="border-blue-500/20" onChange={(f, v) => setWholesale(prev => ({ ...prev, [f]: v }))} />
                <PriceInputGroup label="سعر السوق المنافس" values={market} unitNames={unitNames} hasLevel2={hasLevel2} colorClass="border-slate-500/10" onChange={(f, v) => setMarket(prev => ({ ...prev, [f]: v }))} />
                <PriceInputGroup label="سعر البيع الخاص بنا" values={ours} unitNames={unitNames} hasLevel2={hasLevel2} colorClass="border-indigo-500/20" onChange={(f, v) => setOurs(prev => ({ ...prev, [f]: v }))} />
              </div>

              <button type="submit" className="w-full bg-indigo-600 text-white py-5 rounded-[1.8rem] font-black text-xl shadow-xl shadow-indigo-200 hover:bg-indigo-700 hover:-translate-y-1 active:scale-[0.97] active:translate-y-0 transition-all flex items-center justify-center gap-3">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M12 4v16m8-8H4" /></svg>
                حفظ المنتج في السجل
              </button>
            </form>
          </div>
        </section>

        <section className="lg:col-span-9 space-y-8">
          {aiInsight && (
            <div className="bg-indigo-950 text-white p-8 rounded-[2.5rem] shadow-2xl relative border-r-[12px] border-indigo-500 overflow-hidden animate-in slide-in-from-top-4 duration-500">
              <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-indigo-500/10 to-transparent pointer-events-none"></div>
              <h3 className="text-2xl font-black mb-4 flex items-center gap-3">
                <div className="bg-indigo-500 p-2 rounded-xl">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
                </div>
                تحليل المخزون والأسعار
              </h3>
              <p className="text-indigo-200 mb-6 font-medium text-lg leading-relaxed">{aiInsight.analysis}</p>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {aiInsight.suggestions.map((s, i) => (
                  <div key={i} className="bg-white/10 p-4 rounded-2xl text-sm font-bold border border-white/10 hover:bg-white/20 transition-colors flex items-start gap-3">
                    <span className="text-indigo-400 text-lg">✦</span> {s}
                  </div>
                ))}
              </div>
              <button onClick={() => setAiInsight(null)} className="absolute top-6 left-6 text-white/40 hover:text-white transition-colors bg-white/10 p-2 rounded-full">✕</button>
            </div>
          )}

          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 px-4">
            <h2 className="text-4xl font-black text-slate-800 flex items-center gap-4">
              سجل السلع النشط
              <span className="bg-indigo-100 text-indigo-600 text-xs px-4 py-1.5 rounded-full font-black border border-indigo-200">{products.length} صنف مسجل</span>
            </h2>
            <div className="relative flex-1 max-w-lg group">
              <input 
                type="text" 
                placeholder="ابحث عن أي منتج أو صنف..." 
                value={searchTerm} 
                onChange={(e) => setSearchTerm(e.target.value)} 
                className="w-full pl-14 pr-8 py-4.5 bg-white border-2 border-slate-100 rounded-[1.5rem] focus:ring-4 focus:ring-indigo-50 focus:border-indigo-500 outline-none text-base font-bold transition-all shadow-sm" 
              />
              <div className="absolute inset-y-0 left-0 pl-5 flex items-center pointer-events-none text-slate-300 group-focus-within:text-indigo-500 transition-colors">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
              </div>
            </div>
          </div>
          <ProductTable products={filteredProducts} onDelete={handleDelete} onEdit={handleEditClick} />
        </section>
      </main>

      <footer className="w-full mt-20 pt-10 border-t border-slate-200 text-center pb-12 px-8">
        <p className="text-slate-400 font-bold text-sm flex items-center justify-center gap-3 select-none">
          <span>© {new Date().getFullYear()} سوبر نمليه</span>
          <span className="text-slate-300">|</span>
          <span className="bg-indigo-50 px-3 py-1 rounded-lg text-indigo-400">نظام الإدارة الرقمية الذكي لرواد التجارة</span>
        </p>
      </footer>
    </div>
  );
};

export default App;
