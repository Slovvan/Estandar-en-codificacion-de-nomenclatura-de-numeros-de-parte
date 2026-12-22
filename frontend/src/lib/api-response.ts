export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

export function isJsonValue(value: unknown): boolean {
  if (
    value === null ||
    typeof value === 'string' ||
    typeof value === 'boolean' ||
    (typeof value === 'number' && Number.isFinite(value))
  ) {
    return true;
  }
  if (Array.isArray(value)) {
    return value.every(isJsonValue);
  }
  if (isRecord(value)) {
    return Object.values(value).every(isJsonValue);
  }
  return false;
}

function getErrorMessage(body: unknown, fallback: string) {
  if (!isRecord(body)) {
    return fallback;
  }

  if (typeof body.message === 'string') {
    return body.message;
  }
  if (
    Array.isArray(body.message) &&
    body.message.every((message) => typeof message === 'string')
  ) {
    return body.message.join(', ');
  }

  return fallback;
}

export async function readJsonResponse<T>(
  response: Response,
  isExpected: (value: unknown) => value is T,
  errorFallback: string,
  invalidResponseMessage: string,
): Promise<T> {
  let body: unknown;
  try {
    body = await response.json();
  } catch {
    throw new Error(invalidResponseMessage);
  }

  if (!response.ok) {
    throw new Error(getErrorMessage(body, errorFallback));
  }
  if (!isExpected(body)) {
    throw new Error(invalidResponseMessage);
  }

  return body;
}
