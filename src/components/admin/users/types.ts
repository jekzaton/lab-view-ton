export interface UserRow {
  id: number;
  code: string;
  username: string | null;
  pname: string;
  fname: string;
  lname: string;
  licenseno: string;
  active: "Y" | "N";
  cid: string | null;
  role: "admin" | "user";
  lastLoginAt?: string | null;
  updatedAt: string;
}

export interface UserFormValues {
  code: string;
  username: string;
  password: string;
  pname: string;
  fname: string;
  lname: string;
  licenseno: string;
  cid: string;
  role: "admin" | "user";
  active: "Y" | "N";
}

export const EMPTY_USER_FORM: UserFormValues = {
  code: "",
  username: "",
  password: "",
  pname: "",
  fname: "",
  lname: "",
  licenseno: "",
  cid: "",
  role: "user",
  active: "Y",
};
