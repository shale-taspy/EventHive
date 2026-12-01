import type { Role } from "../../types";

export interface Isignup{
  name: string
  email: string
  password: string
  role?: Role
}

export interface Ilogin{
  email: string
  password: string
}