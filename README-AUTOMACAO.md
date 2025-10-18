# 🤖 Automação de Lembretes WhatsApp - CRM

Sistema completo de automação para envio de lembretes de cobrança via WhatsApp utilizando Firebase Firestore, n8n e Evolution API.

---

## 📁 Arquivos do Projeto

```
App Ricardo/
├── whapi_login_crm_unificado_responsivo_full_FIX2_CORRIGIDO (1).html  # Sistema CRM principal
├── n8n-workflow-lembretes-whatsapp.json                                # Workflow n8n
├── GUIA-AUTOMACAO-WHATSAPP.md                                          # Guia completo de setup
├── setup-automation.sh                                                  # Script de instalação automática
├── exemplos-firestore-queries.js                                       # Queries úteis do Firestore
└── README-AUTOMACAO.md                                                 # Este arquivo
```

---

## ⚡ Quick Start

### 1️⃣ Migrar Dados para Firestore

1. Abra o sistema CRM
2. Faça login
3. Clique no botão **"🔄 Migrar para Cloud"** (canto superior direito)
4. Confirme a migração
5. Aguarde conclusão

### 2️⃣ Instalar Automação no Servidor

```bash
# Fazer upload dos arquivos
scp setup-automation.sh usuario@servidor:/home/usuario/
scp n8n-workflow-lembretes-whatsapp.json usuario@servidor:/home/usuario/

# Conectar no servidor
ssh usuario@servidor

# Executar instalação
chmod +x setup-automation.sh
./setup-automation.sh
```

Escolha opção **1** (Instalar tudo)

### 3️⃣ Conectar WhatsApp

1. Acesse: `http://SEU-SERVIDOR:8080/instance/qrcode/lembretes-crm`
2. Abra WhatsApp no celular
3. Vá em **Configurações** > **Aparelhos conectados**
4. Escaneie o QR Code

### 4️⃣ Configurar n8n

1. Acesse: `http://SEU-SERVIDOR:5678`
2. Crie conta de administrador
3. **Credentials** > **Add Credential** > **Google Service Account**
   - Cole JSON do Firebase Service Account
4. **Add Credential** > **HTTP Header Auth**
   - Name: `apikey`
   - Value: Token da Evolution API
5. **Workflows** > **Import from File**
   - Selecione `n8n-workflow-lembretes-whatsapp.json`
6. Configure credenciais nos nós
7. Ative o workflow (toggle **Active**)

### 5️⃣ Pronto! 🎉

Lembretes serão enviados automaticamente todos os dias às 9h da manhã.

---

## 🔧 Configurações

### Regras de Envio (padrão)

- **3 dias antes:** Lembrete amigável
- **No dia (0):** Lembrete urgente
- **1 dia após (-1):** Cobrança

### Alterar Horário

No workflow n8n, nó **Schedule Trigger**, edite o cron:

```
0 9 * * *    → 9h da manhã (padrão)
0 14 * * *   → 14h (2h da tarde)
0 9,14 * * * → 9h e 14h (duas vezes)
```

### Alterar Regras

No nó **Function**, linha ~30:

```javascript
// PADRÃO: 3 dias antes, no dia e 1 dia após
const deveEnviar = diffDays === 3 || diffDays === 0 || diffDays === -1;

// EXEMPLO: Apenas no dia do vencimento
const deveEnviar = diffDays === 0;

// EXEMPLO: 7, 3 e 1 dia antes
const deveEnviar = diffDays === 7 || diffDays === 3 || diffDays === 1;
```

---

## 📊 Estrutura do Firestore

### Collection: `clientes`
```json
{
  "id": "doc_id_auto",
  "user_id": "firebase_auth_uid",
  "nome": "João Silva",
  "numero": "71999999999",
  "created_at": "timestamp",
  "updated_at": "timestamp"
}
```

### Collection: `compras`
```json
{
  "id": "doc_id_auto",
  "cliente_id": "ref_cliente",
  "nome_cliente": "João Silva",
  "telefone": "71999999999",
  "descricao": "Mensalidade Plano Ouro",
  "forma_pagamento": "cartao",
  "parcelas": 3,
  "vencimento": "2025-01-20",
  "primeiro_pagamento": "2025-01-20",
  "valor_centavos": 19990,
  "status": "aberto",
  "created_at": "timestamp",
  "updated_at": "timestamp"
}
```

