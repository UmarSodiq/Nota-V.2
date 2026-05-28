export interface ServiceItem {
  id: string;
  name: string;
  type: 'per_file' | 'per_page' | 'flat';
  price?: number;
  basePrice?: number;
  maxBasePages?: number;
  extraPrice?: number;
}

export interface StoreSettings {
  storeName: string;
  phoneNumber: string;
  qrisImageUrl?: string;
  services: ServiceItem[];
}

export interface InvoiceItem {
  id: string;
  description: string;
  quantity: number;
  price: number;
  serviceId?: string;
  pages?: number;
}

export interface InvoiceData {
  invoiceNumber: string;
  date: string;
  customerName: string;
  items: InvoiceItem[];
}
