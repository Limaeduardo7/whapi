# 🔥 Guia: Criar Collections do Firestore do Zero

## 📋 Índice
1. [Método Automático (Recomendado)](#método-1-automático-recomendado)
2. [Método Manual (Firebase Console)](#método-2-manual-firebase-console)
3. [Verificação](#verificação)
4. [Criar Índices](#criar-índices-importante)

---

## Método 1: Automático (Recomendado) ⚡

### **Passo 1: Abrir o Sistema**

1. Abra o arquivo: `whapi_login_crm_unificado_responsivo_full_FIX2_CORRIGIDO (1).html`
2. Faça **login** no sistema

### **Passo 2: Abrir Console do Navegador**

- **Chrome/Edge:** Pressione `F12` ou `Ctrl+Shift+J`
- **Firefox:** Pressione `F12` ou `Ctrl+Shift+K`

### **Passo 3: Carregar Script**

No console, execute:

```javascript
// Carregar script de criação
const script = document.createElement('script');
script.src = './criar-collections-firestore.js';
document.head.appendChild(script);
```

**Aguarde aparecer:**
```
✅ Script carregado! Digite "ajuda()" para ver comandos.
```

### **Passo 4: Criar Collections**

Execute:

```javascript
criarCollectionsDoZero()
```

**O que vai acontecer:**
```
🚀 Iniciando criação das collections...

✅ Usuário logado: seu-email@exemplo.com

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

📁 Criando collection: clientes
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   ✅ Cliente criado: João Silva (ID: abc123...)
   ✅ Cliente criado: Maria Santos (ID: def456...)
   ✅ Cliente criado: Pedro Oliveira (ID: ghi789...)

   📊 Total: 3 clientes criados

📁 Criando collection: compras
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   ✅ Mensalidade Plano Premium
      Cliente: João Silva
      Vencimento: 2025-01-20 (3 dias)
      Valor: R$ 199.90
      ID: xyz789...

   ✅ Consultoria Empresarial
      Cliente: Maria Santos
      Vencimento: 2025-01-17 (VENCE HOJE)
      Valor: R$ 500.00
      ID: lmn012...

   [... mais compras ...]

   📊 Total: 5 compras criadas

📁 Criando collection: lembretes_enviados
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   ✅ Lembrete registrado
      Tipo: lembrete_amigavel
      Telefone: 5571999999999
      ID: pqr345...

   📊 Total: 1 lembrete(s) criado(s)

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

✅ SUCESSO! Collections criadas com dados de exemplo!
```

### **Passo 5: Verificar**

Execute:

```javascript
verificarCollections()
```

**Resultado esperado:**
```
🔍 VERIFICANDO COLLECTIONS
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

👥 clientes              → 3 documento(s)
   1. ID: abc123xyz
   2. ID: def456uvw
   3. ID: ghi789rst

💰 compras               → 5 documento(s)
   1. ID: xyz789abc
   2. ID: lmn012def
   [...]

📨 lembretes_enviados    → 1 documento(s)
   1. ID: pqr345ghi

📊 Total: 9 documentos em todas as collections
```

---

## Método 2: Manual (Firebase Console) 🖱️

### **Passo 1: Acessar Firebase Console**

1. Vá para: https://console.firebase.google.com
2. Faça login com sua conta Google
3. Selecione projeto: **whapi-crm**

### **Passo 2: Acessar Firestore**

1. Menu lateral esquerdo
2. Clique em: **Firestore Database**
3. Se aparecer "Get Started", clique nele
4. Escolha: **Start in production mode**
5. Clique: **Enable**

### **Passo 3: Criar Collection `clientes`**

1. Clique em: **Start collection**
2. **Collection ID:** `clientes`
3. Clique: **Next**

**Adicionar primeiro documento:**

| Campo | Tipo | Valor |
|-------|------|-------|
| `user_id` | string | `seu_firebase_auth_uid` |
| `nome` | string | `João Silva` |
| `numero` | string | `71999999999` |
| `created_at` | timestamp | *clique em "Insert timestamp"* |
| `updated_at` | timestamp | *clique em "Insert timestamp"* |

4. **Document ID:** Deixe em branco (auto-ID)
5. Clique: **Save**

### **Passo 4: Criar Collection `compras`**

1. No topo, clique: **Start collection**
2. **Collection ID:** `compras`
3. Clique: **Next**

**Adicionar primeiro documento:**

| Campo | Tipo | Valor |
|-------|------|-------|
| `cliente_id` | string | `id_do_cliente_criado_acima` |
| `nome_cliente` | string | `João Silva` |
| `telefone` | string | `71999999999` |
| `descricao` | string | `Mensalidade Plano Premium` |
| `forma_pagamento` | string | `cartao` |
| `parcelas` | number | `3` |
| `vencimento` | string | `2025-01-20` |
| `primeiro_pagamento` | string | `2025-01-20` |
| `valor_centavos` | number | `19990` |
| `status` | string | `aberto` |
| `created_at` | timestamp | *clique em "Insert timestamp"* |
| `updated_at` | timestamp | *clique em "Insert timestamp"* |

4. Clique: **Save**

### **Passo 5: Criar Collection `lembretes_enviados`**

1. Clique: **Start collection**
2. **Collection ID:** `lembretes_enviados`
3. Clique: **Next**

**Adicionar primeiro documento:**

| Campo | Tipo | Valor |
|-------|------|-------|
| `compra_id` | string | `id_da_compra_criada_acima` |
| `cliente_id` | string | `id_do_cliente` |
| `telefone` | string | `5571999999999` |
| `mensagem` | string | `Olá! Este é um lembrete...` |
| `tipo_mensagem` | string | `lembrete_amigavel` |
| `dias_vencimento` | number | `3` |
| `enviado_em` | timestamp | *clique em "Insert timestamp"* |
| `status` | string | `enviado` |
| `response_code` | string | `ok` |

4. Clique: **Save**

---

## Verificação ✅

### **No Firebase Console:**

Você deve ver:
```
📂 Firestore Database
├─ 📁 clientes (3)
├─ 📁 compras (5)
└─ 📁 lembretes_enviados (1)
```

### **No Sistema (Console F12):**

```javascript
// Verificar clientes
const clientes = await window.firestoreClientes.listar(
  window.firestoreAuth.currentUser.uid
);
console.table(clientes);

// Verificar compras
const snapshot = await getDocs(collection(window.firestoreDB, 'compras'));
console.log(`Total de compras: ${snapshot.size}`);
```

---

## Criar Índices (IMPORTANTE!) 🔑

Os índices são necessários para o **n8n buscar compras** rapidamente.

### **Passo 1: Acessar Índices**

1. Firebase Console
2. **Firestore Database**
3. Menu **Indexes** (aba no topo)
4. Clique: **Create Index**

### **Passo 2: Criar Índice para Compras**

**Configuração:**
- **Collection ID:** `compras`
- **Fields to index:**
  - Campo 1: `status` → **Ascending**
  - Campo 2: `vencimento` → **Ascending**
- **Query scope:** Collection

Clique: **Create**

**Aguarde** (pode levar 2-5 minutos)

### **Passo 3: Criar Índice para Lembretes**

**Configuração:**
- **Collection ID:** `lembretes_enviados`
- **Fields to index:**
  - Campo 1: `compra_id` → **Ascending**
  - Campo 2: `tipo_mensagem` → **Ascending**
- **Query scope:** Collection

Clique: **Create**

### **Verificar Índices:**

No Firebase Console, vá em **Indexes**.

Você deve ver:
```
✅ compras: status (asc), vencimento (asc)
✅ lembretes_enviados: compra_id (asc), tipo_mensagem (asc)
```

---

## Comandos Úteis no Console 💻

### **Popular com mais dados:**

```javascript
// Criar 10 clientes, 5 compras cada
popularComMaisDados(10, 5)
```

### **Exportar backup:**

```javascript
// Baixa JSON com todos os dados
exportarDados()
```

### **Limpar tudo (CUIDADO!):**

```javascript
// Deleta TODOS os documentos
limparTodasCollections()
```

### **Ver ajuda:**

```javascript
// Mostra menu completo
ajuda()
```

### **Verificar migração:**

```javascript
// Ver se localStorage foi migrado
const migrado = localStorage.getItem('firestore_migration_completed');
console.log('Migrado:', migrado);
```

---

## Regras de Segurança 🔒

Certifique-se que as regras estão configuradas:

1. Firebase Console > **Firestore Database**
2. Aba **Rules**
3. Cole este código:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {

    match /clientes/{clienteId} {
      allow read: if request.auth != null &&
                     resource.data.user_id == request.auth.uid;
      allow create: if request.auth != null &&
                      request.resource.data.user_id == request.auth.uid;
      allow update, delete: if request.auth != null &&
                               resource.data.user_id == request.auth.uid;
    }

    match /compras/{compraId} {
      allow read, write: if request.auth != null;
    }

    match /lembretes_enviados/{lembreteId} {
      allow read: if request.auth != null;
      allow create: if request.auth != null;
    }
  }
}
```

4. Clique: **Publish**

---

## Troubleshooting 🔧

### Erro: "Permission denied"

**Solução:**
1. Verifique se está logado no sistema
2. Verifique as regras de segurança
3. Certifique-se que o `user_id` corresponde ao usuário logado

### Erro: "Collection does not exist"

**Solução:**
1. Execute `criarCollectionsDoZero()` novamente
2. Ou crie manualmente no Firebase Console

### Índices não funcionam

**Solução:**
1. Aguarde 5-10 minutos após criar
2. Verifique se criou os campos corretos
3. Veja logs no console: `docker logs n8n`

### Script não carrega

**Solução:**
1. Certifique-se que o arquivo `criar-collections-firestore.js` está na mesma pasta
2. Verifique o caminho no script:
   ```javascript
   script.src = './criar-collections-firestore.js';
   ```
3. Ou copie todo o conteúdo do arquivo e cole direto no console

---

## Próximos Passos ➡️

Após criar as collections:

1. ✅ **Configurar n8n**
   - Siga: [GUIA-AUTOMACAO-WHATSAPP.md](GUIA-AUTOMACAO-WHATSAPP.md)

2. ✅ **Testar automação**
   - Execute workflow manualmente no n8n
   - Verifique se recebe mensagem de teste

3. ✅ **Ativar em produção**
   - Ative o workflow (toggle ON)
   - Mensagens serão enviadas diariamente às 9h

---

## Resumo dos Arquivos 📁

```
App Ricardo/
├── criar-collections-firestore.js          ← Script de criação (use este!)
├── GUIA-CRIAR-COLLECTIONS.md              ← Este guia
├── GUIA-AUTOMACAO-WHATSAPP.md             ← Próximo passo
├── n8n-workflow-lembretes-whatsapp.json   ← Workflow n8n
└── whapi_login_crm_...html                ← Sistema CRM
```

---

## ✅ Checklist Final

- [ ] Collections criadas (`clientes`, `compras`, `lembretes_enviados`)
- [ ] Índices criados (pode demorar alguns minutos)
- [ ] Regras de segurança configuradas
- [ ] Verificação executada com sucesso
- [ ] Dados de teste criados
- [ ] Pronto para configurar n8n!

---

**🎉 Collections criadas com sucesso!**

Agora siga o [GUIA-AUTOMACAO-WHATSAPP.md](GUIA-AUTOMACAO-WHATSAPP.md) para configurar a automação.
