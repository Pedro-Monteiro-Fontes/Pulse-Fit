'use client';

import { DataTable } from '@/components/DataTable';
import { EntityForm, EntityFormField } from '@/components/EntityForm';
import { Button } from '@/components/ui/button';
import { toast } from '@/hooks/use-toast';
import { alunoApi, matriculaApi, modalidadeApi } from '@/services/api';
import { zodResolver } from '@hookform/resolvers/zod';
import { Plus } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';

const matriculaSchema = z.object({
  status: z.enum(['ativa', 'cancelada']).default('ativa'),
  alunoId: z.number().int().positive('Selecione um aluno'),
  modalidadeId: z.number().int().positive('Selecione uma modalidade'),
  dataInicio: z.string().optional(),
});

interface Matricula {
  id: number;
  aluno: { id: number; nome: string };
  modalidade: { id: number; nome: string };
  dataInicio: string;
  status: 'ativa' | 'cancelada';
}

interface Option {
  id: number;
  nome: string;
}

export default function Matriculas() {
  const [matriculas, setMatriculas] = useState<Matricula[]>([]);
  const [alunos, setAlunos] = useState<Option[]>([]);
  const [modalidades, setModalidades] = useState<Option[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Matricula | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const form = useForm({
    resolver: zodResolver(matriculaSchema),
    defaultValues: { alunoId: 0, modalidadeId: 0, dataInicio: '', status: 'ativa' },
  });

  const fetchMatriculas = async () => {
    try {
      const data = await matriculaApi.list();
      setMatriculas(data);
      setError(null);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Erro ao carregar matrículas';
      setError(message);
      toast({ title: 'Erro', description: message, variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  };

  const fetchOptions = async () => {
    try {
      const [alunosRes, modalidadesRes] = await Promise.all([
        alunoApi.list(),
        modalidadeApi.list(),
      ]);
      setAlunos(alunosRes);
      setModalidades(modalidadesRes);
    } catch {
      // ignore - o form pode abrir sem selects populados
    }
  };

  useEffect(() => {
    fetchMatriculas();
    fetchOptions();
  }, []);

  const handleCreate = async (data: Record<string, unknown>) => {
    setSubmitting(true);
    try {
      await matriculaApi.create(data as Parameters<typeof matriculaApi.create>[0]);
      toast({ title: 'Sucesso', description: 'Matrícula criada com sucesso' });
      fetchMatriculas();
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Erro ao criar matrícula';
      toast({ title: 'Erro', description: message, variant: 'destructive' });
      throw error;
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdate = async (data: Record<string, unknown>) => {
    if (!editing) {
      return;
    }
    setSubmitting(true);
    try {
      // Apenas atualiza status - API não suporta update de aluno/modalidade
      await matriculaApi.updateStatus(editing.id, data.status as string);
      toast({ title: 'Sucesso', description: 'Matrícula atualizada com sucesso' });
      fetchMatriculas();
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Erro ao atualizar matrícula';
      toast({ title: 'Erro', description: message, variant: 'destructive' });
      throw error;
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (matricula: Matricula) => {
    if (!confirm(`Excluir matrícula de ${matricula.aluno.nome}?`)) {
      return;
    }
    try {
      await matriculaApi.delete(matricula.id);
      toast({ title: 'Sucesso', description: 'Matrícula excluída com sucesso' });
      fetchMatriculas();
    } catch {
      toast({ title: 'Erro', description: 'Erro ao excluir matrícula', variant: 'destructive' });
    }
  };

  const openCreate = () => {
    setEditing(null);
    form.reset({ alunoId: 0, modalidadeId: 0, dataInicio: '', status: 'ativa' });
    setFormOpen(true);
  };

  const openEdit = (matricula: Matricula) => {
    setEditing(matricula);
    form.reset({
      alunoId: matricula.aluno.id,
      modalidadeId: matricula.modalidade.id,
      dataInicio: matricula.dataInicio,
      status: matricula.status,
    });
    setFormOpen(true);
  };

  const columns = [
    { key: 'aluno', header: 'Aluno', render: (m: Matricula) => m.aluno.nome },
    { key: 'modalidade', header: 'Modalidade', render: (m: Matricula) => m.modalidade.nome },
    { key: 'dataInicio', header: 'Data Início' },
    { key: 'status', header: 'Status' },
  ];

  const alunoOptions = alunos.map(a => ({ value: String(a.id), label: a.nome }));
  const modalidadeOptions = modalidades.map(m => ({ value: String(m.id), label: m.nome }));

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Matrículas</h1>
          <p className="text-muted-foreground">Gerencie las matrículas dos alunos</p>
        </div>
        <Button onClick={openCreate}>
          <Plus className="h-4 w-4 mr-2" />
          Nova Matrícula
        </Button>
      </div>

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-md text-red-700">
          {error}
        </div>
      )}

      <DataTable
        data={matriculas}
        columns={columns}
        searchKey="aluno"
        onEdit={openEdit}
        onDelete={handleDelete}
        onCreate={openCreate}
        loading={loading}
        emptyMessage="Nenhuma matrícula cadastrada"
      />

      <EntityForm
        open={formOpen}
        onOpenChange={setFormOpen}
        onSubmit={editing ? handleUpdate : handleCreate}
        schema={matriculaSchema}
        title={editing ? 'Editar Matrícula' : 'Nova Matrícula'}
        description={editing ? 'Atualizando matrícula' : 'Cadastre uma nova matrícula'}
        submitLabel={editing ? 'Atualizar' : 'Criar'}
        loading={submitting}
      >
        <div className="grid gap-4">
          <EntityFormField
            form={form}
            name="alunoId"
            label="Aluno"
            type="number"
            placeholder="ID do aluno"
            options={alunoOptions}
          />
          <EntityFormField
            form={form}
            name="modalidadeId"
            label="Modalidade"
            type="number"
            placeholder="ID da modalidade"
            options={modalidadeOptions}
          />
          <EntityFormField form={form} name="dataInicio" label="Data Início" type="date" />
          <EntityFormField
            form={form}
            name="status"
            label="Status"
            type="select"
            options={[
              { value: 'ativa', label: 'Ativa' },
              { value: 'cancelada', label: 'Cancelada' },
            ]}
          />
        </div>
      </EntityForm>
    </div>
  );
}
