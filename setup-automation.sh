#!/bin/bash

# Script de Configuração Automática
# Automação de Lembretes WhatsApp - CRM

set -e

echo "============================================"
echo "  🤖 Setup: Automação Lembretes WhatsApp"
echo "============================================"
echo ""

# Cores
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Função para imprimir mensagens coloridas
print_success() {
    echo -e "${GREEN}✅ $1${NC}"
}

print_error() {
    echo -e "${RED}❌ $1${NC}"
}

print_info() {
    echo -e "${YELLOW}ℹ️  $1${NC}"
}

# Verificar se Docker está instalado
check_docker() {
    if ! command -v docker &> /dev/null; then
        print_error "Docker não está instalado!"
        echo ""
        echo "Instalando Docker..."
        curl -fsSL https://get.docker.com -o get-docker.sh
        sh get-docker.sh
        usermod -aG docker $USER
        print_success "Docker instalado! Faça logout e login novamente."
        exit 0
    else
        print_success "Docker está instalado ($(docker --version))"
    fi
}

# Gerar token seguro
generate_token() {
    if command -v openssl &> /dev/null; then
        openssl rand -hex 32
    else
        cat /dev/urandom | tr -dc 'a-zA-Z0-9' | fold -w 64 | head -n 1
    fi
}

# Configurar Evolution API
setup_evolution() {
    echo ""
    echo "============================================"
    echo "  📱 Configurando Evolution API"
    echo "============================================"

    # Criar diretório
    mkdir -p ~/evolution-api
    cd ~/evolution-api

    # Gerar token
    if [ -z "$EVOLUTION_TOKEN" ]; then
        EVOLUTION_TOKEN=$(generate_token)
        print_info "Token gerado: $EVOLUTION_TOKEN"
        echo "$EVOLUTION_TOKEN" > .evolution_token
    fi

    # Criar docker-compose.yml
    cat > docker-compose.yml << EOF
version: '3.8'

services:
  evolution-api:
    image: atendai/evolution-api:latest
    container_name: evolution-api
    restart: always
    ports:
      - "8080:8080"
    environment:
      - AUTHENTICATION_API_KEY=${EVOLUTION_TOKEN}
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

    # Subir container
    print_info "Iniciando Evolution API..."
    docker-compose up -d

    # Aguardar inicialização
    sleep 5

    # Verificar status
    if docker ps | grep -q evolution-api; then
        print_success "Evolution API está rodando!"
    else
        print_error "Erro ao iniciar Evolution API"
        docker logs evolution-api --tail 20
        exit 1
    fi

    # Criar instância WhatsApp
    print_info "Criando instância WhatsApp..."

    RESPONSE=$(curl -s -X POST http://localhost:8080/instance/create \
      -H "apikey: $EVOLUTION_TOKEN" \
      -H "Content-Type: application/json" \
      -d '{
        "instanceName": "lembretes-crm",
        "qrcode": true,
        "integration": "WHATSAPP-BAILEYS"
      }')

    if echo "$RESPONSE" | grep -q "instance"; then
        print_success "Instância criada!"
    else
        print_error "Erro ao criar instância"
        echo "$RESPONSE"
        exit 1
    fi

    # Salvar configurações
    cat > .evolution_config << EOF
EVOLUTION_API_KEY=${EVOLUTION_TOKEN}
EVOLUTION_URL=http://localhost:8080
INSTANCE_NAME=lembretes-crm
EOF

    print_success "Evolution API configurada!"
    echo ""
    print_info "⚠️  IMPORTANTE: Salve este token em local seguro:"
    echo ""
    echo "    $EVOLUTION_TOKEN"
    echo ""
    print_info "Para conectar WhatsApp, acesse:"
    echo "    http://$(hostname -I | awk '{print $1}'):8080/instance/qrcode/lembretes-crm"
}