### Collection: `lembretes_enviados`
```json
{
  "id": "doc_id_auto",
  "compra_id": "ref_compra",
  "cliente_id": "ref_cliente",
  "telefone": "5571999999999",
  "mensagem": "Olá João! Este é um lembrete...",
  "tipo_mensagem": "lembrete_amigavel",
  "dias_vencimento": 3,
  "enviado_em": "2025-01-14T09:00:00Z",
  "status": "enviado",
  "response_code": "ok"
}
```

---

## 🛠️ Comandos Úteis

### Logs e Monitoramento

```bash
# Ver logs Evolution API
docker logs -f evolution-api

# Ver logs n8n
docker logs -f n8n

# Status dos containers
docker ps

# Reiniciar tudo
docker restart evolution-api n8n

# Parar tudo
docker stop evolution-api n8n

# Iniciar tudo
docker start evolution-api n8n
```

### Queries no Console (F12 no navegador)

```javascript
// Carregar queries (se não carregou automaticamente)
const script = document.createElement('script');
script.src = './exemplos-firestore-queries.js';
document.head.appendChild(script);

// Relatório completo
firebaseQueries.relatorioCompleto()

// Listar compras atrasadas
firebaseQueries.listarComprasAtrasadas()

// Exportar CSV
firebaseQueries.exportarComprasCSV()

// Ver lembretes de hoje
firebaseQueries.lembretesEnviadosHoje()

// Buscar compra
firebaseQueries.buscarComprasPorDescricao("mensalidade")
```

### API Evolution

```bash
# Token e variáveis
API_KEY="seu_token_aqui"
INSTANCE="lembretes-crm"

# Status da instância
curl http://localhost:8080/instance/fetchInstances \
  -H "apikey: $API_KEY"

# Enviar mensagem teste
curl -X POST http://localhost:8080/message/sendText/$INSTANCE \
  -H "apikey: $API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "number": "5571999999999",
    "text": "Teste de conexão! 🚀"
  }'

# Ver QR Code
curl http://localhost:8080/instance/connect/$INSTANCE \
  -H "apikey: $API_KEY"

# Desconectar WhatsApp
curl -X DELETE http://localhost:8080/instance/logout/$INSTANCE \
  -H "apikey: $API_KEY"
```

---

## 🧪 Testar Automação

### Teste Manual no n8n

1. Abra o workflow no n8n
2. Clique em **Execute Workflow** (botão play)
3. Verifique os resultados em cada nó
4. Verde ✅ = sucesso, Vermelho ❌ = erro

### Criar Compra de Teste

1. Abra o sistema CRM
2. Selecione/crie um cliente
3. Adicione uma compra com:
   - **Vencimento:** Hoje + 3 dias
   - **Status:** Aberto
   - **Valor:** Qualquer
   - **Telefone:** Seu número (para testar)
4. Execute workflow no n8n
5. Verifique se recebeu a mensagem

---

## 📈 Métricas e Relatórios

### Dashboard Firebase

1. Acesse [Firebase Console](https://console.firebase.google.com)
2. Selecione projeto **whapi-crm**
3. **Firestore Database**
4. Veja documentos criados em tempo real

### n8n Executions

1. Acesse n8n
2. Menu **Executions**
3. Veja histórico completo:
   - Quantos lembretes foram enviados
   - Horário de execução
   - Erros (se houver)

### Queries Personalizadas

No console do navegador:

```javascript
// Total de lembretes por período
async function lembretesUltimos7Dias() {
  const dataInicio = new Date();
  dataInicio.setDate(dataInicio.getDate() - 7);

  const q = query(
    collection(window.firestoreDB, 'lembretes_enviados'),
    where('enviado_em', '>=', dataInicio.toISOString())
  );

  const snapshot = await getDocs(q);
  console.log(`📊 Lembretes enviados (últimos 7 dias): ${snapshot.size}`);

  return snapshot.docs.map(d => d.data());
}

lembretesUltimos7Dias()
```

---

## 🔒 Segurança

### Firestore Rules

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /clientes/{clienteId} {
      allow read, write: if request.auth != null &&
                         resource.data.user_id == request.auth.uid;
    }

    match /compras/{compraId} {
      allow read, write: if request.auth != null;
    }

    match /lembretes_enviados/{lembreteId} {
      allow read, write: if request.auth != null;
    }
  }
}
```

### Proteger Evolution API

**Nginx Reverse Proxy:**

```nginx
location /evolution/ {
    proxy_pass http://localhost:8080/;
    proxy_http_version 1.1;
    proxy_set_header Upgrade $http_upgrade;
    proxy_set_header Connection 'upgrade';
    proxy_set_header Host $host;
    proxy_cache_bypass $http_upgrade;

    # Adicionar autenticação básica
    auth_basic "Evolution API";
    auth_basic_user_file /etc/nginx/.htpasswd;
}
```

### Backup

```bash
# Backup n8n (workflows e dados)
docker exec n8n n8n export:workflow --all --output=/tmp/backup.json
docker cp n8n:/tmp/backup.json ~/backup-n8n-$(date +%Y%m%d).json

