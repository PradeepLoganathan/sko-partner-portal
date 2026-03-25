import { ComplianceStatus } from './enums';
import { Deal } from './deal.model';

export interface PartnerDashboard {
  partner: {
    companyName: string;
    complianceStatus: ComplianceStatus;
    active: boolean;
    region: string;
  };
  dealSummary: {
    submitted: number;
    partnerManagerReview: number;
    partnerManagerApproved: number;
    croReview: number;
    approved: number;
    won: number;
    lost: number;
    totalActive: number;
    totalValue: number;
  };
}

export interface AdminDashboard {
  partnerCounts: {
    consulting: number;
    isv: number;
    reseller: number;
  };
  dealMetrics: {
    totalActive: number;
    averageDealSize: number;
    totalValue: number;
  };
  recentDeals: Deal[];
}
