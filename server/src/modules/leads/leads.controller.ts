import type { Response } from 'express';
import { created, noContent, ok } from '../../common/utils/apiResponse';
import { UnauthorizedError } from '../../common/utils/AppError';
import type { AuthedRequest } from '../../common/types/express';
import { leadsService } from './leads.service';
import type {
  CreateLeadInput,
  ExportLeadsQuery,
  ListLeadsQuery,
  UpdateLeadInput,
} from './leads.validation';

function requireUser(req: AuthedRequest) {
  if (!req.user) throw new UnauthorizedError();
  return req.user;
}

export const leadsController = {
  async list(req: AuthedRequest, res: Response): Promise<Response> {
    const user = requireUser(req);
    const result = await leadsService.list(user, req.query as unknown as ListLeadsQuery);
    return ok(res, result.items, 'Leads list', result.meta);
  },

  async getOne(req: AuthedRequest, res: Response): Promise<Response> {
    const user = requireUser(req);
    const lead = await leadsService.getById(user, req.params.id as string);
    return ok(res, lead, 'Lead details');
  },

  async create(req: AuthedRequest, res: Response): Promise<Response> {
    const user = requireUser(req);
    const lead = await leadsService.create(user, req.body as CreateLeadInput);
    return created(res, lead, 'Lead created');
  },

  async update(req: AuthedRequest, res: Response): Promise<Response> {
    const user = requireUser(req);
    const lead = await leadsService.update(
      user,
      req.params.id as string,
      req.body as UpdateLeadInput,
    );
    return ok(res, lead, 'Lead updated');
  },

  async remove(req: AuthedRequest, res: Response): Promise<Response> {
    const user = requireUser(req);
    await leadsService.remove(user, req.params.id as string);
    return noContent(res, 'Lead deleted');
  },

  async exportCSV(req: AuthedRequest, res: Response): Promise<void> {
    const user = requireUser(req);
    const csv = await leadsService.exportCSV(user, req.query as unknown as ExportLeadsQuery);
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="leads-${Date.now()}.csv"`);
    res.status(200).send(csv);
  },
};
