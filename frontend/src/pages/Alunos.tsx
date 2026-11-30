'use client';

import { DataTable } from '@/components/DataTable';
import { EntityForm, EntityFormField } from '@/components/EntityForm';
import { Button } from '@/components/ui/button';
import { toast } from '@/hooks/use-toast';
import { alunoApi } from '@/services/api';
import { zodResolver } from '@hookform/resolvers/zod';
import { Plus } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';

const alunoSchema = z.object({
  nome: z.string().min(2, 'Nome deve ter pelo menos 2 caracteres').max(100),
  cpf: z.string().regex(/^\d{3}\.\d{3}\.\d{3}-\d{2}$/, 'CPF inválido'),
  email: z.string().email('Email inválido'),
  telefone: z.string().optional(),
  dataNascimento: z.string(),
});

type AlunoForm = z.infer<typeof alunoSchema>;

interface Aluno {
  id: number;
  nome: string;
  cpf: string;
  email: string;
  telefone?: string;
  dataNascimento?: string;
  createdAt: string;
  updatedAt: string;
}

export default function Alunos() {
  const [alunos, setAlunos] = useState<Aluno[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Aluno | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const form = useForm<AlunoForm>({
    resolver: zodResolver(alunoSchema),
    defaultValues: { nome: '', cpf: '', email: '', telefone: '', dataNascimento: '' },
  });

  const fetchAlunos = async () => {
    try {
      const data = await alunoApi.list();
      setAlunos(data);
      setError(null);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Falha ao carregar alunos';
      setError(message);
      toast({ title: 'Erro', description: message, variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAlunos();
  }, []);

  const toISO = (dateStr: string) => `${dateStr}T00:00:00.000Z`;

  const handleCreate = async (data: AlunoForm) => {
    setSubmitting(true);
    try {
      await alunoApi.create({
        ...data,
        dataNascimento: toISO(data.dataNascimento),
      });
      toast({ title: 'Sucesso', description: 'Aluno criado com sucesso' });
      fetchAlunos();
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Erro ao criar aluno';
      toast({ title: 'Erro', description: message, variant: 'destructive' });
      throw error;
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdate = async (data: AlunoForm) => {
    if (!editing) {
      return;
    }
    setSubmitting(true);
    try {
      await alunoApi.update(editing.id, {
        ...data,
        dataNascimento: toISO(data.dataNascimento),
      });
      toast({ title: 'Sucesso', description: 'Aluno atualizado com sucesso' });
      fetchAlunos();
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Erro ao atualizar aluno';
      toast({ title: 'Erro', description: message, variant: 'destructive' });
      throw error;
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (aluno: Aluno) => {
    if (!confirm(`Excluir aluno ${aluno.nome}?`)) {
      return;
    }
    try {
      await alunoApi.delete(aluno.id);
      toast({ title: 'Sucesso', description: 'Aluno excluído com sucesso' });
      fetchAlunos();
    } catch {
      toast({ title: 'Erro', description: 'Erro ao excluir aluno', variant: 'destructive' });
    }
  };

  const openCreate = () => {
    setEditing(null);
    form.reset({ nome: '', cpf: '', email: '', telefone: '', dataNascimento: '' });
    setFormOpen(true);
  };

  const openEdit = (aluno: Aluno) => {
    setEditing(aluno);
    form.reset({
      nome: aluno.nome,
      cpf: aluno.cpf,
      email: aluno.email,
      telefone: aluno.telefone || '',
      dataNascimento: aluno.dataNascimento ? aluno.dataNascimento.slice(0, 10) : '',
    });
    setFormOpen(true);
  };

  const columns = [
    { key: 'nome', header: 'Nome' },
    { key: 'cpf', header: 'CPF' },
    { key: 'email', header: 'Email' },
    { key: 'telefone', header: 'Telefone' },
    { key: 'dataNascimento', header: 'Nascimento' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Alunos</h1>
          <p className="text-muted-foreground">Gerencie os alunos da academia</p>
        </div>
        <Button onClick={openCreate}>
          <Plus className="h-4 w-4 mr-2" />
          Novo Aluno
        </Button>
      </div>

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-md text-red-700">
          {error}
        </div>
      )}

      <DataTable
        data={alunos}
        columns={columns}
        searchKey="nome"
        onEdit={openEdit}
        onDelete={handleDelete}
        onCreate={openCreate}
        loading={loading}
        emptyMessage="Nenhum aluno cadastrado"
      />

      <EntityForm
        open={formOpen}
        onOpenChange={setFormOpen}
        onSubmit={editing ? handleUpdate : handleCreate}
        schema={alunoSchema}
        title={editing ? 'Editar Aluno' : 'Novo Aluno'}
        description={editing ? `Atualizando ${editing.nome}` : 'Cadastre um novo aluno'}
        submitLabel={editing ? 'Atualizar' : 'Criar'}
        loading={submitting}
      >
        <div className="grid gap-4">
          <EntityFormField form={form} name="nome" label="Nome" placeholder="Nome completo" />
          <EntityFormField form={form} name="cpf" label="CPF" placeholder="000.000.000-00" />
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
          <EntityFormField
            form={form}
            name="dataNascimento"
            label="Data de Nascimento"
            type="date"
          />
        </div>
      </EntityForm>
    </div>
  );
}
