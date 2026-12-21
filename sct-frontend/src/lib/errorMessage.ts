export function errorMessage(err: unknown, fallback: string): string {
  if (!(err instanceof Error) || err instanceof TypeError) return fallback;
  if (!err.message || err.message.startsWith("HTTP ")) return fallback;
  return err.message;
}