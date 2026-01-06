
import React, { useState, useEffect } from 'react';
import { Product, Pricing, UnitNames } from '../types';
import { PriceInputGroup } from './PriceInputGroup';

interface EditProductModalProps {
  product: Product;
  isOpen: boolean;
  onClose: () => void;
  onSave: (updatedProduct: Product) => void;
}

export const EditProductModal: React.FC<EditProductModalProps> = ({ product, isOpen, onClose, onSave }) => {
  const [editedProduct, setEditedProduct] = useState<Product>({ ...product });
  const [l3PerL2, setL3PerL2] = useState<number>(0);

  useEffect(() => {
    if (isOpen) {
      setEditedProduct({ ...product });
      if (product.qtyL2InL1 > 0) {
        setL3PerL2(Math.round(product.qtyL3InL1 / product.qtyL2InL1));
      }
    }
  }, [isOpen, product]);

  // تحديث إجمالي القطع في الكرتونة تلقائياً عند تعديل التقسيمات
  useEffect(() => {
    if (editedProduct.qtyL2InL1 > 0) {
        setEditedProduct(prev => ({
            ...prev,
            qtyL3InL1: prev.qtyL2InL1 * l3PerL2
        }));
    }
  }, [l3PerL2, editedProduct.qtyL2InL1]);

  if (!isOpen) return null;

  const handlePriceChange = (category: 'wholesale' | 'market' | 'ours', field: keyof Pricing, value: number) => {
    setEditedProduct(prev => ({
      ...prev,
      [category]: { ...prev[category], [field]: value }
    }));
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={onClose}></div>
      <div className="relative bg-white w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl shadow-2xl p-6 md:p-8">
        <div className="flex items-center justify-between mb-8 sticky top-0 bg-white z-10 pb-4 border-b">
          <h2 className="text-2xl font-bold text-gray-800">تعديل بيانات الصنف</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-red-500 p-2">✕</button>
        </div>

        <div className="space-y-6">
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">اسم الصنف</label>
            <input
              type="text"
              value={editedProduct.name}
              onChange={(e) => setEditedProduct(prev => ({ ...prev, name: e.target.value }))}
              className="w-full px-4 py-3 border-2 border-gray-100 rounded-xl focus:border-indigo-500 outline-none transition-all"
            />
          </div>

          <div className="bg-slate-50 p-4 rounded-xl space-y-4">
            <h4 className="text-sm font-bold text-gray-600 mb-2">تعديل الكميات والتقسيمات</h4>
            {editedProduct.qtyL2InL1 > 0 ? (
              <>
                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block text-[10px] font-bold text-gray-500 mb-1">كم {editedProduct.unitNames.level2} في الـ {editedProduct.unitNames.level1}؟</label>
                        <input
                            type="number"
                            value={editedProduct.qtyL2InL1}
                            onChange={(e) => setEditedProduct(prev => ({ ...prev, qtyL2InL1: parseInt(e.target.value) || 0 }))}
                            className="w-full px-3 py-2 border-2 border-gray-100 rounded-lg text-sm font-bold focus:border-indigo-300 outline-none"
                        />
                    </div>
                    <div>
                        <label className="block text-[10px] font-bold text-gray-500 mb-1">كم {editedProduct.unitNames.level3} في الـ {editedProduct.unitNames.level2}؟</label>
                        <input
                            type="number"
                            value={l3PerL2}
                            onChange={(e) => setL3PerL2(parseInt(e.target.value) || 0)}
                            className="w-full px-3 py-2 border-2 border-gray-100 rounded-lg text-sm font-bold focus:border-indigo-300 outline-none"
                        />
                    </div>
                </div>
                <div className="bg-indigo-50 p-3 rounded-xl border border-indigo-100 shadow-inner">
                    <label className="block text-[10px] font-bold text-indigo-600 mb-1">إجمالي عدد {editedProduct.unitNames.level3} في الـ {editedProduct.unitNames.level1}:</label>
                    <div className="text-2xl font-black text-indigo-800 flex items-baseline gap-1">
                        {editedProduct.qtyL3InL1} 
                        <span className="text-xs font-bold text-indigo-400">{editedProduct.unitNames.level3}</span>
                    </div>
                </div>
              </>
            ) : (
              <div>
                <label className="block text-[10px] font-bold text-gray-500 mb-1">كم {editedProduct.unitNames.level3} في الـ {editedProduct.unitNames.level1}؟</label>
                <input
                  type="number"
                  value={editedProduct.qtyL3InL1}
                  onChange={(e) => setEditedProduct(prev => ({ ...prev, qtyL3InL1: parseInt(e.target.value) || 0 }))}
                  className="w-full px-3 py-2 border-2 border-gray-100 rounded-lg text-sm font-bold focus:border-indigo-300 outline-none"
                />
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <PriceInputGroup label="سعر الجملة" values={editedProduct.wholesale} unitNames={editedProduct.unitNames} hasLevel2={editedProduct.qtyL2InL1 > 0} colorClass="border-blue-50" onChange={(f, v) => handlePriceChange('wholesale', f, v)} />
            <PriceInputGroup label="سعر السوق" values={editedProduct.market} unitNames={editedProduct.unitNames} hasLevel2={editedProduct.qtyL2InL1 > 0} colorClass="border-indigo-50" onChange={(f, v) => handlePriceChange('market', f, v)} />
          </div>

          <div className="flex gap-3 pt-6 border-t mt-8">
            <button onClick={() => onSave(editedProduct)} className="flex-1 bg-indigo-600 text-white py-4 rounded-xl font-bold shadow-lg hover:bg-indigo-700 active:scale-95 transition-all">حفظ التعديلات</button>
            <button onClick={onClose} className="flex-1 bg-gray-100 text-gray-600 py-4 rounded-xl font-bold transition-all">إلغاء</button>
          </div>
        </div>
      </div>
    </div>
  );
};
