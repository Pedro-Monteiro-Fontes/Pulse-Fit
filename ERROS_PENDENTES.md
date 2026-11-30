# Relatório de Erros Pendentes - Pulse Fit

> Data: 30/11/2026  
> Status: Projeto funcional com alguns bugs pendentes para correção futura

---

## ✅ O que está funcionando

- **Build**: `npm run build` passa (API + Frontend)
- **Lint**: `npm run lint` passa (apenas warnings de console.log no main.ts)
- **API**: CRUDs básicos funcionando quando API está estável
- **Frontend**: Login, Dashboard, navegação, listagem de dados
- **Proxy Vite**: `/api` → `http://127.0.0.1:3333` funcionando
- **Autenticação**: JWT + bcrypt + protected routes
- **Schema Zod**: Validação shared entre API e Frontend
- **Seed**: Dados realistas com CPF/CREF válidos

---

## ❌ Erros Críticos Pendentes

### 1. **API Instável / Crash Aleatório**
**Sintoma**: API cai após algumas requisições POST (Empty reply from server / connection refused)
**Causa provável**: 
- `tsx watch` em desenvolvimento não trata erros não capturados adequadamente
- Possível vazamento de conexão Prisma / pool esgotado
- Tratamento de erro no `errorHandler` não previne crash do processo

**Arquivos a investigar**:
- `api/src/main.ts` - adicionar `process.on('uncaughtException')` e `unhandledRejection`
- `api/src/middlewares/errorHandler.ts` - garantir que não lança erro após enviar resposta
- `api/src/services/*.ts` - verificar se promises rejeitadas são tratadas

### 2. **Proxy Vite Falha em POST com Body**
**Sintoma**: GET via proxy funciona, POST retorna 500 Internal Server Error
**Causa provável**: 
- Configuração do proxy no `vite.config.ts` não encaminha body corretamente para IPv6
- Headers `Content-Length` ou `Transfer-Encoding` não preservados

**Arquivo**: `frontend/vite.config.ts`

### 3. **Conversão de Data `dataNascimento`**
**Sintoma**: Frontend envia `"1990-01-01"` (date picker), Backend espera ISO com offset `"1990-01-01T00:00:00.000Z"`
**Status**: Parcialmente corrigido no `handleCreate`/`handleUpdate` do `Alunos.tsx`, mas falha na validação Zod do frontend antes do submit

**Arquivos**:
- `frontend/src/pages/Alunos.tsx` - schema `dataNascimento: z.string()` vs backend `z.string().datetime({ offset: true })`
- `shared/src/schemas/aluno.ts` - `dataNascimentoSchema` espera datetime com offset

---

## ⚠️ Erros Menores / Melhorias

### 4. **Lint Warnings**
- `api/src/main.ts:48-49` - `console.info` não permitido (regra `no-console`)
- `package.json` root - adicionar `"type": "module"` para eliminar warning ESLint

### 5. **TypeScript `any` em EntityForm**
- `EntityFormProps.schema: ZodSchema<any>` e `defaultValues?: Record<string, any>` - necessário para tipagem genérica do react-hook-form

### 6. **Frontend Error Handling**
- Páginas CRUD mostram erro em banner vermelho, mas não impedem abertura do modal após erro de fetch
- Falta loading state no botão "Novo" enquanto fetch inicial carrega

---

## 🔧 Como Corrigir (Próximos Passos)

### Prioridade 1 - Estabilizar API
```typescript
// api/src/main.ts - adicionar no topo
process.on('uncaughtException', (err) => {
  console.error('Uncaught Exception:', err);
  // Não sair em dev, mas logar
});

process.on('unhandledRejection', (reason) => {
  console.error('Unhandled Rejection:', reason);
});
```

### Prioridade 2 - Fix Proxy POST
```typescript
// frontend/vite.config.ts
proxy: {
  '/api': {
    target: 'http://127.0.0.1:3333',
    changeOrigin: true,
    // Forçar IPv4
    configure: (proxy, options) => {
      proxy.on('error', (err, req, res) => {
        console.log('Proxy error:', err);
      });
      proxy.on('proxyReq', (proxyReq, req, res) => {
        // Garantir que body é encaminhado
        if (req.body) {
          proxyReq.write(JSON.stringify(req.body));
        }
      });
    },
  },
}
```

### Prioridade 3 - Alinhar Schema Data
Opção A: Backend aceita date-only string
```typescript
// shared/src/schemas/aluno.ts
const dataNascimentoSchema = z.string().date().or(z.string().datetime({ offset: true })).or(z.date());
```

Opção B: Frontend converte antes de validar
```typescript
// frontend/src/pages/Alunos.tsx
const alunoSchema = z.object({
  ...
  dataNascimento: z.string().transform((val) => `${val}T00:00:00.000Z`),
});
```

### Prioridade 4 - Error Boundaries React
```tsx
// frontend/src/components/ErrorBoundary.tsx
class ErrorBoundary extends React.Component {
  state = { hasError: false, error: null };
  
  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }
  
  render() {
    if (this.state.hasError) {
      return <div className="p-4 text-red-600">Erro: {this.state.error?.message}</div>;
    }
    return this.props.children;
  }
}
```

---

## 📋 Checklist de Verificação Manual (para próxima sessão)

- [ ] `docker compose up -d` → PostgreSQL saudável
- [ ] `npm install` → 3 workspaces instalados
- [ ] `cd api && npx prisma migrate dev` → tabelas criadas
- [ ] `npx prisma db seed` → dados carregados (2 instrutores, 3 modalidades, 4 alunos, 4 matrículas, 1 usuário)
- [ ] `npm run build` → compila sem erro
- [ ] `npm run dev:api` + `npm run dev:frontend` → ambos rodam juntos por 10+ min
- [ ] Login → Dashboard carrega contadores
- [ ] 4 CRUDs: lista, busca, criar, editar, delete
- [ ] Criar aluno com CPF válido + data nascimento
- [ ] Editar aluno mantém data correta
- [ ] Delete com confirmação funciona
- [ ] Logout → redireciona login
- [ ] Swagger em `/docs` completo

---

## 📝 Notas para Próxima Sessão

1. **Iniciar pela API**: `cd api && npm run dev` e monitorar logs por crashes
2. **Testar POST isolado**: `curl -X POST http://127.0.0.1:3333/api/alunos ...` antes do frontend
3. **Se API cair**: Verificar `dmesg | grep -i node` ou logs do Prisma
4. **Alternativa**: Rodar API com `node --trace-warnings dist/main.js` (build production) ao invés de `tsx watch`

---

*Relatório gerado automaticamente. Atualize conforme correções forem aplicadas.*