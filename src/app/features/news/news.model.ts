export type NewsRegion = 'ca,us' | 'ca' | 'us';
export type ViewMode = 'grid' | 'list';

export interface NewsHighlight {
  text: string;
  location: string | null;
}

export interface NewsEntity {
  symbol: string;
  name: string;
  exchange: string;
  exchangeLong: string;
  country: string;
  type: string;
  industry: string;
  highlights: NewsHighlight[];
}

export interface NewsArticle {
  uuid: string;
  title: string;
  description: string;
  snippet: string;
  url: string | null;
  imageUrl: string | null;
  publishedAt: string;
  source: string;
  countries: string[];
  categories: string[];
  entities: NewsEntity[];
}

export interface NewsMeta {
  found: number;
  returned: number;
  limit: number;
  page: number;
}

export interface NewsFeedResponse {
  articles: NewsArticle[];
  meta: NewsMeta;
  countries: string;
  search: string;
  symbols: string;
  cached: boolean;
  sampleData: boolean;
  fetchedAt: string;
  cacheExpiresAt: string;
  hasMore: boolean;
}

export interface NewsStatusResponse {
  apiKeyConfigured: boolean;
  mockEnabled: boolean;
  cacheTtlMinutes: number;
  defaultLimit: number;
  cacheEntries: number;
}