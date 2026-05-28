import { Plus, Trash2 } from 'lucide-react';
import { InvoiceData, InvoiceItem, StoreSettings } from '../types';

interface InvoiceFormProps {
  data: InvoiceData;
  settings: StoreSettings;
  onChange: (data: InvoiceData) => void;
  onPrint: () => void;
}

export function InvoiceForm({ data, settings, onChange, onPrint }: InvoiceFormProps) {
  const PREDEFINED_SERVICES = settings?.services || [];

  const handleChange = (field: keyof InvoiceData, value: any) => {
    onChange({ ...data, [field]: value });
  };

  const handleItemChange = (id: string, field: keyof InvoiceItem, value: any) => {
    const newItems = data.items.map((item) => {
      if (item.id === id) {
        const updatedItem = { ...item, [field]: value };
        
        if (field === 'pages' && updatedItem.serviceId) {
          const svc = PREDEFINED_SERVICES.find(s => s.id === updatedItem.serviceId);
          if (svc && svc.type === 'per_page') {
            const p = updatedItem.pages || 0;
            if (p <= (svc.maxBasePages || 0)) {
              updatedItem.price = svc.basePrice || 0;
            } else {
              updatedItem.price = (svc.basePrice || 0) + ((p - (svc.maxBasePages || 0)) * (svc.extraPrice || 0));
            }
            updatedItem.description = `${svc.name} (${p} Halaman)`;
          }
        }
        
        return updatedItem;
      }
      return item;
    });
    handleChange('items', newItems);
  };

  const addService = (svc?: typeof PREDEFINED_SERVICES[0]) => {
    let newItem: InvoiceItem;
    if (svc) {
      const initialPages = svc.type === 'per_page' ? 1 : undefined;
      newItem = {
        id: crypto.randomUUID(),
        description: svc.type === 'per_page' ? `${svc.name} (${initialPages} Halaman)` : svc.name,
        quantity: 1,
        price: svc.type === 'per_page' ? svc.basePrice! : svc.price!,
        serviceId: svc.id,
        pages: initialPages,
      };
    } else {
      newItem = {
        id: crypto.randomUUID(),
        description: '',
        quantity: 1,
        price: 0,
      };
    }
    handleChange('items', [...data.items, newItem]);
  };

  const removeItem = (id: string) => {
    handleChange('items', data.items.filter((item) => item.id !== id));
  };

  const subtotal = data.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const total = subtotal;

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(amount).replace('Rp', 'Rp ');
  };

  return (
    <div className="p-6 flex flex-col gap-6 h-full overflow-y-auto">
      <section>
        <h2 className="text-xs font-bold text-slate-400 uppercase mb-4 tracking-wider">Informasi Pelanggan</h2>
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1">Nama Pelanggan</label>
            <input
              type="text"
              value={data.customerName}
              onChange={(e) => handleChange('customerName', e.target.value)}
              className="w-full border border-slate-200 rounded-md p-2 text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
              placeholder="Contoh: Bpk. Adi Wijaya"
            />
          </div>
        </div>
      </section>

      <section className="flex-1 flex flex-col">
        <h2 className="text-xs font-bold text-slate-400 uppercase mb-4 tracking-wider">Detail Layanan</h2>
        <div className="space-y-3 overflow-y-auto pr-2">
          {data.items.map((item) => {
            const isPredefined = !!item.serviceId;
            const svc = isPredefined ? PREDEFINED_SERVICES.find(s => s.id === item.serviceId) : null;
            const isPerPage = svc?.type === 'per_page';

            return (
              <div key={item.id} className="flex flex-col gap-2 relative group border border-slate-200 p-2 sm:p-3 rounded-lg bg-slate-50/50">
                <div className="flex gap-2 items-center w-full">
                  <div className="flex-1">
                    <input
                      type="text"
                      value={item.description}
                      onChange={(e) => handleItemChange(item.id, 'description', e.target.value)}
                      className="w-full border border-slate-200 rounded-md p-2 text-sm focus:ring-2 focus:ring-indigo-500 outline-none bg-white"
                      placeholder="Layanan..."
                    />
                  </div>
                  
                  <div className="w-14 sm:w-16 shrink-0">
                    <input
                      type="number"
                      min="1"
                      value={item.quantity}
                      onChange={(e) => handleItemChange(item.id, 'quantity', parseInt(e.target.value) || 0)}
                      className="w-full border border-slate-200 rounded-md p-2 text-sm text-center focus:ring-2 focus:ring-indigo-500 outline-none bg-white"
                      title="Qty (File)"
                    />
                  </div>

                  <div className="w-24 sm:w-28 shrink-0">
                    <input
                      type="number"
                      min="0"
                      value={item.price}
                      onChange={(e) => handleItemChange(item.id, 'price', parseInt(e.target.value) || 0)}
                      className={`w-full border border-slate-200 rounded-md p-2 text-sm text-right focus:ring-2 focus:ring-indigo-500 outline-none ${isPredefined && !isPerPage ? 'bg-slate-100 text-slate-500 cursor-not-allowed' : 'bg-white'}`}
                      placeholder="0"
                      title="Harga Satuan"
                      disabled={isPredefined && !isPerPage}
                    />
                  </div>
                  
                  <button
                    onClick={() => removeItem(item.id)}
                    className="p-1.5 sm:p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-md transition-colors shrink-0"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                {isPerPage && (
                  <div className="flex items-center gap-2 text-xs px-1">
                    <label className="text-slate-500 font-medium whitespace-nowrap">Jumlah Halaman:</label>
                    <input
                      type="number"
                      min="0"
                      value={item.pages || ''}
                      onChange={(e) => handleItemChange(item.id, 'pages', parseInt(e.target.value) || 0)}
                      className="w-16 border border-slate-200 rounded-md p-1 px-2 text-center focus:ring-2 focus:ring-indigo-500 outline-none bg-white"
                      placeholder="0"
                    />
                  </div>
                )}
              </div>
            );
          })}
          
          <div className="flex flex-col gap-3 mt-6 pt-6 border-t border-slate-200">
            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-2">
              Katalog Layanan
              <span className="h-px flex-1 bg-slate-200"></span>
            </h3>
            <div className="flex flex-wrap gap-2">
              {PREDEFINED_SERVICES.map(svc => (
                <button
                  key={svc.id}
                  onClick={() => addService(svc)}
                  className="group px-3 py-1.5 text-xs font-medium bg-white hover:bg-indigo-50 text-slate-600 hover:text-indigo-700 rounded-lg transition-all border border-slate-200 hover:border-indigo-200 flex items-center gap-1.5 shadow-sm"
                >
                  <span className="text-slate-400 group-hover:text-indigo-500 transition-colors">+</span>
                  {svc.name}
                </button>
              ))}
            </div>
            <div className="pt-2">
              <button
                onClick={() => addService()}
                className="w-full py-2.5 px-4 text-xs text-slate-600 font-medium hover:text-[#ab2e63] bg-slate-50 hover:bg-[#fceef4] border border-dashed border-slate-300 hover:border-[#ab2e63] rounded-lg flex items-center justify-center gap-1.5 transition-all"
              >
                <Plus className="w-4 h-4" />
                Input Layanan Manual
              </button>
            </div>
          </div>
        </div>
        
        <div className="mt-6 pt-6 border-t border-slate-100">
           <div className="flex gap-4">
             <div className="flex-1">
               <label className="block text-xs font-medium text-slate-500 mb-1">No. Nota (Otomatis)</label>
               <input
                 type="text"
                 value={data.invoiceNumber}
                 readOnly
                 className="w-full border border-slate-200 rounded-md p-2 text-sm bg-slate-50 text-slate-500 outline-none cursor-not-allowed"
               />
             </div>
             <div className="flex-1">
               <label className="block text-xs font-medium text-slate-500 mb-1">Tanggal</label>
               <input
                 type="date"
                 value={data.date}
                 onChange={(e) => handleChange('date', e.target.value)}
                 className="w-full border border-slate-200 rounded-md p-2 text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
               />
             </div>
           </div>
        </div>
      </section>

      <section className="mt-auto pt-6">
        <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
          <div className="flex justify-between items-center mb-2">
            <span className="text-sm text-slate-500">Subtotal</span>
            <span className="text-sm font-medium">{formatCurrency(subtotal)}</span>
          </div>
          <div className="flex justify-between items-center pt-2 border-t border-slate-200">
            <span className="text-base font-bold text-slate-800">Total Pembayaran</span>
            <span className="text-base font-bold text-indigo-600">{formatCurrency(Math.max(0, total))}</span>
          </div>
        </div>
      </section>
    </div>
  );
}
