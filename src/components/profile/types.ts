export interface ProfileUser {
  id: number;
  code: string | null;
  username: string | null;
  pname: string;
  fname: string;
  lname: string;
  licenseno: string;
  cid: string | null;
  role: "admin" | "user";
  active: "Y" | "N";
  lastLoginAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export type ProfileInfoForm = {
  pname: string;
  fname: string;
  lname: string;
  licenseno: string;
};

export type PasswordFormValues = {
  newPassword: string;
  confirmPassword: string;
};
