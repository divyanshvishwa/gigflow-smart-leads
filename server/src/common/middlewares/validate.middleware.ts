import type { Request, Response, NextFunction } from 'express';
import type { AnyZodObject, ZodSchema } from 'zod';

type Source = 'body' | 'query' | 'params';

export function validate(schema: ZodSchema | AnyZodObject, source: Source = 'body') {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const result = schema.safeParse(req[source]);
    if (!result.success) return next(result.error);
    // Reassign parsed (coerced) values
    (req as unknown as Record<Source, unknown>)[source] = result.data;
    next();
  };
}

export function asyncHandler<R extends Request = Request>(
  fn: (req: R, res: Response, next: NextFunction) => Promise<unknown>,
) {
  return (req: Request, res: Response, next: NextFunction): void => {
    fn(req as R, res, next).catch(next);
  };
}
