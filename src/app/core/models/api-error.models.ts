/** The JSON body the backend sends with 4xx responses. */
export interface ApiErrorBody {
  timestamp: string;
  status: number;
  error: string;
  message?: string;
  path: string;
  fieldErrors?: Record<string, string>;
}
