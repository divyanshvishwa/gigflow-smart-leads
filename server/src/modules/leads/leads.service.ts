import { NotFoundError } from '../../common/utils/AppError';
import { buildMeta, buildPagination, type PaginatedResult } from '../../common/utils/pagination';
import { toCSV } from '../../common/utils/csvExport';
import type { AuthUser } from '../../common/types/express';
import { leadsRepository } from './leads.repository';
import type { LeadDoc } from './leads.model';
import type { LeadDTO } from './leads.types';
import type {
  CreateLeadInput,
  ExportLeadsQuery,
  ListLeadsQuery,
  UpdateLeadInput,
} from './leads.validation';

function toDTO(doc: LeadDoc): LeadDTO {
  return {
    id: doc._id.toString(),
    name: doc.name,
    email: doc.email,
    status: doc.status,
    source: doc.source,
    ownerId: doc.ownerId.toString(),
    createdAt: doc.createdAt,
    updatedAt: doc.updatedAt,
  };
}

/**
 * Scope rule: admins see/manage all leads; sales users are scoped to their own.
 */
function scopeFor(user: AuthUser): string | undefined {
  return user.role === 'admin' ? undefined : user.id;
}

export const leadsService = {
  async create(user: AuthUser, input: CreateLeadInput): Promise<LeadDTO> {
    const lead = await leadsRepository.create({ ...input, ownerId: user.id });
    return toDTO(lead);
  },

  async getById(user: AuthUser, id: string): Promise<LeadDTO> {
    const lead = await leadsRepository.findById(id, scopeFor(user));
    if (!lead) throw new NotFoundError('Lead not found');
    return toDTO(lead);
  },

  async update(user: AuthUser, id: string, input: UpdateLeadInput): Promise<LeadDTO> {
    const lead = await leadsRepository.update(id, input, scopeFor(user));
    if (!lead) throw new NotFoundError('Lead not found');
    return toDTO(lead);
  },

  async remove(user: AuthUser, id: string): Promise<void> {
    const lead = await leadsRepository.delete(id, scopeFor(user));
    if (!lead) throw new NotFoundError('Lead not found');
  },

  async list(user: AuthUser, query: ListLeadsQuery): Promise<PaginatedResult<LeadDTO>> {
    const pagination = buildPagination(query.page, query.limit);
    const { items, total } = await leadsRepository.list(
      query,
      { skip: pagination.skip, limit: pagination.limit },
      scopeFor(user),
    );
    return {
      items: items.map(toDTO),
      meta: buildMeta(total, pagination.page, pagination.limit),
    };
  },

  async exportCSV(user: AuthUser, query: ExportLeadsQuery): Promise<string> {
    const items = await leadsRepository.findAll(query, scopeFor(user));
    const rows = items.map((l) => ({
      id: l._id.toString(),
      name: l.name,
      email: l.email,
      status: l.status,
      source: l.source,
      createdAt: l.createdAt,
      updatedAt: l.updatedAt,
    }));
    return toCSV(rows, ['id', 'name', 'email', 'status', 'source', 'createdAt', 'updatedAt']);
  },
};
