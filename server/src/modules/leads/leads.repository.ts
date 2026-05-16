import type { FilterQuery, SortOrder, Types } from 'mongoose';
import { LeadModel, type LeadDoc } from './leads.model';
import type { LeadFilters } from './leads.types';
import type { CreateLeadInput, UpdateLeadInput } from './leads.validation';

function buildFilter(filters: LeadFilters, scopeOwnerId?: string): FilterQuery<LeadDoc> {
  const query: FilterQuery<LeadDoc> = {};
  if (filters.status) query.status = filters.status;
  if (filters.source) query.source = filters.source;
  if (filters.search) {
    const escaped = filters.search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(escaped, 'i');
    query.$or = [{ name: regex }, { email: regex }];
  }
  if (scopeOwnerId) query.ownerId = scopeOwnerId as unknown as Types.ObjectId;
  return query;
}

function buildSort(sort: LeadFilters['sort']): Record<string, SortOrder> {
  return { createdAt: sort === 'oldest' ? 1 : -1 };
}

export const leadsRepository = {
  create(input: CreateLeadInput & { ownerId: string }): Promise<LeadDoc> {
    return LeadModel.create(input);
  },

  findById(id: string, scopeOwnerId?: string): Promise<LeadDoc | null> {
    const query: FilterQuery<LeadDoc> = { _id: id };
    if (scopeOwnerId) query.ownerId = scopeOwnerId as unknown as Types.ObjectId;
    return LeadModel.findOne(query).exec();
  },

  update(id: string, input: UpdateLeadInput, scopeOwnerId?: string): Promise<LeadDoc | null> {
    const query: FilterQuery<LeadDoc> = { _id: id };
    if (scopeOwnerId) query.ownerId = scopeOwnerId as unknown as Types.ObjectId;
    return LeadModel.findOneAndUpdate(query, input, { new: true, runValidators: true }).exec();
  },

  delete(id: string, scopeOwnerId?: string): Promise<LeadDoc | null> {
    const query: FilterQuery<LeadDoc> = { _id: id };
    if (scopeOwnerId) query.ownerId = scopeOwnerId as unknown as Types.ObjectId;
    return LeadModel.findOneAndDelete(query).exec();
  },

  async list(
    filters: LeadFilters,
    pagination: { skip: number; limit: number },
    scopeOwnerId?: string,
  ): Promise<{ items: LeadDoc[]; total: number }> {
    const filter = buildFilter(filters, scopeOwnerId);
    const sort = buildSort(filters.sort);
    const [items, total] = await Promise.all([
      LeadModel.find(filter).sort(sort).skip(pagination.skip).limit(pagination.limit).exec(),
      LeadModel.countDocuments(filter).exec(),
    ]);
    return { items, total };
  },

  findAll(filters: LeadFilters, scopeOwnerId?: string): Promise<LeadDoc[]> {
    return LeadModel.find(buildFilter(filters, scopeOwnerId)).sort(buildSort(filters.sort)).exec();
  },
};
