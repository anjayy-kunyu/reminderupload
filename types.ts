export enum Platform {
  TikTok = 'TikTok',
  Instagram = 'Instagram',
  Facebook = 'Facebook',
  Shopee = 'Shopee',
}

export enum ContentType {
  SoftSelling = 'Softselling/Branding',
  HardSelling = 'Hard Selling',
  Storytelling = 'Storytelling',
}

export enum TaskStatus {
  NotPlanned = 'NOT_PLANNED',
  Draft = 'DRAFT',
  Scheduled = 'SCHEDULED',
  Uploaded = 'UPLOADED',
  Skipped = 'SKIPPED',
}

export enum TemplateType {
  BRANDING = 'BRANDING',
  HARD = 'HARD',
  STORY = 'STORY',
}

export interface Store {
  id: string;
  name: string;
}

export interface StoreRoster {
    storeId: string;
    names: string[];
}

export interface Task {
  id: string;
  date: string; // YYYY-MM-DD
  storeId: string;
  platform: Platform;
  contentType: ContentType | null;
  status: TaskStatus;
  assignee: string | null;
  title: string;
  caption: string;
  hashtag: string;
  scheduledTime: string | null; // HH:mm
  uploadedTime: number | null; // timestamp
  proofLink: string | null;
  notes: string;
  content_outline: string;
  content_template: TemplateType | null;
  content_ready: boolean;
  marked_up_at: number | null;
  skipped_at: number | null;
}

export interface ContentTemplate {
  id: string;
  type: TemplateType;
  contentType: ContentType;
  name: string;
  caption: string;
  hashtags: string;
}

export interface Toast {
  id: number;
  message: string;
  type: 'success' | 'info' | 'error' | 'warning';
  onUndo?: () => void;
}