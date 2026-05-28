import React, { useState } from 'react';
import { InvoiceData } from '../types';
import { FileText, X, Search } from 'lucide-react';

interface ArchiveSidebarProps {
  isOpen: boolean;
  onClose: () => void;
  invoices: InvoiceData[];
  onSelectInvoice: (invoice: InvoiceData) => void;
}

export function ArchiveSidebar({ isOpen, onClose, invoices, onSelectInvoice }: ArchiveSidebarProps) {
  const [searchQuery, setSearchQuery] = useState('');

  if (!isOpen) return null;

  const filteredInvoices = invoices.filter(invoice => {
    const query = searchQuery.toLowerCase();
    const invNumberMatch = invoice.invoiceNumber?.toLowerCase().includes(query) ?? false;
    const customerMatch = invoice.customerName?.toLowerCase().includes(query) ?? false;
    return invNumberMatch || customerMatch;
  });

  return (
    <div className="fixed inset-y-0 left-0 w-80 bg-white border-r border-slate-200 shadow-2xl z-50 flex flex-col transform transition-transform duration-300 print:hidden">
      <div className="h-16 border-b border-slate-200 flex items-center justify-between px-6 shrink-0">
        <h2 className="text-lg font-bold text-slate-800">Arsip Nota</h2>
        <button 
          onClick={onClose}
          className="p-2 hover:bg-slate-100 rounded-lg text-slate-500 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="p-4 border-b border-slate-100 shrink-0">
        <div className="relative">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input 
            type="text" 
            placeholder="Cari nota atau pelanggan..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>
      </div>
      
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {filteredInvoices.length === 0 ? (
          <div className="text-center py-10 text-slate-400">
            <FileText className="w-12 h-12 mx-auto mb-3 opacity-20" />
            <p className="text-sm">{searchQuery ? 'Tidak ada hasil ditemukan.' : 'Belum ada nota tersimpan.'}</p>
          </div>
        ) : (
          filteredInvoices.map((invoice, idx) => (
            <button
              key={invoice.invoiceNumber || idx}
              onClick={() => {
                onSelectInvoice(invoice);
                onClose();
              }}
              className="w-full text-left p-4 rounded-xl border border-slate-200 hover:border-indigo-300 hover:shadow-md transition-all bg-white group"
            >
              <div className="flex justify-between items-start mb-2">
                <span className="font-semibold text-slate-800 group-hover:text-indigo-600 transition-colors">
                  {invoice.invoiceNumber || 'Tanpa Nomor'}
                </span>
                <span className="text-xs text-slate-400">
                  {new Date(invoice.date).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })}
                </span>
              </div>
              <p className="text-sm text-slate-600 truncate mb-1">
                {invoice.customerName || 'Pelanggan Anonim'}
              </p>
              <p className="text-xs font-medium text-slate-500">
                {invoice.items.length} Layanan
              </p>
            </button>
          ))
        )}
      </div>
    </div>
  );
}
