import { z } from 'zod';
import { LEAD_SOURCES, LEAD_STATUSES, SORT_OPTIONS } from './leads.types';

const nameSchema = z.string().min(2).max(120).trim();
const emailSchema = z.string().email().toLowerCase().trim();

export const createLeadSchema = z.object({
  name: nameSchema,
  email: emailSchema,
  status: z.enum(LEAD_STATUSES).optional(),
  source: z.enum(LEAD_SOURCES),
});

export const updateLeadSchema = z
  .object({
    name: nameSchema.optional(),
    email: emailSchema.optional(),
    status: z.enum(LEAD_STATUSES).optional(),
    source: z.enum(LEAD_SOURCES).optional(),
  })
  .refine((v) => Object.keys(v).length > 0, { message: 'At least one field is required' });

export const listLeadsQuerySchema = z.object({
  status: z.enum(LEAD_STATUSES).optional(),
  source: z.enum(LEAD_SOURCES).optional(),
  search: z.string().trim().min(1).max(120).optional(),
  sort: z.enum(SORT_OPTIONS).default('latest'),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
});

export const exportLeadsQuerySchema = listLeadsQuerySchema.omit({ page: true, limit: true });

export const leadIdParamSchema = z.object({
  id: z.string().regex(/^[a-f\d]{24}$/i, 'Invalid lead id'),
});

export type CreateLeadInput = z.infer<typeof createLeadSchema>;
export type UpdateLeadInput = z.infer<typeof updateLeadSchema>;
export type ListLeadsQuery = z.infer<typeof listLeadsQuerySchema>;
export type ExportLeadsQuery = z.infer<typeof exportLeadsQuerySchema>;
