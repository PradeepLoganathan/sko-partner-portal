export interface QuickLink {
  linkId: string;
  title: string;
  url: string;
  displayOrder: number;
  active: boolean;
}

export interface CreateQuickLinkRequest {
  title: string;
  url: string;
  displayOrder: number;
}

export interface UpdateQuickLinkRequest {
  title: string;
  url: string;
  displayOrder: number;
}

export interface QuickLinkListResponse {
  links: QuickLink[];
}
