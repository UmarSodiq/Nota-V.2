import { useState, useRef, useEffect } from 'react';
import { InvoiceForm } from './components/InvoiceForm';
import { InvoicePreview } from './components/InvoicePreview';
import { ArchiveSidebar } from './components/ArchiveSidebar';
import { SettingsModal } from './components/SettingsModal';
import { Login } from './components/Login';
import { InvoiceData, StoreSettings } from './types';
import { DEFAULT_SETTINGS } from './data/defaultSettings';
import { Receipt, Download, FileEdit, Eye, Share2, Settings } from 'lucide-react';
import * as htmlToImage from 'html-to-image';
import { auth, db } from './lib/firebase';
import { onAuthStateChanged } from 'firebase/auth';
import { collection, doc, setDoc, getDoc, onSnapshot, query, where, orderBy, serverTimestamp } from 'firebase/firestore';

export default function App() {
  const printRef = useRef<HTMLDivElement>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isAuthChecking, setIsAuthChecking] = useState(true);

  const [settings, setSettings] = useState<StoreSettings>(DEFAULT_SETTINGS);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  const [invoiceData, setInvoiceData] = useState<InvoiceData>({
    invoiceNumber: `INV/${new Date().getFullYear()}/${(new Date().getMonth() + 1).toString().padStart(2, '0')}/${Math.floor(Math.random() * 1000).toString().padStart(3, '0')}`,
    date: new Date().toISOString().split('T')[0],
    customerName: '',
    items: [],
  });

  const [savedInvoices, setSavedInvoices] = useState<InvoiceData[]>([]);
  const [isArchiveOpen, setIsArchiveOpen] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setIsAuthenticated(!!user);
      setIsAuthChecking(false);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!isAuthenticated || !auth.currentUser) return;

    const reqSettings = doc(db, 'settings', 'martarapiin');
    const unsubSettings = onSnapshot(reqSettings, (docSnap) => {
      if (docSnap.exists()) {
        setSettings(docSnap.data() as StoreSettings);
      }
    });

    const q = query(
      collection(db, 'invoices'),
      where('tenantId', '==', 'martarapiin')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const loaded: InvoiceData[] = snapshot.docs
        .sort((a, b) => {
          const aTime = a.data().createdAt?.toMillis() || 0;
          const bTime = b.data().createdAt?.toMillis() || 0;
          return bTime - aTime;
        })
        .map(doc => {
          const data = doc.data();
          return {
            invoiceNumber: data.invoiceNumber,
            date: data.date,
            customerName: data.customerName,
            items: data.items,
          };
        });
      setSavedInvoices(loaded);
    }, (error) => {
      console.error('Firestore Error:', error);
    });

    return () => {
      unsubSettings();
      unsubscribe();
    };
  }, [isAuthenticated]);

  const handleSaveSettings = async (newSettings: StoreSettings) => {
    try {
      await setDoc(doc(db, 'settings', 'martarapiin'), newSettings);
      setSettings(newSettings);
    } catch (err) {
      console.error('Error saving settings:', err);
    }
  };

  const saveInvoice = async (data: InvoiceData) => {
    if (!auth.currentUser) return;

    // Use invoiceNumber as document ID, strip slashes
    const docId = data.invoiceNumber.replace(/\//g, '-');
    const invoiceRef = doc(db, 'invoices', docId);

    try {
      const docSnap = await getDoc(invoiceRef);
      const cleanItems = data.items.map(item => {
        const cleanItem: any = { ...item };
        Object.keys(cleanItem).forEach(key => {
          if (cleanItem[key] === undefined) {
            delete cleanItem[key];
          }
        });
        return cleanItem;
      });

      const invoicePayload: any = {
        tenantId: 'martarapiin',
        invoiceNumber: data.invoiceNumber || '',
        customerName: data.customerName || '',
        date: data.date || '',
        items: cleanItems,
        createdBy: auth.currentUser.uid,
      };

      if (!docSnap.exists()) {
        invoicePayload.createdAt = serverTimestamp();
        await setDoc(invoiceRef, invoicePayload);
      } else {
        await setDoc(invoiceRef, invoicePayload, { merge: true });
      }
    } catch (e) {
      console.error('Error saving invoice:', e);
    }
  };

  const handleSaveAndDownload = async () => {
    // 1. Save to Firebase
    await saveInvoice(invoiceData);

    // 2. Download as JPG
    if (printRef.current) {
      try {
        const dataUrl = await htmlToImage.toJpeg(printRef.current, { 
          quality: 0.95,
          backgroundColor: '#ffffff',
          pixelRatio: 2 // Higher resolution
        });
        const link = document.createElement('a');
        link.download = `Nota-${invoiceData.invoiceNumber || 'Martarapiin'}.jpg`;
        link.href = dataUrl;
        link.click();
      } catch (err) {
        console.error("Gagal membuat JPG", err);
      }
    }
  };

  const handleShareWhatsApp = async () => {
    // 1. Save to Firebase
    await saveInvoice(invoiceData);

    // 2. Share as JPG
    if (printRef.current) {
      try {
        const dataUrl = await htmlToImage.toJpeg(printRef.current, { 
          quality: 0.95,
          backgroundColor: '#ffffff',
          pixelRatio: 2 // Higher resolution
        });
        
        const response = await fetch(dataUrl);
        const blob = await response.blob();
        const file = new File([blob], `Nota-${invoiceData.invoiceNumber || 'Martarapiin'}.jpg`, { type: 'image/jpeg' });
        
        const text = `Halo Kak ${invoiceData.customerName || ''},\nBerikut ini nota tagihan dari Martarapiin.\nNo: ${invoiceData.invoiceNumber}\n\nTerima kasih.`;

        if (navigator.canShare && navigator.canShare({ files: [file] })) {
          await navigator.share({
            files: [file],
            title: `Nota Martarapiin - ${invoiceData.invoiceNumber}`,
            text: text,
          });
        } else {
          // Fallback if file sharing is not supported (e.g. desktop web)
          const fallbackText = `Halo Kak ${invoiceData.customerName || ''},\nBerikut ini detail tagihan dari Martarapiin:\nNo: ${invoiceData.invoiceNumber}\n\nTerima kasih.`;
          window.open(`https://wa.me/?text=${encodeURIComponent(fallbackText)}`);
        }
      } catch (err) {
        console.error("Gagal membagikan nota", err);
        alert("Terjadi kesalahan saat membagikan nota.");
      }
    }
  };

  const handleNewInvoice = () => {
    setInvoiceData({
      invoiceNumber: `INV/${new Date().getFullYear()}/${(new Date().getMonth() + 1).toString().padStart(2, '0')}/${Math.floor(Math.random() * 1000).toString().padStart(3, '0')}`,
      date: new Date().toISOString().split('T')[0],
      customerName: '',
      items: [],
    });
  };

  if (isAuthChecking) {
    return <div className="min-h-screen flex items-center justify-center bg-slate-50">Memuat...</div>;
  }

  if (!isAuthenticated) {
    return <Login onLoginSuccess={() => setIsAuthenticated(true)} />;
  }

  return (
    <div className="flex flex-col h-screen w-full bg-slate-50 font-sans text-slate-900 overflow-hidden relative">
      <ArchiveSidebar 
        isOpen={isArchiveOpen} 
        onClose={() => setIsArchiveOpen(false)} 
        invoices={savedInvoices}
        onSelectInvoice={(inv) => {
          setInvoiceData(inv);
        }}
      />

      {/* Header */}
      <header className="h-auto flex-col md:flex-row flex md:items-center justify-between p-4 md:px-8 bg-white border-b border-slate-200 shrink-0 print:hidden shrink-0 space-y-4 md:space-y-0">
        <div className="flex items-center justify-between w-full md:w-auto">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-[#ab2e63] rounded flex items-center justify-center text-white font-bold">
              M
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-800 tracking-tight">Martarapiin</h1>
              <p className="text-[10px] text-slate-400 uppercase tracking-widest leading-none">Sistem Nota Digital</p>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2 flex-wrap justify-start md:justify-end w-full md:w-auto">
          <button 
            onClick={handleNewInvoice}
            className="flex-1 sm:flex-none justify-center px-4 py-2 rounded-lg text-sm font-medium text-slate-600 bg-slate-100 hover:bg-slate-200 transition-colors"
          >
            Nota Baru
          </button>
          <button 
            onClick={() => setIsArchiveOpen(true)}
            className="flex-1 sm:flex-none flex justify-center items-center gap-2 bg-slate-100 hover:bg-slate-200 px-4 py-2 rounded-lg text-sm font-medium transition-colors"
          >
            Buka Arsip
          </button>
          <button 
            onClick={() => setIsSettingsOpen(true)}
            className="w-10 h-10 sm:w-auto flex justify-center items-center gap-2 bg-slate-100 hover:bg-slate-200 px-0 sm:px-4 py-2 rounded-lg text-sm font-medium transition-colors"
            title="Pengaturan"
          >
            <Settings className="w-5 h-5 sm:w-4 sm:h-4" />
            <span className="hidden sm:inline">Pengaturan</span>
          </button>
          <button 
            onClick={handleShareWhatsApp}
            className="w-full sm:w-auto flex justify-center items-center gap-2 bg-[#25D366] hover:bg-[#1DA851] px-5 py-2 rounded-lg text-sm font-semibold text-white shadow-sm transition-colors"
          >
            <Share2 className="w-4 h-4" />
            <span>Bagikan WA</span>
          </button>
          <button 
            onClick={handleSaveAndDownload}
            className="w-full sm:w-auto flex justify-center items-center gap-2 bg-[#ab2e63] hover:bg-[#8f2552] px-5 py-2 rounded-lg text-sm font-semibold text-white shadow-sm transition-colors"
          >
            <Download className="w-4 h-4" />
            <span>Unduh</span>
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex flex-col md:flex-row overflow-y-auto md:overflow-hidden print:block print:overflow-visible relative">
        
        {/* Left Sidebar: Form */}
        <aside className="flex w-full md:w-[450px] lg:w-[400px] bg-white border-b md:border-b-0 md:border-r border-slate-200 flex-col shrink-0 print:hidden overflow-visible md:overflow-y-auto overflow-x-hidden md:relative z-10">
          <InvoiceForm 
            data={invoiceData} 
            onChange={setInvoiceData} 
            settings={settings}
            onPrint={() => {}}
          />
        </aside>

        {/* Right: Receipt Preview Area */}
        <section className="flex flex-col md:flex-row flex-none md:flex-1 bg-slate-200 items-start justify-center p-4 md:p-8 overflow-x-hidden overflow-y-visible md:overflow-y-auto print:p-0 print:bg-white print:block z-0 border-t md:border-none border-slate-300">
          <div className="print:w-full print:flex print:justify-center py-4 shrink-0 w-full flex justify-center overflow-x-hidden md:overflow-x-visible">
            <InvoicePreview data={invoiceData} settings={settings} ref={printRef} />
          </div>
        </section>
      </main>

      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        settings={settings}
        onSave={handleSaveSettings}
      />
    </div>
  );
}
