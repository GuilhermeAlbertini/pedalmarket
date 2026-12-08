export type Subcategory = {
  slug: string;
  name: string;
  icon?: string;
};

export type CategoryGroup = {
  slug: string;
  name: string;
  icon?: string;
  subcategories: Subcategory[];
};

export type PlanSlug = 'free' | 'featured' | 'store';

export type BrakeType = 'disco_hidraulico' | 'disco_mecanico' | 'rim_brake' | 'outro';
export type WheelDiameter = '29' | '27_5' | '26' | '700c' | '650b' | '20' | 'outro';
export type SuspensionType = 'rigida' | 'hardtail' | 'dianteira_only' | 'full_suspension';
export type GroupsetTier = 'entry' | 'mid' | 'high' | 'top';
export type DrivetrainSpeeds = '1' | '7' | '8' | '9' | '10' | '11' | '12' | '13';

export type Listing = {
  id: string;
  title: string;
  description: string;
  group: string;       // always 'bikes'
  subcategory: string; // subcategory slug
  brand: string;
  model: string;
  year: number;
  // Bike-specific (optional for non-bike listings)
  frameSize?: string;
  frameMaterial?: 'carbono' | 'aluminio' | 'aco' | 'titanio' | 'outro';
  groupset?: string;
  groupsetTier?: GroupsetTier;
  drivetrainSpeeds?: DrivetrainSpeeds;
  wheelset?: string;
  brakeType?: BrakeType;
  wheelDiameter?: WheelDiameter;
  suspensionType?: SuspensionType;
  serialNumber?: string;  // visível na página de detalhe
  acceptsTrade?: boolean;
  negotiable?: boolean;
  acceptsCall?: boolean;
  contactEmail?: string;  // nunca exposto no frontend — relay via API
  priceCents: number;
  condition: 'novo' | 'usado_excelente' | 'usado_bom' | 'usado_regular';
  city: string;
  state: string;
  photos: string[];
  whatsapp: string;
  createdAt: string;
  plan: PlanSlug;
};

export type Profile = {
  id: string;
  name: string;
  whatsapp: string;
  city: string;
  state: string;
  createdAt: string;
};

export type Plan = {
  slug: PlanSlug;
  name: string;
  priceCents: number;
  durationDays: number | null;
  maxPhotos: number;
  maxListings: number | null;
  recommended: boolean;
  perks: string[];
};

export type ReportReason =
  | 'produto_roubado_furtado'
  | 'anuncio_falso'
  | 'preco_abusivo'
  | 'conteudo_inadequado'
  | 'outro';

export type Report = {
  id: string;
  listingId: string;
  reason: ReportReason;
  detail?: string;
  reportedAt: string;
  reporterIp: string;
  reporterIpSource: 'x-real-ip' | 'x-forwarded-for' | 'unknown';
  status: 'open' | 'reviewed' | 'dismissed';
};

export type PrivacyRequestType = 'access' | 'deletion' | 'correction' | 'portability' | 'revoke';

export type PrivacyRequest = {
  id: string;
  type: PrivacyRequestType;
  email: string;
  detail?: string;
  requestedAt: string;
  requesterIp: string;
  status: 'pending' | 'completed' | 'denied';
};
