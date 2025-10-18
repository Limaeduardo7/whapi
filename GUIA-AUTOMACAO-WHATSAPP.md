# 🤖 Guia Completo: Automação de Lembretes WhatsApp

## 📋 Índice
1. [Pré-requisitos](#pré-requisitos)
2. [Configurar Firebase Firestore](#1-configurar-firebase-firestore)
3. [Instalar Evolution API](#2-instalar-evolution-api)
4. [Instalar n8n](#3-instalar-n8n)
5. [Configurar Credenciais no n8n](#4-configurar-credenciais-no-n8n)
6. [Importar Workflow](#5-importar-workflow)
7. [Testar Automação](#6-testar-automação)
8. [Monitoramento](#7-monitoramento)

---

## Pré-requisitos

- ✅ Servidor Hostinger com acesso SSH
- ✅ Docker instalado
- ✅ Conta Firebase (projeto whapi-crm)
- ✅ Número de WhatsApp para conectar
- ✅ Dados migrados para Firestore (botão "Migrar para Cloud")

---

## 1. Configurar Firebase Firestore

### 1.1 - Obter Service Account Key

1. Acesse [Firebase Console](https://console.firebase.google.com)
2. Selecione projeto **whapi-crm**
3. ⚙️ Settings > **Project Settings** > **Service Accounts**
4. Clique em **Generate New Private Key**
5. Salve o arquivo JSON (ex: `whapi-crm-firebase.json`)

### 1.2 - Configurar Regras de Segurança

No Firebase Console:
1. Vá em **Firestore Database** > **Rules**
2. Cole estas regras:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {

    // Clientes - apenas o dono pode ler/escrever
    match /clientes/{clienteId} {
      allow read, write: if request.auth != null &&
                         resource.data.user_id == request.auth.uid;
      allow create: if request.auth != null;
    }

    // Compras - usuários autenticados
    match /compras/{compraId} {
      allow read, write: if request.auth != null;
    }

    // Lembretes enviados - apenas leitura/escrita autenticada
    match /lembretes_enviados/{lembreteId} {
      allow read, write: if request.auth != null;
    }
  }
}
```

3. Clique em **Publish**

### 1.3 - Criar Índices (Opcional, mas recomendado)

No Firestore Console:
1. Vá em **Indexes**
2. Crie índice composto:
   - Collection: `compras`
   - Campos: `status` (Ascending), `vencimento` (Ascending)

---

## 2. Instalar Evolution API

### 2.1 - Conectar ao Servidor Hostinger

```bash
ssh seu-usuario@seu-servidor.hostinger.com
```

### 2.2 - Instalar Docker (se ainda não tiver)

```bash
# Verificar se Docker está instalado
docker --version

# Se não estiver, instalar:
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh
sudo usermod -aG docker $USER
```

**⚠️ Faça logout e login novamente após instalar**

### 2.3 - Criar Evolution API

```bash
# Criar diretório
mkdir -p ~/evolution-api
cd ~/evolution-api

# Criar docker-compose.yml
cat > docker-compose.yml << 'EOF'
version: '3.8'

services:
  evolution-api:
    image: atendai/evolution-api:latest
    container_name: evolution-api
    restart: always
    ports:
      - "8080:8080"
    environment:
      - AUTHENTICATION_API_KEY=MUDE_ESTE_TOKEN_12345_SEGURO
      - SERVER_PORT=8080
      - LOG_LEVEL=ERROR
      - DEL_INSTANCE=false
    volumes:
      - ./evolution_instances:/evolution/instances
      - ./evolution_store:/evolution/store
    networks:
      - evolution_network

networks:
  evolution_network:
    driver: bridge
EOF

# Subir o container
docker-compose up -d

# Ver logs
docker logs -f evolution-api
```

**⚠️ IMPORTANTE: Substitua `MUDE_ESTE_TOKEN_12345_SEGURO` por uma senha forte!**

Gerar token seguro:
```bash
openssl rand -hex 32
```

### 2.4 - Criar Instância WhatsApp

```bash
# Definir variáveis
API_KEY="SEU_TOKEN_AQUI"
INSTANCE_NAME="lembretes-crm"

# Criar instância
curl -X POST http://localhost:8080/instance/create \
  -H "apikey: $API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "instanceName": "'$INSTANCE_NAME'",
    "qrcode": true,
    "integration": "WHATSAPP-BAILEYS"
  }'
```

### 2.5 - Conectar WhatsApp (Escanear QR Code)

**Opção 1: Via API (mostra QR Code em base64)**
```bash
curl http://localhost:8080/instance/connect/$INSTANCE_NAME \
  -H "apikey: $API_KEY"
```

**Opção 2: Via navegador (mais fácil)**
```
http://seu-servidor:8080/instance/qrcode/$INSTANCE_NAME
```

1. Abra WhatsApp no celular
2. Vá em **Configurações** > **Aparelhos conectados**
3. Clique em **Conectar um aparelho**
4. Escaneie o QR Code

### 2.6 - Verificar Status

```bash
# Ver instâncias conectadas
curl http://localhost:8080/instance/fetchInstances \
  -H "apikey: $API_KEY"

# Testar envio (substitua o número)
curl -X POST http://localhost:8080/message/sendText/$INSTANCE_NAME \
  -H "apikey: $API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "number": "5571999999999",
    "text": "Teste de conexão Evolution API! 🚀"
  }'
```

---

## 3. Instalar n8n

### 3.1 - Instalar n8n via Docker

```bash
# Criar diretório para dados
mkdir -p ~/n8n-data

# Executar n8n
docker run -d --restart always \
  --name n8n \
  -p 5678:5678 \
  -e N8N_HOST="seu-dominio.com" \
  -e N8N_PORT=5678 \
  -e N8N_PROTOCOL=http \
  -e WEBHOOK_URL="http://seu-dominio.com" \
  -e GENERIC_TIMEZONE="America/Bahia" \
  -v ~/n8n-data:/home/node/.n8n \
  n8nio/n8n
```

### 3.2 - Acessar n8n

Abra no navegador:
```
http://seu-servidor:5678
```

**Primeiro acesso:**
1. Crie uma conta de administrador
2. Email e senha para login

---

## 4. Configurar Credenciais no n8n

### 4.1 - Adicionar Credencial Firebase

1. No n8n, vá em **Credentials** (menu lateral)
2. Clique em **Add Credential**
3. Busque por **"Google Service Account"**
4. Cole o conteúdo do arquivo JSON do Firebase
5. Nome: `Firebase WhatsApp CRM`
6. **Save**

### 4.2 - Adicionar Credencial Evolution API

1. **Add Credential** > **HTTP Header Auth**
2. Configurar:
   - **Name**: `apikey`
   - **Value**: `SEU_TOKEN_EVOLUTION_API`
3. Credential Name: `Evolution API`
4. **Save**

---

## 5. Importar Workflow

### 5.1 - Importar JSON

1. No n8n, clique em **Workflows**
2. Clique em **Import from File**
3. Selecione o arquivo: `n8n-workflow-lembretes-whatsapp.json`
4. Clique em **Import**

### 5.2 - Configurar Nós

**NÓ 1: Agendar Diariamente 9h**
- Já configurado (cron: `0 9 * * *`)
- Para testar, você pode mudar para: `*/5 * * * *` (a cada 5 minutos)

**NÓ 2: Buscar Compras Firestore**
1. Clique no nó
2. Em **Credentials**, selecione `Firebase WhatsApp CRM`
3. **Project ID**: `whapi-crm`
4. **Collection**: `compras`

**NÓ 3: Filtrar e Formatar Mensagens**
- Já configurado (não precisa alterar)

**NÓ 4: Enviar WhatsApp via Evolution API**
1. Clique no nó
2. **URL**: `http://localhost:8080/message/sendText/lembretes-crm`
   - ⚠️ Se Evolution API estiver em outro servidor, troque `localhost`
3. Em **Credentials**, selecione `Evolution API`
4. **Batch Size**: 1 (envia uma mensagem por vez)
5. **Batch Interval**: 5000ms (intervalo de 5 segundos entre mensagens)

**NÓ 5: Registrar Envio no Firestore**
1. Clique no nó
2. Em **Credentials**, selecione `Firebase WhatsApp CRM`
3. **Project ID**: `whapi-crm`
4. **Collection**: `lembretes_enviados`

### 5.3 - Salvar Workflow

Clique em **Save** no canto superior direito.

---

## 6. Testar Automação

### 6.1 - Teste Manual

1. No workflow, clique em **Execute Workflow** (botão "play" no canto inferior direito)
2. Aguarde a execução
3. Verifique os resultados em cada nó (clique neles para ver detalhes)

### 6.2 - Verificar Envios

**No Console do n8n:**
- Verde ✅ = Sucesso
- Vermelho ❌ = Erro (clique para ver detalhes)

**No WhatsApp:**
- Verifique se as mensagens foram enviadas

**No Firestore:**
```
Firestore Console > lembretes_enviados
```

### 6.3 - Criar Compra de Teste

Para testar, crie uma compra no sistema que vence em 3 dias:

1. Abra o sistema CRM
2. Crie/selecione um cliente
3. Adicione uma compra com:
   - Vencimento: data de hoje + 3 dias
   - Status: aberto
   - Valor: qualquer
4. Execute o workflow manualmente no n8n

---

## 7. Monitoramento

### 7.1 - Ativar Workflow

No n8n:
1. Abra o workflow
2. Toggle **Active** (canto superior direito) para **ON**
3. Agora executará automaticamente todos os dias às 9h

### 7.2 - Ver Histórico de Execuções

No n8n:
1. Menu **Executions**
2. Veja todas as execuções (sucesso/erro)
3. Clique em uma execução para ver detalhes

### 7.3 - Logs Evolution API

```bash
# Ver logs em tempo real
docker logs -f evolution-api

# Ver últimas 100 linhas
docker logs --tail 100 evolution-api
```

### 7.4 - Query Firestore (ver lembretes enviados)

No console do navegador (no sistema CRM):

```javascript
// Ver lembretes enviados hoje
const hoje = new Date().toISOString().split('T')[0];
const q = query(
  collection(window.firestoreDB, 'lembretes_enviados'),
  where('enviado_em', '>=', hoje)
);
const snapshot = await getDocs(q);
snapshot.docs.map(d => d.data())
```

---

## 8. Configurações Avançadas

### 8.1 - Alterar Horário de Envio

No nó **Schedule Trigger**, mude o cron expression:

```
0 9 * * *   → 9h da manhã (atual)
0 14 * * *  → 14h (2h da tarde)
0 9,14 * * * → 9h e 14h (duas vezes ao dia)
*/30 * * * * → A cada 30 minutos (teste)
```

### 8.2 - Alterar Regras de Envio

No nó **Function**, edite a linha:

```javascript
// REGRAS ATUAIS:
const deveEnviar = diffDays === 3 || diffDays === 0 || diffDays === -1;

// EXEMPLOS DE ALTERAÇÃO:
// Apenas 1 dia antes e no dia:
const deveEnviar = diffDays === 1 || diffDays === 0;

// 7 dias antes, 3 dias antes, no dia e 1 dia após:
const deveEnviar = diffDays === 7 || diffDays === 3 || diffDays === 0 || diffDays === -1;

// Todos os dias após vencimento (até 7 dias):
const deveEnviar = diffDays <= 0 && diffDays >= -7;
```

### 8.3 - Personalizar Mensagens

No nó **Function**, edite as mensagens:

```javascript
// Linha ~90 em diante
if (tipoMensagem === 'lembrete_amigavel') {
  mensagem += `🔔 Sua compra vence em breve!\\n\\n`;
}
```

### 8.4 - Limitar Envios por Compra

Para evitar spam, adicione verificação:

```javascript
// No início do loop (após linha ~15)
// Verificar se já enviou para esta compra
const querySnap = await getDocs(
  query(
    collection(db, 'lembretes_enviados'),
    where('compra_id', '==', data.id),
    where('tipo_mensagem', '==', tipoMensagem)
  )
);

if (!querySnap.empty) {
  console.log(`Já enviou ${tipoMensagem} para compra ${data.id}`);
  continue; // Pular
}
```

---

## 9. Troubleshooting

### Problema: "Firestore permission denied"

**Solução:**
1. Verifique as regras do Firestore
2. Certifique-se que o Service Account tem permissões
3. No Firebase Console > **IAM & Admin**, verifique se a conta tem role **Firebase Admin**

### Problema: "Evolution API not responding"

**Solução:**
```bash
# Verificar se está rodando
docker ps | grep evolution

# Reiniciar
docker restart evolution-api

# Ver logs de erro
docker logs evolution-api --tail 50
```

### Problema: "WhatsApp disconnected"

**Solução:**
1. Abra WhatsApp no celular
2. Vá em **Aparelhos conectados**
3. Se desconectou, escaneie QR code novamente:
```bash
curl http://localhost:8080/instance/connect/lembretes-crm \
  -H "apikey: SEU_TOKEN"
```

### Problema: "n8n workflow não executa"

**Solução:**
1. Verifique se está **Active** (toggle ON)
2. Veja logs do container:
```bash
docker logs n8n --tail 50
```
3. Teste execução manual primeiro

### Problema: "Telefone inválido"

**Solução:**
- Telefones devem estar no formato: `5571999999999`
- `55` = Brasil
- `71` = DDD
- `999999999` = número (9 dígitos para celular)

---

## 10. Backup e Segurança

### 10.1 - Backup do n8n

```bash
# Fazer backup
docker exec n8n n8n export:workflow --all --output=/home/node/backup.json
docker cp n8n:/home/node/backup.json ~/n8n-backup-$(date +%Y%m%d).json

# Restaurar
docker cp ~/n8n-backup-20250114.json n8n:/home/node/restore.json
docker exec n8n n8n import:workflow --input=/home/node/restore.json
```

### 10.2 - Proteger Evolution API

Adicione nginx como proxy reverso:

```nginx
location /evolution/ {
    proxy_pass http://localhost:8080/;
    proxy_http_version 1.1;
    proxy_set_header Upgrade $http_upgrade;
    proxy_set_header Connection 'upgrade';
    proxy_set_header Host $host;
    proxy_cache_bypass $http_upgrade;
}
```

### 10.3 - Variáveis de Ambiente

Nunca commite tokens! Use variáveis:

```bash
# Criar .env
cat > ~/evolution-api/.env << EOF
EVOLUTION_API_KEY=seu_token_super_seguro_aqui
EOF

# No docker-compose.yml
environment:
  - AUTHENTICATION_API_KEY=${EVOLUTION_API_KEY}
```

---

## 11. Próximos Passos

✅ **Implementado:**
- Migração localStorage → Firestore
- Automação de lembretes
- Integração WhatsApp

🎯 **Melhorias Futuras:**
- [ ] Dashboard de métricas (quantos lembretes enviados)
- [ ] Respostas automáticas (quando cliente confirmar pagamento)
- [ ] Envio de boletos/PIX automático
- [ ] Notificações por e-mail
- [ ] Relatórios semanais

---

## 📞 Suporte

**Documentação:**
- [Evolution API](https://doc.evolution-api.com/)
- [n8n Docs](https://docs.n8n.io/)
- [Firebase Firestore](https://firebase.google.com/docs/firestore)

**Comandos Úteis:**

```bash
# Status geral
docker ps

# Logs
docker logs -f evolution-api
docker logs -f n8n

# Reiniciar tudo
docker restart evolution-api n8n

# Parar tudo
docker stop evolution-api n8n

# Iniciar tudo
docker start evolution-api n8n
```

---

**✅ Tudo configurado! Seus lembretes serão enviados automaticamente todos os dias às 9h da manhã.**
