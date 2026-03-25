import { DealStage } from './enums';

export interface Deal {
  dealId: string;
  dealName: string;
  partnerId: string;
  customerName: string;
  projectName: string;
  estimatedValue: number;
  closeDate: string;
  registrationType: string;
  partnerContact: string;
  group: string;
  stage: DealStage;
  notes: string;
  submissionDate: string;
  lastUpdatedDate: string;
}

export interface RegisterDealRequest {
  dealName: string;
  partnerId: string;
  customerName: string;
  projectName: string;
  estimatedValue: number;
  closeDate: string;
  registrationType: string;
  partnerContact: string;
  group: string;
  notes: string;
}

export interface AdvanceDealRequest {
  toStage: DealStage;
}

export interface CloseDealRequest {
  outcome: 'WON' | 'LOST';
}

export interface DealMetrics {
  totalDeals: number;
  averageDealSize: number;
  totalValue: number;
}

export interface DealFilters {
  partnerId?: string;
  group?: string;
  stage?: DealStage;
  startDate?: string;
  endDate?: string;
}

export interface DealListResponse {
  deals: Deal[];
  metrics: DealMetrics;
}
