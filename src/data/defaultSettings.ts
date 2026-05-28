import { StoreSettings } from '../types';

export const DEFAULT_SETTINGS: StoreSettings = {
  storeName: 'Martarapiin',
  phoneNumber: '088802602523',
  qrisImageUrl: '/QRIS.png',
  services: [
    { id: 'nomor_halaman', name: 'Nomor Halaman', type: 'per_file', price: 10000 },
    { id: 'daftar_lengkap', name: 'Daftar Lengkap', type: 'per_file', price: 10000 },
    { id: 'bookmark_pdf', name: 'Bookmark PDF', type: 'flat', price: 15000 },
    { id: 'footnote', name: 'Footnote', type: 'per_file', price: 20000 },
    { id: 'merapikan', name: 'Merapikan', type: 'per_page', basePrice: 15000, maxBasePages: 100, extraPrice: 300 },
    { id: 'cek_typo', name: 'Cek Typo', type: 'per_page', basePrice: 10000, maxBasePages: 100, extraPrice: 150 },
    { id: 'daftar_pustaka', name: 'Daftar Pustaka', type: 'per_file', price: 20000 }
  ]
};
