import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use(config => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  response => response,
  error => {
    if (error.response?.status === 401) {
      localStorage.clear();
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export const authApi = {
  login: async (email: string, senha: string) => {
    const response = await api.post('/auth/login', { email, senha });
    return response.data;
  },
  register: async (nome: string, email: string, senha: string) => {
    const response = await api.post('/auth/register', { nome, email, senha });
    return response.data;
  },
  me: async () => {
    const response = await api.get('/auth/me');
    return response.data;
  },
};

export const instrutorApi = {
  list: async () => {
    const response = await api.get('/instrutores');
    return response.data;
  },
  get: async (id: number) => {
    const response = await api.get(`/instrutores/${id}`);
    return response.data;
  },
  create: async (data: { nome: string; email: string; telefone?: string; cref: string }) => {
    const response = await api.post('/instrutores', data);
    return response.data;
  },
  update: async (
    id: number,
    data: Partial<{ nome: string; email: string; telefone?: string; cref: string }>
  ) => {
    const response = await api.patch(`/instrutores/${id}`, data);
    return response.data;
  },
  delete: async (id: number) => {
    await api.delete(`/instrutores/${id}`);
  },
};

export const modalidadeApi = {
  list: async () => {
    const response = await api.get('/modalidades');
    return response.data;
  },
  get: async (id: number) => {
    const response = await api.get(`/modalidades/${id}`);
    return response.data;
  },
  create: async (data: { nome: string; descricao?: string; instrutorId: number }) => {
    const response = await api.post('/modalidades', data);
    return response.data;
  },
  update: async (
    id: number,
    data: Partial<{ nome: string; descricao?: string; instrutorId: number }>
  ) => {
    const response = await api.patch(`/modalidades/${id}`, data);
    return response.data;
  },
  delete: async (id: number) => {
    await api.delete(`/modalidades/${id}`);
  },
};

export const alunoApi = {
  list: async () => {
    const response = await api.get('/alunos');
    return response.data;
  },
  get: async (id: number) => {
    const response = await api.get(`/alunos/${id}`);
    return response.data;
  },
  create: async (data: {
    nome: string;
    cpf: string;
    email: string;
    telefone?: string;
    dataNascimento: string;
  }) => {
    const response = await api.post('/alunos', data);
    return response.data;
  },
  update: async (
    id: number,
    data: Partial<{
      nome: string;
      cpf: string;
      email: string;
      telefone?: string;
      dataNascimento: string;
    }>
  ) => {
    const response = await api.patch(`/alunos/${id}`, data);
    return response.data;
  },
  delete: async (id: number) => {
    await api.delete(`/alunos/${id}`);
  },
};

export const matriculaApi = {
  list: async () => {
    const response = await api.get('/matriculas');
    return response.data;
  },
  get: async (id: number) => {
    const response = await api.get(`/matriculas/${id}`);
    return response.data;
  },
  create: async (data: {
    alunoId: number;
    modalidadeId: number;
    dataInicio?: string;
    status?: string;
  }) => {
    const response = await api.post('/matriculas', data);
    return response.data;
  },
  updateStatus: async (id: number, status: string) => {
    const response = await api.patch(`/matriculas/${id}/status`, { status });
    return response.data;
  },
  delete: async (id: number) => {
    await api.delete(`/matriculas/${id}`);
  },
};

export default api;
