import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Button } from '@/components/ui/Button';
import { LEAD_SOURCES, LEAD_STATUSES, type Lead } from '@/types/lead';

const schema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters').max(120),
  email: z.string().email('Invalid email'),
  status: z.enum(LEAD_STATUSES),
  source: z.enum(LEAD_SOURCES),
});

export type LeadFormValues = z.infer<typeof schema>;

interface LeadFormProps {
  defaultValues?: Partial<LeadFormValues>;
  onSubmit: (values: LeadFormValues) => Promise<void> | void;
  onCancel: () => void;
  submitLabel?: string;
}

export function LeadForm({ defaultValues, onSubmit, onCancel, submitLabel = 'Save' }: LeadFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LeadFormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: defaultValues?.name ?? '',
      email: defaultValues?.email ?? '',
      status: defaultValues?.status ?? 'New',
      source: defaultValues?.source ?? 'Website',
    },
  });

  return (
    <form className="flex flex-col gap-4" onSubmit={handleSubmit(onSubmit)}>
      <Input label="Name" {...register('name')} error={errors.name?.message} />
      <Input label="Email" type="email" {...register('email')} error={errors.email?.message} />
      <div className="grid gap-4 sm:grid-cols-2">
        <Select
          label="Status"
          {...register('status')}
          error={errors.status?.message}
          options={LEAD_STATUSES.map((s) => ({ value: s, label: s }))}
        />
        <Select
          label="Source"
          {...register('source')}
          error={errors.source?.message}
          options={LEAD_SOURCES.map((s) => ({ value: s, label: s }))}
        />
      </div>
      <div className="mt-2 flex justify-end gap-2">
        <Button type="button" variant="outline" onClick={onCancel} disabled={isSubmitting}>
          Cancel
        </Button>
        <Button type="submit" isLoading={isSubmitting}>
          {submitLabel}
        </Button>
      </div>
    </form>
  );
}

export function leadToFormValues(lead: Lead): LeadFormValues {
  return {
    name: lead.name,
    email: lead.email,
    status: lead.status,
    source: lead.source,
  };
}
