import { ComplianceStatus, AllboundStatus, PartnerType, UserRole } from './enums';

export interface PartnerUser {
  name: string;
  email: string;
  role: UserRole;
}

export interface Partner {
  partnerId: string;
  companyName: string;
  accountOwner: string;
  companyAddress: string;
  website: string;
  partnerType: PartnerType;
  region: string;
  complianceStatus: ComplianceStatus;
  allboundStatus: AllboundStatus;
  active: boolean;
  users: PartnerUser[];
  dateCreated: string;
}

export interface PartnerListItem {
  partnerId: string;
  companyName: string;
  accountOwner: string;
  partnerType: PartnerType;
  region: string;
  complianceStatus: ComplianceStatus;
  allboundStatus: AllboundStatus;
  active: boolean;
  userCount: number;
  dateCreated: string;
}

export interface CreatePartnerRequest {
  companyName: string;
  accountOwner: string;
  companyAddress: string;
  website: string;
  partnerType: PartnerType;
  region: string;
}

export interface UpdatePartnerRequest {
  companyName: string;
  accountOwner: string;
  companyAddress: string;
  website: string;
  region: string;
}

export interface AddUserRequest {
  name: string;
  email: string;
  role: UserRole;
}

export interface PartnerFilters {
  region?: string;
  type?: PartnerType;
  compliance?: ComplianceStatus;
  active?: boolean;
}

export interface PartnerListResponse {
  partners: PartnerListItem[];
}
