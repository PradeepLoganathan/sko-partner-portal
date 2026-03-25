export enum PartnerType {
  CONSULTING = 'CONSULTING',
  ISV = 'ISV',
  RESELLER = 'RESELLER'
}

export enum ComplianceStatus {
  COMPLIANT = 'COMPLIANT',
  EXPIRED = 'EXPIRED',
  PENDING = 'PENDING'
}

export enum AllboundStatus {
  ACTIVE = 'ACTIVE',
  INACTIVE = 'INACTIVE',
  PENDING = 'PENDING'
}

export enum UserRole {
  ENGINEER = 'ENGINEER',
  SELLER = 'SELLER'
}

export enum DealStage {
  SUBMITTED = 'SUBMITTED',
  PARTNER_MANAGER_REVIEW = 'PARTNER_MANAGER_REVIEW',
  PARTNER_MANAGER_APPROVED = 'PARTNER_MANAGER_APPROVED',
  CRO_REVIEW = 'CRO_REVIEW',
  APPROVED = 'APPROVED',
  WON = 'WON',
  LOST = 'LOST'
}

export enum ContentType {
  PDF = 'PDF',
  SLIDE_DECK = 'SLIDE_DECK',
  EXTERNAL_LINK = 'EXTERNAL_LINK'
}

export enum AuthRole {
  PARTNER_USER = 'partner_user',
  MANAGER = 'manager',
  CRO = 'cro'
}

export const DEAL_STAGE_ORDER: DealStage[] = [
  DealStage.SUBMITTED,
  DealStage.PARTNER_MANAGER_REVIEW,
  DealStage.PARTNER_MANAGER_APPROVED,
  DealStage.CRO_REVIEW,
  DealStage.APPROVED,
  DealStage.WON,
  DealStage.LOST
];

export const DEAL_STAGE_LABELS: Record<DealStage, string> = {
  [DealStage.SUBMITTED]: 'Submitted',
  [DealStage.PARTNER_MANAGER_REVIEW]: 'Partner Manager Review',
  [DealStage.PARTNER_MANAGER_APPROVED]: 'Partner Manager Approved',
  [DealStage.CRO_REVIEW]: 'CRO Review',
  [DealStage.APPROVED]: 'Approved',
  [DealStage.WON]: 'Won',
  [DealStage.LOST]: 'Lost'
};