# Backup Evolution (instâncias)
tar -czf ~/backup-evolution-$(date +%Y%m%d).tar.gz ~/evolution-api/evolution_instances/

# Backup Firebase (use o console ou gcloud)
gcloud firestore export gs://seu-bucket/backup-$(date +%Y%m%d)
```

---

## 🚨 Troubleshooting

### Problema: Mensagens não estão sendo enviadas

**Checklist:**
- [ ] WhatsApp está conectado?
  ```bash
  curl http://localhost:8080/instance/fetchInstances -H "apikey: TOKEN"
  ```
- [ ] Workflow está ativo no n8n?
- [ ] Há compras que atendem as regras de envio?
- [ ] Telefones estão no formato correto? (5571999999999)

### Problema: "Permission denied" no Firestore

**Solução:**
1. Verifique regras do Firestore
2. Certifique-se de estar logado no sistema
3. Verifique se Service Account tem permissões

### Problema: Evolution API desconectou

**Solução:**
```bash
# Reconectar
curl http://localhost:8080/instance/connect/lembretes-crm \
  -H "apikey: SEU_TOKEN"

# Ou reiniciar
docker restart evolution-api
```

### Problema: n8n não executa automaticamente

**Solução:**
1. Verifique se workflow está **Active**
2. Veja logs:
   ```bash
   docker logs n8n --tail 50
   ```
3. Teste execução manual primeiro

---

## 📚 Documentação Completa

- **[GUIA-AUTOMACAO-WHATSAPP.md](GUIA-AUTOMACAO-WHATSAPP.md)** - Guia passo a passo completo
- **[exemplos-firestore-queries.js](exemplos-firestore-queries.js)** - Queries úteis do Firestore
- [Evolution API Docs](https://doc.evolution-api.com/)
- [n8n Documentation](https://docs.n8n.io/)
- [Firebase Firestore](https://firebase.google.com/docs/firestore)

---

## 🎯 Próximos Passos (Roadmap)

- [ ] Dashboard web de métricas
- [ ] Respostas automáticas
- [ ] Envio de boletos/PIX
- [ ] Notificações por email
- [ ] Relatórios semanais
- [ ] Integração com CRMs externos

---

## 💡 Suporte

**Problemas?**
1. Consulte [GUIA-AUTOMACAO-WHATSAPP.md](GUIA-AUTOMACAO-WHATSAPP.md)
2. Veja logs: `docker logs -f evolution-api` ou `docker logs -f n8n`
3. Teste queries no console (F12)

**Dicas:**
- Sempre teste com seu próprio número primeiro
- Use horários fora do expediente para testes
- Monitore o Firestore Console para ver dados em tempo real
- Faça backups regularmente

---

## ✅ Checklist de Configuração

- [ ] Dados migrados para Firestore
- [ ] Docker instalado no servidor
- [ ] Evolution API rodando e conectada
- [ ] n8n instalado e acessível
- [ ] Credenciais Firebase configuradas no n8n
- [ ] Credenciais Evolution API configuradas no n8n
- [ ] Workflow importado e configurado
- [ ] Teste manual executado com sucesso
- [ ] Workflow ativado (Active: ON)
- [ ] Primeira mensagem recebida com sucesso
- [ ] Monitoramento configurado

---

**🎉 Sistema 100% Funcional!**

Seus lembretes de cobrança agora são enviados automaticamente via WhatsApp todos os dias às 9h da manhã. 🚀
