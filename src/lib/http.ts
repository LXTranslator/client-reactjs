import { readStored, writeStored } from './sessionStore.ts';

/**
 * HTTP transport for the LXTranslator API.
 *
 * Responsibilities kept deliberately narrow: build the request, attach the
 * session token, unwrap the response envelope, and turn a failure into a typed
 * error the interface can render. Which endpoints exist is `apiClient.ts`.
 */

/** Base path. The dev server proxies this to the backend, so it stays relative. */
const API_BASE: string = import.meta.env?.VITE_API_BASE_URL ?? '/api/v1';

/** One field level validation failure, as the API reports it. */
export interface FieldErrorDetail {
  field: string;
  message: string;
}

/** Detail an {@link ApiError} carries beyond its message. */
export interface ApiErrorOptions {
  /** HTTP status code. */
  status: number;
  /** Stable machine readable code. */
  code?: string | null;
  /** Field errors. */
  details?: FieldErrorDetail[] | null;
}

/**
 * Error carrying the API's structured failure detail.
 */
export class ApiError extends Error {
  readonly status: number;
  readonly code: string | null;
  readonly details: FieldErrorDetail[] | null;

  /**
   * @param message Client safe message from the API.
   * @param options Additional detail.
   */
  constructor(message: string, { status, code, details }: ApiErrorOptions) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code ?? null;
    this.details = details ?? null;
  }

  /**
   * Maps field level validation failures onto form field names.
   *
   * @returns Field name to message.
   */
  get fieldErrors(): Record<string, string> {
    if (!Array.isArray(this.details)) return {};
    return Object.fromEntries(this.details.map((entry) => [entry.field, entry.message]));
  }

  /** @returns True when the session is missing or expired. */
  get isUnauthorized(): boolean {
    return this.status === 401;
  }
}

/** In memory session token. */
let authToken: string | null = null;

/**
 * Storage key. Session storage is used rather than local storage so the token
 * does not outlive the browser tab.
 */
const TOKEN_STORAGE_KEY = 'lxtranslator_token';

/**
 * Sets the token used for subsequent requests.
 *
 * @param token Session token, or null to clear it.
 */
export function setAuthToken(token: string | null): void {
  authToken = token;
  // A browser with storage disabled still works for the life of the tab,
  // because the token is also held in memory.
  writeStored(TOKEN_STORAGE_KEY, token);
}

/**
 * Returns the current token, restoring it from storage on first use.
 *
 * @returns The token, or null.
 */
export function getAuthToken(): string | null {
  if (authToken === null) authToken = readStored(TOKEN_STORAGE_KEY);
  return authToken;
}

/** Options for {@link apiRequest}. */
export interface RequestOptions {
  /** HTTP method. */
  method?: 'GET' | 'POST' | 'PATCH' | 'DELETE';
  /** JSON body. */
  body?: unknown;
  /** Multipart body, used for uploads. */
  formData?: FormData;
  /** Attach the session token. Defaults to true. */
  auth?: boolean;
  /** Cancellation signal. */
  signal?: AbortSignal;
  /**
   * Return the raw body instead of unwrapping an envelope. Required for any
   * endpoint that serves a file, since those send the document itself and have
   * no `data` field to unwrap.
   */
  responseType?: 'blob';
}

/** The error envelope every failed JSON response carries. */
interface ErrorEnvelope {
  error?: { message?: string; code?: string; details?: FieldErrorDetail[] };
  data?: unknown;
}

/**
 * Performs a request and unwraps the response.
 *
 * The result type is the caller's statement of what the endpoint returns. It
 * is not checked at run time, which is why every caller goes through a typed
 * helper on `api` in `apiClient.ts` rather than naming a type at each call site.
 *
 * @param path Path below the API base.
 * @param options Request options.
 * @returns The `data` payload, or the body for a blob request.
 * @throws {ApiError} When the request fails.
 */
export async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { method = 'GET', body, formData, auth = true, signal, responseType } = options;

  const headers: Record<string, string> = {};
  if (auth) {
    const token = getAuthToken();
    if (token !== null) headers.Authorization = `Bearer ${token}`;
  }

  // The browser must set the multipart boundary itself, so Content-Type is
  // only declared for JSON bodies.
  if (body !== undefined) headers['Content-Type'] = 'application/json';

  let response: Response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
      method,
      headers,
      body: formData ?? (body === undefined ? undefined : JSON.stringify(body)),
      signal,
    });
  } catch (error) {
    if ((error as Error | null)?.name === 'AbortError') throw error;
    throw new ApiError('Could not reach the server. Check your connection and try again.', {
      status: 0,
      code: 'NETWORK_ERROR',
    });
  }

  if (response.status === 204) return null as T;

  /*
   * A binary response carries no JSON to unwrap. The error path still parses
   * one, because a failure returns the usual error envelope whatever the caller
   * asked for.
   */
  if (responseType === 'blob' && response.ok) {
    return (await response.blob()) as T;
  }

  let payload: ErrorEnvelope | null = null;
  const contentType = response.headers.get('content-type') ?? '';
  if (contentType.includes('application/json')) {
    payload = await response.json().catch((): null => null);
  }

  if (!response.ok) {
    const error = payload?.error ?? {};
    throw new ApiError(error.message ?? `The request failed with status ${response.status}.`, {
      status: response.status,
      code: error.code,
      details: error.details,
    });
  }

  /*
   * Every JSON endpoint answers with a `{ data }` envelope, so this is the
   * payload. An endpoint that serves a file does not, which is why those are
   * requested with `responseType: 'blob'` above and never reach this line.
   */
  return (payload?.data ?? null) as T;
}

/**
 * Builds an endpoint path, encoding every interpolated value as one segment.
 *
 * Used as a template tag, so `endpoint\`/files/${fileId}\`` cannot forget to
 * encode an identifier and a value holding a slash can never reach a different
 * route.
 *
 * @param strings Literal parts of the template.
 * @param values Interpolated segments.
 * @returns The path.
 */
export function endpoint(strings: TemplateStringsArray, ...values: Array<string | number>): string {
  return strings.reduce(
    (path, part, index) => path + encodeURIComponent(values[index - 1] as string | number) + part,
  );
}

/** A value a query parameter may carry. An absent one is left out. */
type QueryValue = string | number | null | undefined;

/**
 * Appends a query string built from the parameters that carry a value.
 *
 * An absent, null or empty parameter is left out rather than sent empty, so an
 * optional filter costs nothing in the URL when it is not used.
 *
 * @param path Endpoint path.
 * @param params Query parameters.
 * @returns The path with its query string, if any.
 */
export function withQuery(path: string, params: Record<string, QueryValue>): string {
  const entries = Object.entries(params)
    .filter(([, value]) => value != null && value !== '')
    .map(([key, value]): [string, string] => [key, String(value)]);
  const query = new URLSearchParams(entries).toString();
  return query ? `${path}?${query}` : path;
}
