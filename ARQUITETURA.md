# 🏗️ Arquitetura da Automação

## Visão Geral do Sistema

```
┌─────────────────────────────────────────────────────────────────┐
│                    SISTEMA DE AUTOMAÇÃO                         │
│              Lembretes de Cobrança via WhatsApp                 │
└─────────────────────────────────────────────────────────────────┘

┌──────────────┐      ┌──────────────┐      ┌──────────────┐
│   Frontend   │──────│   Firebase   │──────│     n8n      │
│  (CRM HTML)  │      │  (Firestore) │      │  (Workflow)  │
└──────────────┘      └──────────────┘      └──────────────┘
       │                      │                      │
       │                      │                      │
       └──────────────────────┴──────────────────────┘
                              │
                              ▼
                    ┌──────────────────┐
                    │  Evolution API   │
                    │   (WhatsApp)     │
                    └──────────────────┘
                              │
                              ▼
                    ┌──────────────────┐
                    │   📱 WhatsApp    │
                    │    (Cliente)     │
                    └──────────────────┘
```

---

## Fluxo de Dados Completo

### 1. Cadastro de Compras (Usuário → Firestore)

```
┌──────────────┐
│   Usuário    │
│  (Navegador) │
└──────┬───────┘
       │
       │ 1. Faz login (Firebase Auth)
       │
       ▼
┌──────────────────┐
│  Sistema CRM     │
│  (HTML/JS)       │
└──────┬───────────┘
       │
       │ 2. Cadastra cliente
       │ 3. Cadastra compra
       │
       ▼
┌──────────────────────┐
│  Firebase Firestore  │
│                      │
│  📂 clientes/        │
│     └─ {id}          │
│        ├─ nome       │
│        └─ telefone   │
│                      │
│  📂 compras/         │
│     └─ {id}          │
│        ├─ cliente_id │
│        ├─ descricao  │
│        ├─ vencimento │
│        ├─ status     │
│        └─ telefone   │
└──────────────────────┘
```

### 2. Automação de Lembretes (n8n → WhatsApp)

```
     ⏰ 09:00 AM (Cron Job)
            │
            ▼
┌─────────────────────────┐
│   n8n Workflow          │
│   (Servidor Hostinger)  │
└────────┬────────────────┘
         │
         │ PASSO 1: Buscar Compras
         ▼
┌─────────────────────────────────────────┐
│  Firebase Firestore API                 │
│                                         │
│  GET /compras                           │
│  WHERE status != 'pago'                 │
│                                         │
│  Retorna: [ {compra1}, {compra2}, ... ]│
└────────┬────────────────────────────────┘
         │
         │ PASSO 2: Filtrar e Formatar
         ▼
┌──────────────────────────────────────────┐
│  Function Node (JavaScript)              │
│                                          │
│  1. Calcular dias até vencimento         │
│  2. Filtrar (3 dias antes, hoje, +1)    │
│  3. Formatar mensagem personalizada      │
│  4. Normalizar telefone (55 + DDD)      │
│                                          │
│  Retorna: [ {tel, msg}, {tel, msg}, ...]│
└────────┬─────────────────────────────────┘
         │
         │ PASSO 3: Enviar WhatsApp
         │ (loop com delay de 5s)
         ▼
┌──────────────────────────────────────────┐
│  Evolution API                           │
│  http://localhost:8080                   │
│                                          │
│  POST /message/sendText/lembretes-crm    │
│  {                                       │
│    "number": "5571999999999",           │
│    "text": "Olá! Este é um lembrete..." │
│  }                                       │
└────────┬─────────────────────────────────┘
         │
         │ PASSO 4: Conectar WhatsApp
         ▼
┌──────────────────────────────────────────┐
│  WhatsApp (Baileys Protocol)            │
│                                          │
│  ✅ Conectado via QR Code                │
│  📱 Envia mensagem para cliente          │
└────────┬─────────────────────────────────┘
         │
         │ PASSO 5: Registrar Envio
         ▼
┌──────────────────────────────────────────┐
│  Firebase Firestore                      │
│                                          │
│  POST /lembretes_enviados                │
│  {                                       │
│    compra_id: "...",                     │
│    telefone: "5571999999999",           │
│    mensagem: "...",                      │
│    tipo_mensagem: "lembrete_amigavel",  │
│    enviado_em: "2025-01-14T09:00:00Z",  │
│    status: "enviado"                     │
│  }                                       │
└──────────────────────────────────────────┘
```

---

## Componentes do Sistema

### 🎨 Frontend (CRM)

