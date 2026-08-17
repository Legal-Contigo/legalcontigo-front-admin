import type { PaginationParams } from "./common.types";

export interface ApiCasesStats {
  total_cases: number;
  total_no_assigned: number;
  finished_cases: number;
  pending_cases: number;
}

export interface ApiCaseActivity {
  date: string | null;
  finished: number;
  new: number;
}

export interface ApiCaseTimelineItem {
  id: number | string;
  case: string | null;
  status: string | null;
  observations: string | null;
  created_by: string | null;
  created_at: string | null;
}

export interface ApiCaseLawyerHistory {
  id: number;
  case: { id: number; code: string | null };
  lawyer: { id: number; code_inpre: string | null; name: string | null };
  since: string | null;
  until: string | null;
  observations: string | null;
  created_by: string | null;
  created_at: string | null;
}

export interface ApiCaseListClient {
  id: number;
  name: string | null;
  second_name: string | null;
  last_name: string | null;
  second_last_name: string | null;
  email: string | null;
  phone: string | null;
  identification: string | null;
}

export interface ApiCaseListLawyer {
  id: number;
  name: string | null;
  last_name: string | null;
  identification: string | null;
}

export interface ApiCaseListSubCase {
  id: number;
  code: string | null;
  status: string | null;
  priority: string | null;
}

export interface ApiCaseListItem {
  id: number;
  code: string | null;
  client: ApiCaseListClient | null;
  subject: string | null;
  sub_cases: ApiCaseListSubCase[] | null;
  status: string | null;
  lawyer: ApiCaseListLawyer | null;
  description: string | null;
  priority: string | null;
  time_call: number | null;
  isMain: boolean;
}

export interface ApiCaseDetailParent {
  id: number;
  code: string | null;
  status: string | null;
  priority: string | null;
}

export interface ApiCaseDetail extends ApiCaseListItem {
  parent_id: number | null;
  parent: ApiCaseDetailParent | null;
}

export interface ApiPortalCaseListItem {
  id: number | string;
  code: string | null;
  subject: string | null;
  status: string | null;
  priority: string | null;
  lawyer_name: string | null;
  description: string | null;
  date: string | null;
  has_sub_cases: string | number | boolean | null;
}

export interface ApiSubCaseListParent {
  id: number;
  code: string | null;
}

export interface ApiSubCaseTimelineItem {
  id: number | string;
  status: string | null;
  observations: string | null;
  created_at: string | null;
}

export interface ApiSubCaseListItem {
  id: number;
  code: string | null;
  client: ApiCaseListClient | null;
  subject: string | null;
  parent: ApiSubCaseListParent | null;
  status: string | null;
  lawyer: ApiCaseListLawyer | null;
  description: string | null;
  priority: string | null;
  time_call: number | null;
}

export interface ApiSubCaseDetail extends ApiSubCaseListItem {
  timeline: ApiSubCaseTimelineItem[];
}

export interface UpdateCaseRequestApi {
  client_id?: number;
  subject_id?: number | string;
  priority?: "low" | "medium" | "high";
  description?: string;
}

export interface CreateCaseRequestApi {
  client_id: number | string;
  subject_id: number | string;
  description: string;
}

export interface ChangeCaseStatusRequestApi {
  status: number;
  observation: string | null;
}

export interface AssignCaseLawyerRequestApi {
  lawyer_id: number | string;
  since: string;
  observations?: string;
}

export interface CaseActivityParams {
  since?: string;
  until?: string;
}

export interface CasesListParams extends PaginationParams {
  search?: string;
  status?: number;
  client_id?: number;
}

export type PortalCasesParams = PaginationParams;

export interface SubCasesListParams extends PaginationParams {
  search?: string;
  status?: number;
  client_id?: number;
  parent_id?: number;
}
