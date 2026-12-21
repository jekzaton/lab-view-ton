export interface LabOrderSummary {
  lab_order_number: number;
  lis_order_no?: string | null;
  lab_receive_number?: string | null;
  vn?: string | null;
  hn: string;
  ptname?: string | null;
  patient_name?: string | null;
  doctor_name?: string | null;
  form_name?: string | null;
  department?: string | null;
  department_name?: string | null;
  ward_name?: string | null;
  spclty_name?: string | null;
  order_date?: string | null;
  order_time?: string | null;
  service13?: string | null;
  report_date?: string | null;
  service14?: string | null;
  receive_time?: string | null;
  report_time?: string | null;
  confirm_report?: string | null;
  lab_perform_status_name?: string | null;
  status_code?: number | string | null;
  status_label?: string | null;
  confirmed?: boolean;
}

export interface LabResultHeader {
  labOrderNumber: number;
  hn: string;
  fullName: string;
  formName: string;
  orderDate: string | null;
  orderTime: string | null;
  reportDate: string | null;
  reportTime: string | null;
  reportName: string | null;
}

export interface LabResultItem {
  seq: number;
  name: string;
  result: string;
  unit: string;
  normalValue: string;
}

export interface LabResultDetailResponse {
  header: LabResultHeader;
  items: LabResultItem[];
}
