import axios from 'axios';

// Turns any failed API call into a sentence the user can act on.
export const getErrorMessage = (error: unknown, fallback: string): string => {
  if (!axios.isAxiosError(error)) return fallback;
  if (!error.response) return `${fallback}: cannot reach the server.`;

  const { status, data } = error.response;
  if (status === 403) return `${fallback}: your account does not have permission (403).`;
  const detail = typeof data?.message === 'string' ? data.message : `HTTP ${status}`;
  return `${fallback}: ${detail}`;
};