```
whapi_login_crm_unificado_responsivo_full_FIX2_CORRIGIDO (1).html
│
├─ Firebase Auth
│  ├─ Login/Cadastro
│  └─ Gerenciamento de sessão
│
├─ Firebase Firestore (Client SDK)
│  ├─ window.firestoreClientes
│  │  ├─ listar(userId)
│  │  ├─ adicionar(userId, cliente)
│  │  ├─ atualizar(clienteId, dados)
│  │  └─ excluir(clienteId)
│  │
│  └─ window.firestoreCompras
│     ├─ listar(clienteId)
│     ├─ adicionar(clienteId, compra, nome, tel)
│     ├─ atualizar(compraId, dados)
│     ├─ excluir(compraId)
│     └─ listarVencimentos(diasFuturos)
│
├─ Migração localStorage → Firestore
│  └─ window.migrarParaFirestore()
│
└─ Interface
   ├─ Cadastro de Clientes
   ├─ Cadastro de Compras
   ├─ Histórico
   └─ Botão "Migrar para Cloud"
```

### ☁️ Backend (Firebase)

```
Firebase Project: whapi-crm
│
├─ Authentication
│  └─ Email/Password
│
├─ Firestore Database
│  │
│  ├─ Collection: clientes
│  │  └─ Documents: {clienteId}
│  │     ├─ user_id: string
│  │     ├─ nome: string
│  │     ├─ numero: string
│  │     ├─ created_at: timestamp
│  │     └─ updated_at: timestamp
│  │
│  ├─ Collection: compras
│  │  └─ Documents: {compraId}
│  │     ├─ cliente_id: string (ref)
│  │     ├─ nome_cliente: string
│  │     ├─ telefone: string
│  │     ├─ descricao: string
│  │     ├─ forma_pagamento: string
│  │     ├─ parcelas: number
│  │     ├─ vencimento: string (ISO date)
│  │     ├─ valor_centavos: number
│  │     ├─ status: string
│  │     ├─ created_at: timestamp
│  │     └─ updated_at: timestamp
│  │
│  └─ Collection: lembretes_enviados
│     └─ Documents: {lembreteId}
│        ├─ compra_id: string (ref)
│        ├─ cliente_id: string (ref)
│        ├─ telefone: string
│        ├─ mensagem: string
│        ├─ tipo_mensagem: string
│        ├─ dias_vencimento: number
│        ├─ enviado_em: timestamp
│        ├─ status: string
│        └─ response_code: string
│
└─ Security Rules
   └─ Restrições por user_id
```

### 🤖 Automação (n8n)

```
Workflow: Lembretes WhatsApp - CRM
│
├─ Node 1: Schedule Trigger
│  └─ Cron: 0 9 * * * (diariamente às 9h)
│
├─ Node 2: Firestore (Read)
│  ├─ Operation: getAll
│  ├─ Collection: compras
│  └─ Returns: Array de compras
│
├─ Node 3: Function (Filter & Format)
│  ├─ Filtrar por dias até vencimento
│  ├─ Formatar mensagem personalizada
│  ├─ Normalizar telefone
│  └─ Returns: Array {tel, msg}
│
├─ Node 4: HTTP Request (Evolution API)
│  ├─ Method: POST
│  ├─ URL: /message/sendText/lembretes-crm
│  ├─ Batch: 1 mensagem por vez
│  ├─ Interval: 5 segundos
│  └─ Returns: Response {status, key}
│
└─ Node 5: Firestore (Write)
   ├─ Operation: create
   ├─ Collection: lembretes_enviados
   └─ Data: compra_id, telefone, mensagem, etc
```

### 📱 WhatsApp (Evolution API)

```
Evolution API (Docker)
│
├─ Container: evolution-api
│  ├─ Port: 8080
│  ├─ API Key: TOKEN_SEGURO
│  └─ Protocol: Baileys (WhatsApp Web)
│
├─ Instância: lembretes-crm
│  ├─ QR Code: /instance/qrcode/lembretes-crm
│  ├─ Status: /instance/fetchInstances
│  └─ Enviar: /message/sendText/lembretes-crm
│
└─ Volumes
   ├─ ./evolution_instances (dados da conexão)
   └─ ./evolution_store (histórico)
```

---

## Diagrama de Sequência (Envio de Lembrete)

