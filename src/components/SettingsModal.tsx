import React, { useState, useEffect } from 'react';
import { StoreSettings, ServiceItem } from '../types';
import { X, Plus, Trash2, Save } from 'lucide-react';
import { DEFAULT_SETTINGS } from '../data/defaultSettings';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: StoreSettings;
  onSave: (settings: StoreSettings) => void;
}

export function SettingsModal({ isOpen, onClose, settings, onSave }: SettingsModalProps) {
  const [formData, setFormData] = useState<StoreSettings>(settings || DEFAULT_SETTINGS);

  useEffect(() => {
    if (isOpen) {
      setFormData(settings || DEFAULT_SETTINGS);
    }
  }, [isOpen, settings]);

  if (!isOpen) return null;

  const handleChange = (field: keyof StoreSettings, value: any) => {
    setFormData({ ...formData, [field]: value });
  };

  const handeServiceChange = (idx: number, field: keyof ServiceItem, value: any) => {
    const updatedServices = [...formData.services];
    updatedServices[idx] = { ...updatedServices[idx], [field]: value };
    handleChange('services', updatedServices);
  };

  const addService = () => {
    handleChange('services', [
      ...formData.services,
      { id: `svc_${Date.now()}`, name: '', type: 'per_file', price: 0 }
    ]);
  };

  const removeService = (idx: number) => {
    const updatedServices = formData.services.filter((_, i) => i !== idx);
    handleChange('services', updatedServices);
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        handleChange('qrisImageUrl', reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSave = () => {
    onSave(formData);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 sm:p-6 overflow-y-auto w-full print:hidden">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-3xl flex flex-col max-h-[90vh]">
        <div className="flex items-center justify-between p-4 sm:p-6 border-b border-slate-200 shrink-0">
          <h2 className="text-xl font-bold text-slate-800">Pengaturan Toko</h2>
          <button onClick={onClose} className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-8">
          {/* TOKO INFO */}
          <section className="space-y-4">
            <h3 className="text-lg font-semibold text-slate-700">Identitas Toko</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-600 mb-1">Nama Toko</label>
                <input
                  type="text"
                  value={formData.storeName}
                  onChange={(e) => handleChange('storeName', e.target.value)}
                  className="w-full border border-slate-200 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-[#ab2e63] outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-600 mb-1">Nomor Telepon</label>
                <input
                  type="text"
                  value={formData.phoneNumber}
                  onChange={(e) => handleChange('phoneNumber', e.target.value)}
                  className="w-full border border-slate-200 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-[#ab2e63] outline-none"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-600 mb-1">Upload QRIS</label>
              <div className="flex items-center gap-4">
                {formData.qrisImageUrl && (
                  <div className="w-20 h-20 rounded border border-slate-200 overflow-hidden bg-slate-50 shrink-0">
                    <img src={formData.qrisImageUrl} alt="QRIS" className="w-full h-full object-contain" />
                  </div>
                )}
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="text-sm text-slate-600 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-[#fceef4] file:text-[#ab2e63] hover:file:bg-[#f8dfea] cursor-pointer"
                />
              </div>
            </div>
          </section>

          {/* LAYANAN */}
          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-slate-700">Katalog Layanan Cepat</h3>
              <button 
                onClick={addService}
                className="flex items-center gap-1.5 text-sm font-medium text-[#ab2e63] hover:text-[#8f2552] bg-[#fceef4] hover:bg-[#f8dfea] px-3 py-1.5 rounded-lg transition-colors"
              >
                <Plus className="w-4 h-4" />
                Tambah Layanan
              </button>
            </div>
            
            <div className="space-y-3">
              {formData.services.map((svc, idx) => (
                <div key={idx} className="flex flex-col sm:flex-row gap-3 items-start sm:items-center bg-slate-50/50 p-3 rounded-lg border border-slate-200">
                  <div className="w-full sm:flex-1">
                    <input
                      type="text"
                      placeholder="Nama Layanan"
                      value={svc.name}
                      onChange={(e) => handeServiceChange(idx, 'name', e.target.value)}
                      className="w-full border border-slate-200 rounded-lg p-2 text-sm focus:ring-2 focus:ring-[#ab2e63] outline-none bg-white"
                    />
                  </div>
                  <div className="w-full sm:w-32 shrink-0">
                    <select
                      value={svc.type}
                      onChange={(e) => handeServiceChange(idx, 'type', e.target.value as any)}
                      className="w-full border border-slate-200 rounded-lg p-2 text-sm focus:ring-2 focus:ring-[#ab2e63] outline-none bg-white"
                    >
                      <option value="per_file">Per File</option>
                      <option value="per_page">Per Halaman</option>
                      <option value="flat">Lump Sum</option>
                    </select>
                  </div>
                  
                  {svc.type === 'per_page' ? (
                    <div className="flex gap-2 w-full sm:w-auto">
                      <input
                        type="number"
                        placeholder="Harga Dasar"
                        value={svc.basePrice || ''}
                        onChange={(e) => handeServiceChange(idx, 'basePrice', parseInt(e.target.value) || 0)}
                        className="w-full sm:w-28 border border-slate-200 rounded-lg p-2 text-sm text-right focus:ring-2 focus:ring-[#ab2e63] outline-none bg-white"
                        title="Harga Dasar"
                      />
                      <input
                        type="number"
                        placeholder="Batas Hal"
                        value={svc.maxBasePages || ''}
                        onChange={(e) => handeServiceChange(idx, 'maxBasePages', parseInt(e.target.value) || 0)}
                        className="w-full sm:w-24 border border-slate-200 rounded-lg p-2 text-sm text-right focus:ring-2 focus:ring-[#ab2e63] outline-none bg-white"
                        title="Batas Halaman Dasar"
                      />
                      <input
                        type="number"
                        placeholder="Harga /Hal Tambahan"
                        value={svc.extraPrice || ''}
                        onChange={(e) => handeServiceChange(idx, 'extraPrice', parseInt(e.target.value) || 0)}
                        className="w-full sm:w-32 border border-slate-200 rounded-lg p-2 text-sm text-right focus:ring-2 focus:ring-[#ab2e63] outline-none bg-white"
                        title="Harga /Halaman Tambahan"
                      />
                    </div>
                  ) : (
                    <div className="w-full sm:w-32 shrink-0">
                      <input
                        type="number"
                        placeholder="Harga"
                        value={svc.price || ''}
                        onChange={(e) => handeServiceChange(idx, 'price', parseInt(e.target.value) || 0)}
                        className="w-full border border-slate-200 rounded-lg p-2 text-sm text-right focus:ring-2 focus:ring-[#ab2e63] outline-none bg-white"
                      />
                    </div>
                  )}
                  
                  <button
                    onClick={() => removeService(idx)}
                    className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors shrink-0 mx-auto sm:mx-0"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
              {formData.services.length === 0 && (
                <div className="text-center py-6 text-sm text-slate-500 bg-slate-50 rounded-lg border border-dashed border-slate-200">
                  Belum ada layanan presets.
                </div>
              )}
            </div>
          </section>
        </div>

        <div className="p-4 sm:p-6 border-t border-slate-200 shrink-0 flex justify-end gap-3">
          <button 
            onClick={onClose}
            className="px-5 py-2.5 rounded-lg text-sm font-medium text-slate-600 bg-white border border-slate-200 hover:bg-slate-50 transition-colors"
          >
            Batal
          </button>
          <button 
            onClick={handleSave}
            className="px-5 py-2.5 rounded-lg text-sm font-semibold text-white bg-[#ab2e63] hover:bg-[#8f2552] flex items-center gap-2 transition-colors shadow-sm"
          >
            <Save className="w-4 h-4" />
            Simpan Pengaturan
          </button>
        </div>
      </div>
    </div>
  );
}
