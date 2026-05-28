import React, { forwardRef } from 'react';
import { InvoiceData, StoreSettings } from '../types';

interface InvoicePreviewProps {
  data: InvoiceData;
  settings: StoreSettings;
}

export const InvoicePreview = forwardRef<HTMLDivElement, InvoicePreviewProps>(({ data, settings }, ref) => {
  let subtotal = 0;

  const formatNumber = (amount: number) => {
    return new Intl.NumberFormat('id-ID', {
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    if (!dateString) return '-';
    // Format to "Kamis, 30 April 2026"
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('id-ID', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    }).format(date);
  };

  const renderItems = () => {
    const rows: React.ReactNode[] = [];
    
    if (data.items.length === 0) {
      return (
        <tr>
          <td colSpan={5} className="py-8 text-center text-gray-400 italic">Belum ada layanan</td>
        </tr>
      );
    }

    data.items.forEach((item, index) => {
      const itemTotal = item.price * item.quantity;
      let baseTotal = itemTotal;
      let extraTotal = 0;
      let extraPages = 0;
      let extraRate = 0;
      
      const svc = settings?.services?.find(s => s.id === item.serviceId);
      
      if (svc && svc.type === 'per_page') {
          const pages = item.pages || 0;
          const maxBase = svc.maxBasePages || 0;
          if (pages > maxBase) {
              extraPages = pages - maxBase;
              extraRate = svc.extraPrice || 0;
              extraTotal = extraPages * extraRate * item.quantity;
              baseTotal = itemTotal - extraTotal; 
          }
      }

      subtotal += baseTotal + extraTotal;

      const basePrice = Math.round(baseTotal / item.quantity) || 0;
      // Clean description (remove the " (106 Halaman)" part for base item if extra pages exist)
      let desc = item.description;
      if (extraPages > 0) {
         desc = desc.split(' (')[0];
      }

      rows.push(
        <tr key={`${item.id}-base`} className="border-b border-gray-100 last:border-0">
          <td className="py-2 sm:py-3 md:py-4 px-2 sm:px-4 md:px-6 text-gray-700 align-top">{index + 1}</td>
          <td className="py-2 sm:py-3 md:py-4 px-2 sm:px-4 text-gray-800 align-top break-words">{desc}</td>
          <td className="py-2 sm:py-3 md:py-4 px-1 sm:px-2 md:px-4 text-center text-gray-800 align-top">{item.quantity}</td>
          <td className="py-2 sm:py-3 md:py-4 px-2 sm:px-4 text-right text-gray-800 align-top">Rp {formatNumber(basePrice)}</td>
          <td className="py-2 sm:py-3 md:py-4 px-2 sm:px-4 md:px-6 text-right font-bold text-gray-900 align-top">Rp {formatNumber(baseTotal)}</td>
        </tr>
      );

      if (extraPages > 0) {
        rows.push(
          <tr key={`${item.id}-extra`} className="border-b border-gray-100 last:border-0 bg-gray-50/50">
            <td className="py-1.5 sm:py-2 md:py-3 px-2 sm:px-4 md:px-6"></td>
            <td className="py-1.5 sm:py-2 md:py-3 px-2 sm:px-4 text-gray-500 text-[9px] sm:text-[10px] md:text-xs">
              <span className="hidden sm:inline">+ </span>{extraPages} Hal<span className="hidden sm:inline">aman</span> Tambahan
            </td>
            <td className="py-1.5 sm:py-2 md:py-3 px-1 sm:px-2 md:px-4 text-center text-gray-500 text-[9px] sm:text-[10px] md:text-xs">{extraPages * item.quantity}</td>
            <td className="py-1.5 sm:py-2 md:py-3 px-2 sm:px-4 text-right text-gray-500 text-[9px] sm:text-[10px] md:text-xs">Rp {formatNumber(extraRate)}</td>
            <td className="py-1.5 sm:py-2 md:py-3 px-2 sm:px-4 md:px-6 text-right font-bold text-gray-700 text-[9px] sm:text-[10px] md:text-xs">Rp {formatNumber(extraTotal)}</td>
          </tr>
        );
      }
    });

    return rows;
  };

  return (
    <div 
      className="w-full flex justify-center py-4 sm:py-8 px-2 sm:px-4 md:px-8 print:p-0 print:block overflow-hidden"
      style={{ color: '#111827' }}
    >
        <div 
          ref={ref} 
          className="w-full max-w-[640px] bg-white shadow-xl sm:shadow-2xl rounded-xl p-5 sm:p-8 md:p-12 print:shadow-none print:w-full print:max-w-none print:p-8 print:rounded-none shrink-0"
          style={{
            fontFamily: '"Inter", sans-serif',
          }}
        >
        {/* Receipt Header */}
        <div className="flex justify-between items-end mb-4 sm:mb-6">
          <div>
            <h1 className="text-xl sm:text-2xl md:text-3xl font-black text-[#ab2e63] tracking-tight mb-1 sm:mb-2">{settings?.storeName || 'Martarapiin'}</h1>
            <p className="text-gray-500 text-[10px] sm:text-xs md:text-sm">Daerah Istimewa Yogyakarta</p>
            <p className="text-[#ab2e63] font-bold mt-0.5 sm:mt-1 text-[10px] sm:text-xs md:text-sm">{settings?.phoneNumber || '088802602523'}</p>
          </div>
          <div className="text-right">
            <h2 className="text-sm sm:text-base md:text-lg font-bold text-[#ab2e63] mb-1">{data.invoiceNumber || 'INV-...'}</h2>
            <p className="text-gray-500 text-[10px] sm:text-xs md:text-sm">{formatDate(data.date)}</p>
          </div>
        </div>

        <div className="border-t-[3px] sm:border-t-4 border-[#ab2e63] w-full mb-4 sm:mb-6"></div>

        {/* Customer Box */}
        <div className="bg-[#fceef4] rounded-lg sm:rounded-xl p-3 sm:p-5 mb-5 sm:mb-8">
          <p className="text-base sm:text-lg md:text-xl font-black text-gray-900">{data.customerName || '-'}</p>
        </div>

        {/* Table */}
        <div className="overflow-hidden mb-12">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#ab2e63] text-white text-[10px] sm:text-xs md:text-sm">
                <th className="py-2 sm:py-3 px-2 sm:px-4 md:px-6 font-semibold w-8 sm:w-12">No</th>
                <th className="py-2 sm:py-3 px-2 sm:px-4 font-semibold">Layanan</th>
                <th className="py-2 sm:py-3 px-1 sm:px-2 md:px-4 font-semibold text-center w-10 sm:w-16">Qty</th>
                <th className="py-2 sm:py-3 px-2 sm:px-4 font-semibold text-right w-20 sm:w-28">Harga</th>
                <th className="py-2 sm:py-3 px-2 sm:px-4 md:px-6 font-semibold text-right w-24 sm:w-36">Subtotal</th>
              </tr>
            </thead>
            <tbody className="text-[10px] sm:text-xs md:text-sm">
              {renderItems()}
              <tr className="bg-[#fceef4]">
                <td colSpan={4} className="py-2 sm:py-3 md:py-4 px-2 sm:px-4 md:px-6 text-right font-black text-[11px] sm:text-sm md:text-lg text-[#ab2e63]">TOTAL</td>
                <td className="py-2 sm:py-3 md:py-4 px-2 sm:px-4 md:px-6 text-right font-black text-[11px] sm:text-sm md:text-lg text-[#ab2e63]">Rp {formatNumber(subtotal)}</td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Payment Info */}
        <div className="text-center mt-6 sm:mt-10 md:mt-12 mb-4 sm:mb-6">
          <h3 className="text-base sm:text-lg md:text-xl font-black text-gray-900 mb-2 sm:mb-4">Info Pembayaran</h3>
          <p className="text-gray-600 text-[10px] sm:text-xs md:text-sm mb-1">Pembayaran dapat melalui Shopeepay :</p>
          <p className="text-gray-600 text-[10px] sm:text-xs md:text-sm font-medium mb-3 sm:mb-4">{settings?.phoneNumber || '088802602523'} atau QRIS</p>

          <div className="inline-block rounded-xl sm:rounded-2xl overflow-hidden shadow-sm w-full max-w-[150px] sm:max-w-[220px] md:max-w-[280px] border border-gray-100 relative">
            <img src={settings?.qrisImageUrl || '/QRIS.png'} alt="QRIS" className="w-full h-auto object-contain" onError={(e) => {
                // Fallback in case image is missing
                e.currentTarget.style.display = 'none';
            }} />
          </div>
        </div>

        {/* Footer Note */}
        <div className="mt-4 sm:mt-6 md:mt-8 pt-4 sm:pt-6 border-t border-dashed border-gray-300 text-center">
          <p className="text-gray-400 text-[10px] sm:text-xs md:text-sm font-medium">Terima kasih telah menggunakan layanan {settings?.storeName || 'Martarapiin'}</p>
        </div>
      </div>
    </div>
  );
});

InvoicePreview.displayName = 'InvoicePreview';
