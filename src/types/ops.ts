/**
 * Operations shapes exactly as the backend returns them (velvet-keys-be/app/schemas/maintenance.py,
 * expenses.py, files.py). Amounts are integer minor units + currency.
 */

export type TicketUrgency = "low" | "medium" | "critical";
export type TicketStatus = "reported" | "assigned" | "in_progress" | "resolved";

export interface Ticket {
  id: string;
  unitId: string;
  unitName: string;
  propertyName: string;
  title: string;
  description: string;
  urgency: TicketUrgency;
  status: TicketStatus;
  /** Every worker on the ticket, in assignment order. */
  workers: TicketWorker[];
  /** First assigned worker (older single-worker field). */
  workerId: string | null;
  /** Every assigned worker's name, joined with ", ". */
  workerName: string | null;
  estCostMinor: number | null;
  actualCostMinor: number | null;
  currency: string;
  reportedAt: string;
  resolvedAt: string | null;
  photoCount: number;
}

export interface TicketPhoto {
  fileId: string;
  /** "image/jpeg", "video/mp4", ...; a repair's media can be photos or short videos. */
  mime?: string | null;
  /** Presigned download URL; null when storage is not configured. */
  url: string | null;
  /** Same photo, served as an attachment so the browser saves it. */
  downloadUrl?: string | null;
  note: string | null;
}

export interface TicketEvent {
  type: string;
  note: string | null;
  at: string;
  byUserId: string | null;
  /** Name of whoever did it (a manager or a worker). */
  byName: string | null;
}

export interface TicketDetail extends Ticket {
  photos: TicketPhoto[];
  activity: TicketEvent[];
}

/** GET /maintenance/tickets?view=board */
export interface TicketBoard {
  reported: Ticket[];
  assigned: Ticket[];
  inProgress: Ticket[];
  resolved: Ticket[];
}

export interface TicketListFilter {
  page?: number;
  pageSize?: 10 | 25 | 50;
  status?: TicketStatus;
  urgency?: TicketUrgency;
  unitId?: string;
  propertyId?: string;
  workerId?: string;
  q?: string;
}

export interface CreateTicketInput {
  unitId: string;
  title: string;
  description: string;
  urgency: TicketUrgency;
  workerIds?: string[];
  estCostMinor?: number | null;
  photoFileIds?: string[];
}

export interface UpdateTicketInput {
  title?: string;
  description?: string;
  urgency?: TicketUrgency;
  status?: TicketStatus;
  /** Replaces the whole set of assigned workers ([] unassigns everyone). */
  workerIds?: string[];
  estCostMinor?: number | null;
  actualCostMinor?: number | null;
}

export interface MaintenanceSummary {
  openCount: number;
  criticalCount: number;
  avgResolutionHours: number | null;
  monthRepairSpendMinor: number;
  /** Lifetime record: every repair, how many are resolved, how many reported this year. */
  totalCount: number;
  resolvedCount: number;
  yearCount: number;
  /** Every repair expense ever recorded (resolved repairs with a cost). */
  totalRepairSpendMinor: number;
}

/**
 * A worker's app access: "none" (no login), "invited" (invitation sent, not accepted yet) or
 * "active" (signs in to the worker portal and gets an email for each repair assigned to them).
 */
export type WorkerAccess = "none" | "invited" | "active";

export interface Worker {
  id: string;
  name: string;
  role: string;
  phone: string | null;
  email: string | null;
  access: WorkerAccess;
  /** Copyable link of a pending invitation. */
  inviteUrl: string | null;
}

export interface TicketWorker {
  id: string;
  name: string;
  role: string;
  phone: string | null;
  access: WorkerAccess;
}

export interface WorkerInput {
  name: string;
  role: string;
  phone?: string | null;
  email?: string | null;
  /** Also email them an invitation to the app (needs `email`). */
  sendInvite?: boolean;
  language?: "en" | "fr" | "ar";
}

export interface WorkerInviteInput {
  email?: string;
  language: "en" | "fr" | "ar";
}

// --- Worker portal (velvet-keys-be/app/schemas/maintenance.py, Worker* shapes) ------------

export type WorkerTicketView = "open" | "resolved" | "all";

export interface WorkerTicket {
  id: string;
  title: string;
  description: string;
  urgency: TicketUrgency;
  status: TicketStatus;
  unitName: string;
  propertyName: string;
  propertyAddress: string;
  propertyCity: string;
  reportedAt: string;
  resolvedAt: string | null;
  photoCount: number;
  /** Names of the other workers on the same repair. */
  coWorkers: string[];
}

export interface WorkerTicketDetail extends WorkerTicket {
  photos: TicketPhoto[];
  activity: TicketEvent[];
}

export interface WorkerHome {
  workerName: string;
  workerRole: string;
  accountName: string;
  managerName: string;
  managerPhone: string | null;
  openCount: number;
  inProgressCount: number;
  resolvedLast30Days: number;
}

export type ExpenseCategory = "worker_pay" | "utility" | "repair" | "other";
export type UtilityType = "electricity" | "water" | "internet" | "gas";
export type ExpenseStatus = "paid" | "due" | "overdue";

export interface Expense {
  id: string;
  propertyId: string;
  propertyName: string;
  unitId: string | null;
  category: ExpenseCategory;
  utilityType: UtilityType | null;
  description: string;
  amountMinor: number;
  currency: string;
  /** ISO date */
  date: string;
  dueDate: string | null;
  status: ExpenseStatus;
  workerId: string | null;
  workerName: string | null;
  ticketId: string | null;
  receiptFileId: string | null;
}

export interface ExpenseListFilter {
  page?: number;
  pageSize?: 10 | 25 | 50;
  category?: ExpenseCategory;
  propertyId?: string;
  status?: ExpenseStatus;
  from?: string;
  to?: string;
  q?: string;
}

export interface CreateExpenseInput {
  propertyId: string;
  unitId?: string | null;
  category: ExpenseCategory;
  utilityType?: UtilityType | null;
  description: string;
  amountMinor: number;
  currency?: string;
  date: string;
  dueDate?: string | null;
  status?: ExpenseStatus;
  workerId?: string | null;
  receiptFileId?: string | null;
}

export interface UpdateExpenseInput {
  description?: string;
  amountMinor?: number;
  date?: string;
  dueDate?: string | null;
  status?: ExpenseStatus;
  workerId?: string | null;
  receiptFileId?: string | null;
}

export interface ExpenseMonthPoint {
  /** "YYYY-MM" */
  month: string;
  totalMinor: number;
}

export interface ExpenseSummary {
  monthTotalMinor: number;
  lastMonthTotalMinor: number;
  changePercent: number | null;
  sixMonthSeries: ExpenseMonthPoint[];
}

export interface UtilityRow {
  unitId: string;
  unitName: string;
  utilityType: UtilityType;
  lastBillAmountMinor: number;
  lastBillDate: string;
  dueDate: string | null;
  status: ExpenseStatus;
}

export interface OwnerExpenseKpis {
  workerPayMinor: number;
  utilityMinor: number;
  repairMinor: number;
  otherMinor: number;
  totalMinor: number;
}

export type FilePurpose =
  | "property_image"
  | "unit_image"
  | "ticket_photo"
  | "receipt"
  | "contract"
  | "invoice_pdf"
  | "report_pdf"
  | "avatar";

export interface UploadUrl {
  fileId: string;
  uploadUrl: string;
  expiresAt: string;
}

export interface FileUrl {
  url: string;
  expiresAt: string;
}
