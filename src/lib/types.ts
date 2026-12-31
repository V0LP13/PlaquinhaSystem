export type PlateStatus = "available" | "linked" | "disabled";
export type AccessType = "qr" | "nfc" | "unknown";

export interface Plate {
  id: string;
  code: string;
  establishment_name: string;
  category: string;
  destination_url: string;
  status: PlateStatus;
  created_at: string;
  updated_at: string;
}

export interface PlateInsert {
  code: string;
  establishment_name?: string;
  category?: string;
  destination_url?: string;
  status?: PlateStatus;
}

export interface PlateUpdate {
  code?: string;
  establishment_name?: string;
  category?: string;
  destination_url?: string;
  status?: PlateStatus;
}

export interface AccessLog {
  id: string;
  plate_id: string;
  access_type: AccessType;
  created_at: string;
}

export interface AccessLogWithPlate extends AccessLog {
  plate?: Pick<Plate, "code" | "establishment_name"> | null;
}

export interface DashboardStats {
  total: number;
  available: number;
  linked: number;
  disabled: number;
  totalAccesses: number;
  accessesToday: number;
  recentAccesses: AccessLogWithPlate[];
}

export interface ActionResult<T = void> {
  ok: boolean;
  data?: T;
  error?: string;
  fieldErrors?: Record<string, string>;
}
