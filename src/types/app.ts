export type ViewRoute =
  | { name: 'home' }
  | { name: 'news'; category?: NewsCategory | 'همه'; deputyId?: string }
  | { name: 'deputy'; slug: DeputySlug }
  | { name: 'course'; courseId: string }
  | { name: 'congress'; tab?: CongressTab; martyrId?: string }
  | { name: 'fadaei' }
  | { name: 'forms'; formId?: string; filter?: 'all' | 'registration' | 'survey' }
  | { name: 'admin'; tab?: AdminTab };

export type DeputySlug =
  | 'media'
  | 'cultural'
  | 'scientific'
  | 'growth'
  | 'policy'
  | 'jahadi';

export type NewsCategory =
  | 'اخبار تشکیلاتی'
  | 'اطلاعیه‌ها'
  | 'بیانیه‌ها'
  | 'گزارش رویدادها';

export type CongressTab = 'martyrs' | 'about' | 'memorials';

export type AdminTab =
  | 'dashboard'
  | 'news'
  | 'deputies'
  | 'congress'
  | 'forms'
  | 'responses';

export interface WorkingGroup {
  title: string;
  description: string;
}

export interface Deputy {
  id: string;
  index: string;
  slug: DeputySlug;
  name: string;
  shortName: string;
  mission: string;
  description: string;
  accentColor: string;
  secondaryColor: string;
  frameTag: string;
  iconKey: 'radio' | 'feather' | 'microscope' | 'compass' | 'scale' | 'heart-handshake';
  workingGroups: WorkingGroup[];
  goals: string[];
  activeCoursesCount: number;
  newsCount: number;
}

export interface NewsItem {
  id: string;
  title: string;
  excerpt: string;
  body: string[];
  category: NewsCategory;
  deputySlug: DeputySlug;
  dateISO: string;
  readMinutes: number;
  urgent?: boolean;
  featured?: boolean;
  aspectTag: string;
  importance: number;
  linkedFormId?: string;
}

export interface CourseSyllabusModule {
  title: string;
  detail: string;
  duration: string;
}

export interface CourseAnnouncement {
  id: string;
  title: string;
  dateISO: string;
  body: string;
  important?: boolean;
}

export interface CourseStory {
  id: string;
  title: string;
  author: string;
  role: string;
  tag: string;
  excerpt: string;
  body: string[];
}

export interface CourseItem {
  id: string;
  title: string;
  deputySlug: DeputySlug;
  campus: string;
  mode: 'حضوری' | 'مجازی' | 'ترکیبی';
  dateLabel: string;
  sessions: string;
  status: 'باز' | 'تکمیل ظرفیت' | 'به‌زودی';
  summary: string;
  linkedFormId?: string;
  isFlagship?: boolean;
  subtitle?: string;
  description?: string;
  instructor?: string;
  objectives?: string[];
  syllabus?: CourseSyllabusModule[];
  announcements?: CourseAnnouncement[];
  stories?: CourseStory[];
  galleryTags?: string[];
}

export interface MartyrProfile {
  id: string;
  fullName: string;
  title: string;
  campus: string;
  city: string;
  birthYear: string;
  martyrdomDate: string;
  martyrdomLocation: string;
  shortBio: string;
  biography: string[];
  quotes: string[];
  memories: Array<{ title: string; narrator: string; text: string }>;
  galleryTags: string[];
}

export interface CongressMemorial {
  id: string;
  title: string;
  status: 'پیش‌رو' | 'برگزار شده';
  dateLabel: string;
  location: string;
  summary: string;
  highlights: string[];
  aspectTag: string;
  linkedFormId?: string;
}

export interface FadaeiProfile {
  fullName: string;
  subtitle: string;
  spotlightQuote: string;
  spotlightIntro: string;
  timeline: Array<{ label: string; value: string }>;
  biography: string[];
  memories: Array<{ title: string; narrator: string; excerpt: string; body: string }>;
  quotes: Array<{ text: string; source: string }>;
  albumTags: string[];
}

export type FieldType =
  | 'text'
  | 'textarea'
  | 'single'
  | 'multi'
  | 'rating'
  | 'file';

export interface FormField {
  id: string;
  label: string;
  type: FieldType;
  required: boolean;
  placeholder?: string;
  options?: string[];
  step: number;
}

export type FormKind = 'registration' | 'survey';
export type FormStatus = 'باز' | 'به‌زودی' | 'پایان‌یافته';

export interface DynamicForm {
  id: string;
  title: string;
  subtitle: string;
  kind: FormKind;
  deputySlug: DeputySlug;
  deadlineISO: string;
  startsAtISO?: string;
  statusOverride?: 'active' | 'ended' | 'upcoming';
  capacity?: number;
  registeredCount: number;
  estimatedMinutes: number;
  anonymous?: boolean;
  fields: FormField[];
}

export interface SubmissionRecord {
  id: string;
  trackingCode: string;
  formId: string;
  submittedAtISO: string;
  status: 'تایید شده' | 'در انتظار بررسی';
  respondentLabel: string;
  campus: string;
  answers: Record<string, string | string[] | number>;
}
