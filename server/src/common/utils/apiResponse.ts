import type { Response } from 'express';

export interface ApiResponse<T = unknown> {
  success: boolean;
  message: string;
  data?: T;
  meta?: Record<string, unknown>;
}

export function ok<T>(
  res: Response,
  data: T,
  message = 'OK',
  meta?: Record<string, unknown> | object,
): Response {
  const body: ApiResponse<T> = { success: true, message, data };
  if (meta) body.meta = meta as Record<string, unknown>;
  return res.status(200).json(body);
}

export function created<T>(res: Response, data: T, message = 'Created'): Response {
  return res.status(201).json({ success: true, message, data } satisfies ApiResponse<T>);
}

export function noContent(res: Response, message = 'Deleted'): Response {
  return res.status(200).json({ success: true, message } satisfies ApiResponse);
}
