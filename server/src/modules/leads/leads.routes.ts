import { Router } from 'express';
import { authMiddleware } from '../../common/middlewares/auth.middleware';
import { requireRole } from '../../common/middlewares/role.middleware';
import { asyncHandler, validate } from '../../common/middlewares/validate.middleware';
import { leadsController } from './leads.controller';
import {
  createLeadSchema,
  exportLeadsQuerySchema,
  leadIdParamSchema,
  listLeadsQuerySchema,
  updateLeadSchema,
} from './leads.validation';

const router = Router();

router.use(authMiddleware);

router.get('/', validate(listLeadsQuerySchema, 'query'), asyncHandler(leadsController.list));
router.get('/export', validate(exportLeadsQuerySchema, 'query'), asyncHandler(leadsController.exportCSV));
router.get(
  '/:id',
  validate(leadIdParamSchema, 'params'),
  asyncHandler(leadsController.getOne),
);
router.post('/', validate(createLeadSchema), asyncHandler(leadsController.create));
router.patch(
  '/:id',
  validate(leadIdParamSchema, 'params'),
  validate(updateLeadSchema),
  asyncHandler(leadsController.update),
);
router.delete(
  '/:id',
  requireRole('admin'),
  validate(leadIdParamSchema, 'params'),
  asyncHandler(leadsController.remove),
);

export default router;