```
┌────────┐  ┌────────┐  ┌──────────┐  ┌──────────┐  ┌─────────┐
│  Cron  │  │  n8n   │  │Firestore │  │Evolution │  │WhatsApp │
└───┬────┘  └───┬────┘  └────┬─────┘  └────┬─────┘  └────┬────┘
    │           │            │             │             │
    │ 09:00     │            │             │             │
    ├──────────>│            │             │             │
    │           │            │             │             │
    │           │ GET compras│             │             │
    │           ├───────────>│             │             │
    │           │            │             │             │
    │           │<───────────┤             │             │
    │           │  [ lista ] │             │             │
    │           │            │             │             │
    │           │ filter &   │             │             │
    │           │ format     │             │             │
    │           │            │             │             │
    │           │ POST sendText            │             │
    │           ├─────────────────────────>│             │
    │           │            │             │             │
    │           │            │             │ send msg    │
    │           │            │             ├────────────>│
    │           │            │             │             │
    │           │            │             │<────────────┤
    │           │<─────────────────────────┤   ack       │
    │           │      { status: ok }      │             │
    │           │            │             │             │
    │           │ POST lembretes_enviados  │             │
    │           ├───────────>│             │             │
    │           │            │             │             │
    │           │<───────────┤             │             │
    │           │   saved    │             │             │
    │           │            │             │             │
```

---

## Segurança e Permissões

### Firestore Security Rules

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {

    // Função auxiliar: usuário logado
    function isAuth() {
      return request.auth != null;
    }

    // Função auxiliar: é o dono do recurso
    function isOwner(userId) {
      return isAuth() && request.auth.uid == userId;
    }

    // Clientes: apenas o dono pode acessar
    match /clientes/{clienteId} {
      allow read: if isAuth() &&
                     resource.data.user_id == request.auth.uid;
      allow create: if isAuth() &&
                      request.resource.data.user_id == request.auth.uid;
      allow update, delete: if isAuth() &&
                               resource.data.user_id == request.auth.uid;
    }

    // Compras: usuários autenticados (pode adicionar mais restrições)
    match /compras/{compraId} {
      allow read, write: if isAuth();
    }

    // Lembretes: apenas leitura para auditoria
    match /lembretes_enviados/{lembreteId} {
      allow read: if isAuth();
      allow write: if false; // Apenas via Service Account (n8n)
    }
  }
}
```

### Evolution API Security

```yaml
# docker-compose.yml
environment:
  - AUTHENTICATION_API_KEY=${STRONG_TOKEN_HERE}
  - CORS_ORIGIN=https://seu-dominio.com
  - CORS_METHODS=GET,POST
```

**Recomendações:**
- Use nginx como proxy reverso
- Habilite HTTPS (Let's Encrypt)
- Restrinja acesso por IP (firewall)
- Rotate tokens periodicamente

---

## Escalabilidade

### Limites Atuais

| Componente | Limite | Solução |
|------------|--------|---------|
| Firestore | 1M reads/day (free) | Upgrade para Blaze |
| Evolution API | 1 instância | Múltiplas instâncias |
| n8n | 1 workflow | Múltiplos workflows |
| WhatsApp | ~100 msg/hora | Rate limiting |

### Otimizações

1. **Cache de Queries**
   ```javascript
   // Cachear lista de compras por 5 minutos
   const cache = new Map();
   const CACHE_TTL = 5 * 60 * 1000;
   ```

2. **Batch Processing**
   ```javascript
   // Processar em lotes de 10
   const batches = chunk(compras, 10);
   for (const batch of batches) {
     await Promise.all(batch.map(enviarLembrete));
   }
   ```

3. **Índices Firestore**
   ```
   Collection: compras
   Fields: status (ASC), vencimento (ASC)
   ```

---

## Monitoramento

### Métricas Importantes

```javascript
// Dashboard de Métricas
{
  "lembretes_enviados_hoje": 45,
  "lembretes_falhados": 2,
  "taxa_sucesso": "95.5%",
  "compras_abertas": 120,
  "valor_total_aberto": "R$ 15.430,00",
  "clientes_ativos": 85,
  "tempo_medio_resposta": "2.3s"
}
```

### Alertas

```yaml
# n8n: Adicionar nó "Send Email" em caso de erro
- if: error_count > 5
  then: send_alert_email
  subject: "⚠️ Falha no envio de lembretes"
```

---

## Backup e Disaster Recovery

### Estratégia de Backup

```bash
# Diário (automático)
├─ Firestore: Export automático (Cloud Scheduler)
├─ n8n: Export workflows
└─ Evolution: Backup das instâncias

# Semanal (manual)
├─ Snapshot do servidor
└─ Export completo do Firestore
```

### Plano de Recuperação

```
1. Firestore: Restore via gcloud
2. n8n: Import workflows
3. Evolution: Reconectar WhatsApp (QR Code)
4. Teste: Enviar mensagem teste

Tempo estimado: 30 minutos
```

---

**📐 Arquitetura completa e pronta para produção!**