# Configurar n8n
setup_n8n() {
    echo ""
    echo "============================================"
    echo "  ⚙️  Configurando n8n"
    echo "============================================"

    # Criar diretório
    mkdir -p ~/n8n-data

    # Obter IP do servidor
    SERVER_IP=$(hostname -I | awk '{print $1}')

    print_info "Iniciando n8n..."

    docker run -d --restart always \
      --name n8n \
      -p 5678:5678 \
      -e N8N_HOST="$SERVER_IP" \
      -e N8N_PORT=5678 \
      -e N8N_PROTOCOL=http \
      -e WEBHOOK_URL="http://$SERVER_IP" \
      -e GENERIC_TIMEZONE="America/Bahia" \
      -v ~/n8n-data:/home/node/.n8n \
      n8nio/n8n

    # Aguardar inicialização
    sleep 10

    # Verificar status
    if docker ps | grep -q n8n; then
        print_success "n8n está rodando!"
    else
        print_error "Erro ao iniciar n8n"
        docker logs n8n --tail 20
        exit 1
    fi

    print_success "n8n configurado!"
    echo ""
    print_info "Acesse n8n em:"
    echo "    http://$SERVER_IP:5678"
}

# Testar conexões
test_connections() {
    echo ""
    echo "============================================"
    echo "  🧪 Testando Conexões"
    echo "============================================"

    # Carregar token
    if [ -f ~/evolution-api/.evolution_config ]; then
        source ~/evolution-api/.evolution_config
    else
        print_error "Arquivo de configuração não encontrado"
        return 1
    fi

    # Testar Evolution API
    print_info "Testando Evolution API..."
    RESPONSE=$(curl -s http://localhost:8080/instance/fetchInstances \
      -H "apikey: $EVOLUTION_API_KEY")

    if echo "$RESPONSE" | grep -q "lembretes-crm"; then
        print_success "Evolution API: OK"
    else
        print_error "Evolution API: ERRO"
        echo "$RESPONSE"
    fi

    # Testar n8n
    print_info "Testando n8n..."
    if curl -s http://localhost:5678 > /dev/null; then
        print_success "n8n: OK"
    else
        print_error "n8n: ERRO"
    fi
}

# Mostrar resumo
show_summary() {
    echo ""
    echo "============================================"
    echo "  ✅ Instalação Concluída!"
    echo "============================================"
    echo ""

    SERVER_IP=$(hostname -I | awk '{print $1}')

    if [ -f ~/evolution-api/.evolution_config ]; then
        source ~/evolution-api/.evolution_config
    fi

    echo "📱 Evolution API"
    echo "   URL: http://$SERVER_IP:8080"
    echo "   Token: $EVOLUTION_API_KEY"
    echo "   QR Code: http://$SERVER_IP:8080/instance/qrcode/lembretes-crm"
    echo ""

    echo "⚙️  n8n"
    echo "   URL: http://$SERVER_IP:5678"
    echo ""

    echo "📋 Próximos Passos:"
    echo "   1. Conecte WhatsApp escaneando o QR Code"
    echo "   2. Acesse n8n e crie conta de administrador"
    echo "   3. Configure credenciais Firebase no n8n"
    echo "   4. Importe o workflow (n8n-workflow-lembretes-whatsapp.json)"
    echo "   5. Ative o workflow"
    echo ""

    echo "📚 Documentação completa: GUIA-AUTOMACAO-WHATSAPP.md"
    echo ""

    echo "🔧 Comandos Úteis:"
    echo "   Ver logs Evolution: docker logs -f evolution-api"
    echo "   Ver logs n8n: docker logs -f n8n"
    echo "   Reiniciar tudo: docker restart evolution-api n8n"
    echo ""
}

# Menu principal
main() {
    echo ""
    echo "O que você deseja fazer?"
    echo ""
    echo "1) Instalar tudo (Evolution API + n8n)"
    echo "2) Instalar apenas Evolution API"
    echo "3) Instalar apenas n8n"
    echo "4) Testar conexões"
    echo "5) Ver resumo de configuração"
    echo "6) Sair"
    echo ""
    read -p "Escolha uma opção [1-6]: " choice

    case $choice in
        1)
            check_docker
            setup_evolution
            setup_n8n
            test_connections
            show_summary
            ;;
        2)
            check_docker
            setup_evolution
            ;;
        3)
            check_docker
            setup_n8n
            ;;
        4)
            test_connections
            ;;
        5)
            show_summary
            ;;
        6)
            echo "Saindo..."
            exit 0
            ;;
        *)
            print_error "Opção inválida!"
            main
            ;;
    esac
}

# Executar
main
