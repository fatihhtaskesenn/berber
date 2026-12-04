export type UserRole = "user" | "admin";

export type AppointmentStatus =
  | "pending"
  | "confirmed"
  | "completed"
  | "cancelled"
  | "no_show";

export type GalleryCategory =
  | "sac"
  | "sakal"
  | "oncesi_sonrasi"
  | "mekan"
  | "detay";

export type DayKey =
  | "monday"
  | "tuesday"
  | "wednesday"
  | "thursday"
  | "friday"
  | "saturday"
  | "sunday";

export interface DaySchedule {
  is_open: boolean;
  open: string; // HH:mm
  close: string; // HH:mm
}

export type WorkingHours = Record<DayKey, DaySchedule>;

export interface Profile {
  id: string;
  role: UserRole;
  created_at: string;
}

export interface Service {
  id: string;
  name: string;
  description: string;
  price: number;
  duration_minutes: number;
  image_path: string | null;
  is_active: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface Appointment {
  id: string;
  service_id: string;
  customer_name: string;
  customer_phone: string;
  appointment_date: string; // YYYY-MM-DD
  start_time: string; // HH:mm:ss or HH:mm
  end_time: string;
  status: AppointmentStatus;
  customer_note: string;
  admin_note: string;
  created_at: string;
  updated_at: string;
  service?: Pick<Service, "id" | "name" | "price" | "duration_minutes"> | null;
}

export interface BusinessSettings {
  id: number;
  business_name: string;
  tagline: string;
  description: string;
  about_title: string;
  about_content: string;
  hero_title: string;
  hero_subtitle: string;
  hero_image_path: string | null;
  logo_path: string | null;
  reel_urls?: string[];
  address: string;
  phone: string;
  whatsapp: string;
  instagram: string;
  tiktok?: string;
  maps_url: string;
  footer_text: string;
  working_hours: WorkingHours;
  slot_interval_minutes: number;
  buffer_minutes: number;
  allow_same_day: boolean;
  max_advance_days: number;
  auto_confirm_appointments: boolean;
  timezone: string;
  updated_at: string;
}

export interface SpecialClosedDate {
  id: string;
  closed_date: string; // YYYY-MM-DD
  reason: string;
  created_at: string;
}

export interface GalleryImage {
  id: string;
  storage_path: string;
  alt_text: string;
  caption: string;
  category: GalleryCategory;
  sort_order: number;
  is_visible: boolean;
  created_at: string;
}

export interface ContactMessage {
  id: string;
  name: string;
  contact: string;
  message: string;
  is_read: boolean;
  is_archived: boolean;
  created_at: string;
}

export interface BookedSlot {
  start_time: string;
  end_time: string;
}
