export interface FetchSmsFilters {
  sender?: string;
  textContains?: string;
  financialOnly?: boolean;
  sinceTimestamp?: number;
}

export interface FetchSmsOptions {
  limit: number;
  offset: number;
  filters?: FetchSmsFilters;
}

export interface SmsMessage {
  id: string;
  address: string;
  body: string;
  date: number;
  read: boolean;
}

export interface FetchSmsResponse {
  messages: SmsMessage[];
  hasMore: boolean;
  nextOffset: number;
}
