export interface ErrorDetail {
  /** Dot-separated path to the invalid value, e.g. `email` or `items.0.name`; `null` for the whole input. */
  field: string | null;
  code: string;
  message: string;
}

export interface ErrorBody {
  code: string;
  message: string;
  details?: ErrorDetail[];
}

export interface ErrorResponse {
  error: ErrorBody;
}
