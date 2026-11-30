'use client';

import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { zodResolver } from '@hookform/resolvers/zod';
import { Save, X } from 'lucide-react';
import { useEffect } from 'react';
import { useForm, UseFormReturn } from 'react-hook-form';
import { ZodSchema } from 'zod';

interface EntityFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  onSubmit: (data: any) => Promise<void>;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  schema: ZodSchema<any>;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  defaultValues?: Record<string, any>;
  title: string;
  description?: string;
  children?: React.ReactNode;
  submitLabel?: string;
  loading?: boolean;
}

export function EntityForm({
  open,
  onOpenChange,
  onSubmit,
  schema,
  defaultValues = {},
  title,
  description,
  children,
  submitLabel = 'Salvar',
  loading = false,
}: EntityFormProps) {
  const form = useForm({
    resolver: zodResolver(schema),
    defaultValues: defaultValues,
  });

  useEffect(() => {
    if (open) {
      form.reset(defaultValues);
    }
  }, [open, defaultValues, form]);

  const handleSubmit = async (data: Record<string, unknown>) => {
    try {
      await onSubmit(data);
      onOpenChange(false);
      form.reset(defaultValues);
    } catch {
      // Error handled by onSubmit
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          {description && <p className="text-sm text-muted-foreground">{description}</p>}
        </DialogHeader>
        <form onSubmit={form.handleSubmit(handleSubmit)}>
          {children || (
            <div className="grid gap-4 py-4">
              {Object.keys(form.getValues()).map(key => (
                <div key={key} className="space-y-2">
                  <Label htmlFor={key}>{key.charAt(0).toUpperCase() + key.slice(1)}</Label>
                  <Input id={key} {...form.register(key)} disabled={loading} />
                  {form.formState.errors[key] && (
                    <p className="text-sm text-red-500">
                      {String(form.formState.errors[key]?.message ?? '')}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
          <DialogFooter className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={loading}
            >
              <X className="h-4 w-4 mr-2" />
              Cancelar
            </Button>
            <Button type="submit" disabled={loading}>
              <Save className="h-4 w-4 mr-2" />
              {loading ? 'Salvando...' : submitLabel}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function EntityFormField({
  form,
  name,
  label,
  type = 'text',
  placeholder,
  options,
}: {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  form: UseFormReturn<any>;
  name: string;
  label: string;
  type?: 'text' | 'email' | 'password' | 'number' | 'date' | 'select';
  placeholder?: string;
  options?: { value: string; label: string }[];
}) {
  const value = form.watch(name);

  if (type === 'select') {
    return (
      <div className="space-y-2">
        <Label htmlFor={name}>{label}</Label>
        <Select
          value={String(value ?? '')}
          onValueChange={val => form.setValue(name, val, { shouldValidate: true })}
        >
          <SelectTrigger>
            <SelectValue placeholder={placeholder} />
          </SelectTrigger>
          <SelectContent>
            {options?.map(opt => (
              <SelectItem key={opt.value} value={opt.value}>
                {opt.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {form.formState.errors[name] && (
          <p className="text-sm text-red-500">
            {String(form.formState.errors[name]?.message ?? '')}
          </p>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <Label htmlFor={String(name)}>{label}</Label>
      <Input
        id={String(name)}
        type={type as 'text'}
        placeholder={placeholder}
        {...form.register(name)}
      />
      {form.formState.errors[name] && (
        <p className="text-sm text-red-500">{String(form.formState.errors[name]?.message ?? '')}</p>
      )}
    </div>
  );
}