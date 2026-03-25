import { ContentType } from './enums';

export interface ContentItem {
  contentId: string;
  title: string;
  description: string;
  contentType: ContentType;
  url: string;
  tagType: string;
  tagAudience: string;
  tagUseCase: string;
  tagIndustry: string;
  tagProduct: string;
  tagSalesStage: string;
  featured: boolean;
  dateCreated: string;
}

export interface CreateContentRequest {
  title: string;
  description: string;
  contentType: ContentType;
  url: string;
  tagType: string;
  tagAudience: string;
  tagUseCase: string;
  tagIndustry: string;
  tagProduct: string;
  tagSalesStage: string;
  featured: boolean;
}

export interface UpdateContentRequest {
  title: string;
  description: string;
  contentType: ContentType;
  url: string;
  tagType: string;
  tagAudience: string;
  tagUseCase: string;
  tagIndustry: string;
  tagProduct: string;
  tagSalesStage: string;
  featured: boolean;
}

export interface ContentFilters {
  type?: string;
  audience?: string;
  useCase?: string;
  industry?: string;
  product?: string;
  salesStage?: string;
}

export interface ContentListResponse {
  items: ContentItem[];
}
