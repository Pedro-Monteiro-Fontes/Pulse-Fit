'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { alunoApi, instrutorApi, matriculaApi, modalidadeApi } from '@/services/api';
import { Dumbbell, ListChecks, UserPlus, Users } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

const links = [
  { to: '/instrutores', label: 'Instrutores', icon: Users, api: instrutorApi },
  { to: '/modalidades', label: 'Modalidades', icon: Dumbbell, api: modalidadeApi },
  { to: '/alunos', label: 'Alunos', icon: UserPlus, api: alunoApi },
  { to: '/matriculas', label: 'Matrículas', icon: ListChecks, api: matriculaApi },
];

export default function Home() {
  const [counts, setCounts] = useState<Record<string, number>>({});

  useEffect(() => {
    links.forEach(({ to, api }) => {
      api
        .list()
        .then((data: unknown[]) => setCounts(c => ({ ...c, [to]: data.length })))
        .catch(() => {});
    });
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Dashboard</h1>
        <p className="text-muted-foreground">Visão geral da Pulse Fit</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {links.map(({ to, label, icon: Icon }) => (
          <Link key={to} to={to}>
            <Card className="transition-colors hover:border-primary">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium">{label}</CardTitle>
                <Icon className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{counts[to] ?? '—'}</div>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
