import { Store, Platform, ContentType, ContentTemplate, TemplateType } from './types';

export const STORES: Store[] = [
  { id: 'arsakhacloth', name: 'arsakhacloth' },
  { id: 'hshcloth', name: 'hshcloth' },
  { id: 'tripleadistro', name: 'triple a distro' },
  { id: 'kaosilogis', name: 'kaosilogis' },
  { id: 'kanaya', name: 'kanaya' },
  { id: 'cornerconcept', name: 'corner concept' },
];

export const PLATFORMS: Platform[] = [
  Platform.TikTok,
  Platform.Instagram,
  Platform.Facebook,
  Platform.Shopee,
];

export const CONTENT_TYPES: ContentType[] = [
  ContentType.SoftSelling,
  ContentType.HardSelling,
  ContentType.Storytelling,
];

export const STATUS_COLORS: { [key: string]: string } = {
  NOT_PLANNED: 'bg-gray-200 text-gray-800',
  DRAFT: 'bg-yellow-200 text-yellow-800',
  SCHEDULED: 'bg-purple-200 text-purple-800',
  UPLOADED: 'bg-green-200 text-green-800',
  SKIPPED: 'bg-red-200 text-red-800',
};

export const STATUS_LEGEND = [
    { label: 'Not Planned', color: 'bg-gray-200' },
    { label: 'Draft', color: 'bg-yellow-200' },
    { label: 'Scheduled', color: 'bg-purple-200' },
    { label: 'Uploaded', color: 'bg-green-200' },
    { label: 'Skipped', color: 'bg-red-200' },
];

export const CONTENT_TEMPLATES: ContentTemplate[] = [
  // Softselling/Branding
  { id: 'B01', type: TemplateType.BRANDING, contentType: ContentType.SoftSelling, name: 'Brand Value',
    caption: 'Kerja boleh capek, style jangan kendor. Kaos {store} nemenin ritme lo tiap hari. Cek profil buat koleksi lengkap!',
    hashtags: '#kaoscustom #brandlocal #ootd #kerjakeren' },
  { id: 'B02', type: TemplateType.BRANDING, contentType: ContentType.SoftSelling, name: 'Social Proof',
    caption: 'Udah banyak yang pindah ke {store} karena bahannya adem & awet. Kalo setuju, drop emoji 🔥.',
    hashtags: '#softselling #qualityfirst #localbrand' },
  { id: 'B03', type: TemplateType.BRANDING, contentType: ContentType.SoftSelling, name: 'Mini Story',
    caption: 'Dari bengkel ke timeline—cerita kerja keras lo pantas dilihat. Save biar gak lupa!',
    hashtags: '#banggaakanprofesimu #dailyfit' },
  // Hard Selling
  { id: 'H01', type: TemplateType.HARD, contentType: ContentType.HardSelling, name: 'Diskon Terbatas',
    caption: 'Diskon hari ini aja! DTF premium, adem, siap kirim. Klik keranjang sekarang sebelum habis!',
    hashtags: '#promo #limitedstock #belisekarang' },
  { id: 'H02', type: TemplateType.HARD, contentType: ContentType.HardSelling, name: 'Order Cepat',
    caption: 'Butuh seragam? Order kilat, sablon awet, harga masuk akal. DM sekarang!',
    hashtags: '#hardselling #seragamkerja' },
  { id: 'H03', type: TemplateType.HARD, contentType: ContentType.HardSelling, name: 'Penawaran Spesial',
    caption: 'Gratis desain + bisa COD. Tinggal chat, besok langsung jadi.',
    hashtags: '#fastservice #customtee' },
  // Storytelling
  { id: 'S01', type: TemplateType.STORY, contentType: ContentType.Storytelling, name: 'Proses & Perjuangan',
    caption: 'Dulu diremehin, sekarang ditanya tarif. Baju ini saksi proses lo. Lanjut gas kerja!',
    hashtags: '#storytelling #progres' },
  { id: 'S02', type: TemplateType.STORY, contentType: ContentType.Storytelling, name: 'Nilai Kerja Keras',
    caption: 'Shift malam, tangan kotor, hati bersih. Yang penting halal & bangga!',
    hashtags: '#kerjakeras #bangga' },
  { id: 'S03', type: TemplateType.STORY, contentType: ContentType.Storytelling, name: 'Identitas Diri',
    caption: 'Bukan cuma kain, ini identitas. Lo kerja apa pun—tetap keren.',
    hashtags: '#selfworth #workerspride' }
];

export const REQUIRED_UPLOADS_PER_DAY = 3;