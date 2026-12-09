export type ClientStatus = "lead" | "active" | "inactive";

export interface Client {
  id: string;
  name: string;
  email: string;
  phone: string;
  company?: string;
  status: ClientStatus;
  createdAt: string;
}
