'use client';

import { DataTable } from '@/components/DataTable';
import { EntityForm, EntityFormField } from '@/components/EntityForm';
import { Button } from '@/components/ui/button';
import { toast } from '@/hooks/use-toast';
import { instrutorApi, modalidadeApi } from '@/services/api';
import { zodResolver } from '@hookform/resolvers/zod';
import { Plus } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';

const modalidadeSchema = z.object({
  nome: z.string().min(2, 'Nome deve ter pelo menos 2 caracteres').max(100),
  descricao: z.string().max(500).optional(),
  instrutorId: z.number().int().positive('Selecione um instrutor'),
});

type ModalidadeForm = z.infer<typeof modalidadeSchema>;

interface Modalidade {
  id: number;
  nome: string;
  descricao?: string;
  instrutorId: number;
  instrutor?: { id: number; nome: string };
  createdAt: string;
  updatedAt: string;
}

interface Instrutor {
  id: number;
  nome: string;
}

export default function Modalidades() {
  const [modalidades, setModalidades] = useState<Modalidade[]>([]);
  const [instrutores, setInstrutores] = useState<Instrutor[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Modalidade | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const form = useForm<ModalidadeForm>({
    resolver: zodResolver(modalidadeSchema),
    defaultValues: { nome: '', descricao: '', instrutorId: 0 },
  });

  const fetchData = async () => {
    try {
      const [modalidadesData, instrutoresData] = await Promise.all([
        modalidadeApi.list(),
        instrutorApi.list(),
      ]);
      setModalidades(modalidadesData);
      setInstrutores(instrutoresData);
      setError(null);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Falha ao carregar dados';
      setError(message);
      toast({ title: 'Erro', description: message, variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleCreate = async (data: ModalidadeForm) => {
    setSubmitting(true);
    try {
      await modalidadeApi.create(data);
      toast({ title: 'Sucesso', description: 'Modalidade criada com sucesso' });
      fetchData();
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Erro ao criar modalidade';
      toast({ title: 'Erro', description: message, variant: 'destructive' });
      throw error;
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdate = async (data: ModalidadeForm) => {
    if (!editing) {
      return;
    }
    setSubmitting(true);
    try {
      await modalidadeApi.update(editing.id, data);
      toast({ title: 'Sucesso', description: 'Modalidade atualizada com sucesso' });
      fetchData();
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Erro ao atualizar modalidade';
      toast({ title: 'Erro', description: message, variant: 'destructive' });
      throw error;
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (modalidade: Modalidade) => {
    if (!confirm(`Excluir modalidade ${modalidade.nome}?`)) {
      return;
    }
    try {
      await modalidadeApi.delete(modalidade.id);
      toast({ title: 'Sucesso', description: 'Modalidade excluída com sucesso' });
      fetchData();
    } catch {
      toast({ title: 'Erro', description: 'Erro ao excluir modalidade', variant: 'destructive' });
    }
  };

  const openCreate = () => {
    setEditing(null);
    form.reset({ nome: '', descricao: '', instrutorId: 0 });
    setFormOpen(true);
  };

  const openEdit = (modalidade: Modalidade) => {
    setEditing(modalidade);
    form.reset({
      nome: modalidade.nome,
      descricao: modalidade.descricao || '',
      instrutorId: modalidade.instrutorId,
    });
    setFormOpen(true);
  };

  const columns = [
    { key: 'nome', header: 'Nome' },
    { key: 'descricao', header: 'Descrição', render: (m: Modalidade) => m.descricao || '-' },
    { key: 'instrutor', header: 'Instrutor', render: (m: Modalidade) => m.instrutor?.nome || '-' },
  ];

  const instrutorOptions = instrutores.map(i => ({ value: String(i.id), label: i.nome }));

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Modalidades</h1>
          <p className="text-muted-foreground">Gerencie as modalidades da academia</p>
        </div>
        <Button onClick={openCreate}>
          <Plus className="h-4 w-4 mr-2" />
          Nova Modalidade
        </Button>
      </div>

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-md text-red-700">
          {error}
        </div>
      )}

      <DataTable
        data={modalidades}
        columns={columns}
        searchKey="nome"
        onEdit={openEdit}
        onDelete={handleDelete}
        onCreate={openCreate}
        loading={loading}
        emptyMessage="Nenhuma modalidade cadastrada"
      />

      <EntityForm
        open={formOpen}
        onOpenChange={setFormOpen}
        onSubmit={editing ? handleUpdate : handleCreate}
        schema={modalidadeSchema}
        title={editing ? 'Editar Modalidade' : 'Nova Modalidade'}
        description={editing ? `Atualizando ${editing.nome}` : 'Cadastre uma nova modalidade'}
        submitLabel={editing ? 'Atualizar' : 'Criar'}
        loading={submitting}
      >
        <div className="grid gap-4">
          <EntityFormField form={form} name="nome" label="Nome" placeholder="Nome da modalidade" />
          <EntityFormField
            form={form}
            name="descricao"
            label="Descrição"
            placeholder="Descrição da modalidade"
            type="text"
          />
          <EntityFormField
            form={form}
            name="instrutorId"
            label="Instrutor Responsável"
            type="number"
            placeholder="ID do instrutor"
            options={instrutorOptions}
          />
        </div>
      </EntityForm>
    </div>
  );
}
