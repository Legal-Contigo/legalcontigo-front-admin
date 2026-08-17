export interface ApiLawyer {
  id: number;
  lawyer_id?: number | null;
  lawyers_id?: number | null;
  name: string;
  second_name: string | null;
  last_name: string;
  second_last_name: string | null;
  type: string;
  identification: string;
  year_of_birth: string;
  gender: string;
  email: string;
  address: string | null;
  is_active: string;
  last_login: string | null;
  created_at: string | null;
  code_inpre: string;
}

export interface ApiLawyerAvailability {
  id: number;
  day: string;
  since: string;
  until: string;
}

export interface ApiLawyerSubject {
  id: number;
  name: string;
}

export interface ApiLawyerDetail extends ApiLawyer {
  user_id: number;
  availabilities: ApiLawyerAvailability[];
  subjects: ApiLawyerSubject[];
}

export interface ApiLawyerCaseHistory {
  id: number;
  case: {
    id: number;
    code: string | null;
  };
  lawyer: {
    id: number;
    code_inpre: string | null;
    name: string | null;
  };
  since: string | null;
  until: string | null;
  observations: string | null;
  created_by: string | null;
  created_at: string | null;
}

export interface CreateLawyerRequest {
  name: string;
  second_name?: string | null;
  last_name: string;
  second_last_name?: string | null;
  type: "V" | "E" | "J" | "G" | "P";
  identification: string;
  code: string;
  phone: string;
  year_of_birth: string;
  code_inpre: string;
  gender: "M" | "F" | "O";
  email: string;
  password: string;
  address?: string | null;
  password_confirmation: string;
  availabilities: number[];
  subjects: number[];
}
