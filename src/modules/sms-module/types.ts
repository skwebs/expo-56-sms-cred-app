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
  address: string; // Bank/Sender address (e.g. AD-HDFCBK)
  body: string; // Raw SMS text content
  date: number; // Direct timestamp from Android carrier in Epoch ms
  read: boolean; // Read/Unread flag from device database
}

export interface FetchSmsResponse {
  messages: SmsMessage[];
  hasMore: boolean;
  nextOffset: number;
}
