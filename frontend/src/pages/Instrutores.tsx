'use client';

import { DataTable } from '@/components/DataTable';
import { EntityForm, EntityFormField } from '@/components/EntityForm';
import { Button } from '@/components/ui/button';
import { toast } from '@/hooks/use-toast';
import { instrutorApi } from '@/services/api';
import { zodResolver } from '@hookform/resolvers/zod';
import { Plus } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';

const instrutorSchema = z.object({
  nome: z.string().min(2, 'Nome deve ter pelo menos 2 caracteres').max(100),
  email: z.string().email('Email inválido'),
  telefone: z.string().optional(),
  cref: z.string().regex(/^\d{3}-\d{3}\/[A-Z]{2}$/, 'CREF deve estar no formato XXX-XXX/UF'),
});

type InstrutorForm = z.infer<typeof instrutorSchema>;

interface Instrutor {
  id: number;
  nome: string;
  email: string;
  telefone?: string;
  cref: string;
  createdAt: string;
  updatedAt: string;
}

export default function Instrutores() {
  const [instrutores, setInstrutores] = useState<Instrutor[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Instrutor | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const form = useForm<InstrutorForm>({
    resolver: zodResolver(instrutorSchema),
    defaultValues: { nome: '', email: '', telefone: '', cref: '' },
  });

  const fetchInstrutores = async () => {
    try {
      const data = await instrutorApi.list();
      setInstrutores(data);
      setError(null);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Falha ao carregar instrutores';
      setError(message);
      toast({
        title: 'Erro',
        description: message,
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInstrutores();
  }, []);

  const handleCreate = async (data: InstrutorForm) => {
    setSubmitting(true);
    try {
      await instrutorApi.create(data);
      toast({ title: 'Sucesso', description: 'Instrutor criado com sucesso' });
      fetchInstrutores();
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Erro ao criar instrutor';
      toast({ title: 'Erro', description: message, variant: 'destructive' });
      throw error;
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdate = async (data: InstrutorForm) => {
    if (!editing) {
      return;
    }
    setSubmitting(true);
    try {
      await instrutorApi.update(editing.id, data);
      toast({ title: 'Sucesso', description: 'Instrutor atualizado com sucesso' });
      fetchInstrutores();
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Erro ao atualizar instrutor';
      toast({ title: 'Erro', description: message, variant: 'destructive' });
      throw error;
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (instrutor: Instrutor) => {
    if (!confirm(`Excluir instrutor ${instrutor.nome}?`)) {
      return;
    }
    try {
      await instrutorApi.delete(instrutor.id);
      toast({ title: 'Sucesso', description: 'Instrutor excluído com sucesso' });
      fetchInstrutores();
    } catch {
      toast({ title: 'Erro', description: 'Erro ao excluir instrutor', variant: 'destructive' });
    }
  };

  const openCreate = () => {
    setEditing(null);
    form.reset({ nome: '', email: '', telefone: '', cref: '' });
    setFormOpen(true);
  };

  const openEdit = (instrutor: Instrutor) => {
    setEditing(instrutor);
    form.reset({
      nome: instrutor.nome,
      email: instrutor.email,
      telefone: instrutor.telefone || '',
      cref: instrutor.cref,
    });
    setFormOpen(true);
  };

  const columns = [
    { key: 'nome', header: 'Nome' },
    { key: 'email', header: 'Email' },
    { key: 'telefone', header: 'Telefone' },
    { key: 'cref', header: 'CREF' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Instrutores</h1>
          <p className="text-muted-foreground">Gerencie os instrutores da academia</p>
        </div>
        <Button onClick={openCreate}>
          <Plus className="h-4 w-4 mr-2" />
          Novo Instrutor
        </Button>
      </div>

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-md text-red-700">
          {error}
        </div>
      )}

      <DataTable
        data={instrutores}
        columns={columns}
        searchKey="nome"
        onEdit={openEdit}
        onDelete={handleDelete}
        onCreate={openCreate}
        loading={loading}
        emptyMessage="Nenhum instrutor cadastrado"
      />

      <EntityForm
        open={formOpen}
        onOpenChange={setFormOpen}
        onSubmit={editing ? handleUpdate : handleCreate}
        schema={instrutorSchema}
        title={editing ? 'Editar Instrutor' : 'Novo Instrutor'}
        description={editing ? `Atualizando ${editing.nome}` : 'Cadastre um novo instrutor'}
        submitLabel={editing ? 'Atualizar' : 'Criar'}
        loading={submitting}
      >
        <div className="grid gap-4">
          <EntityFormField form={form} name="nome" label="Nome" placeholder="Nome completo" />
          <EntityFormField
            form={form}
            name="email"
            label="Email"
            type="email"
            placeholder="email@exemplo.com"
          />
          <EntityFormField
            form={form}
            name="telefone"
            label="Telefone"
            placeholder="(XX) XXXXX-XXXX"
          />
          <EntityFormField form={form} name="cref" label="CREF" placeholder="123-456/SP" />
        </div>
      </EntityForm>
    </div>
  );
}
