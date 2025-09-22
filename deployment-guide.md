# Guia de Deployment - n8n Platform

## Visão Geral
Esta plataforma oferece um painel administrativo completo para gerenciar fluxos n8n, incluindo configuração de variáveis, gestão de credenciais e dashboard de métricas.

## Estrutura do Projeto

```
n8n-platform-backend/
├── src/
│   ├── models/          # Modelos do banco de dados
│   ├── routes/          # Endpoints da API
│   ├── services/        # Serviços (cliente n8n)
│   ├── static/          # Frontend buildado
│   └── main.py          # Aplicação principal
├── venv/                # Ambiente virtual Python
├── requirements.txt     # Dependências Python
└── .env                 # Configurações
```

## Pré-requisitos na VPS

1. **Python 3.11+**
2. **n8n rodando via Docker**
3. **Nginx (opcional, para proxy reverso)**

## Passos para Deployment

### 1. Preparar o Ambiente

```bash
# Atualizar sistema
sudo apt update && sudo apt upgrade -y

# Instalar Python e dependências
sudo apt install python3 python3-pip python3-venv -y

# Instalar Git (se necessário)
sudo apt install git -y
```

### 2. Clonar/Transferir o Projeto

```bash
# Criar diretório para a aplicação
sudo mkdir -p /opt/n8n-platform
sudo chown $USER:$USER /opt/n8n-platform

# Copiar arquivos do projeto para /opt/n8n-platform/
```

### 3. Configurar o Backend

```bash
cd /opt/n8n-platform

# Criar ambiente virtual
python3 -m venv venv
source venv/bin/activate

# Instalar dependências
pip install -r requirements.txt
```

### 4. Configurar Variáveis de Ambiente

```bash
# Editar arquivo .env
nano .env
```

Conteúdo do `.env`:
```
# Configurações do n8n
N8N_BASE_URL=http://localhost:5678
N8N_API_KEY=sua_chave_api_do_n8n

# Configurações do banco
DATABASE_URL=sqlite:///app.db
```

### 5. Configurar n8n para API

No seu n8n, você precisa:

1. **Gerar API Key:**
   - Acesse as configurações do n8n
   - Vá em "API Keys"
   - Gere uma nova chave
   - Copie a chave para o arquivo `.env`

2. **Habilitar API:**
   - Certifique-se que a API está habilitada no n8n
   - Por padrão, a API fica em `http://localhost:5678/api/v1`

### 6. Criar Serviço Systemd

```bash
sudo nano /etc/systemd/system/n8n-platform.service
```

Conteúdo do serviço:
```ini
[Unit]
Description=n8n Platform
After=network.target

[Service]
Type=simple
User=ubuntu
WorkingDirectory=/opt/n8n-platform
Environment=PATH=/opt/n8n-platform/venv/bin
ExecStart=/opt/n8n-platform/venv/bin/python src/main.py
Restart=always
RestartSec=10

[Install]
WantedBy=multi-user.target
```

### 7. Iniciar o Serviço

```bash
# Recarregar systemd
sudo systemctl daemon-reload

# Habilitar e iniciar o serviço
sudo systemctl enable n8n-platform
sudo systemctl start n8n-platform

# Verificar status
sudo systemctl status n8n-platform
```

### 8. Configurar Nginx (Opcional)

```bash
sudo nano /etc/nginx/sites-available/n8n-platform
```

Configuração do Nginx:
```nginx
server {
    listen 80;
    server_name seu-dominio.com;

    location / {
        proxy_pass http://127.0.0.1:5000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

```bash
# Habilitar site
sudo ln -s /etc/nginx/sites-available/n8n-platform /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```

## Funcionalidades da Plataforma

### 🎯 Dashboard Principal
- Métricas em tempo real
- Visão geral dos workflows
- Estatísticas de execução

### 📊 Gerenciamento de Workflows
- Listagem de todos os workflows
- Ativação/desativação
- Configuração de variáveis personalizadas
- Filtros e busca

### 🔑 Gestão de Credenciais
- Suporte para múltiplos tipos:
  - Google (Gmail, Sheets, Drive)
  - Evolution API (WhatsApp)
  - GitHub
  - Microsoft (Outlook, Teams)
  - Webhooks personalizados

### 📈 Dashboard de Métricas
- Gráficos de tendências
- Análise de performance
- Relatórios detalhados
- Sincronização automática

## Endpoints da API

### Workflows
- `GET /api/workflows` - Listar workflows
- `POST /api/workflows/{id}/activate` - Ativar workflow
- `POST /api/workflows/{id}/deactivate` - Desativar workflow
- `GET /api/workflows/{id}/variables` - Listar variáveis
- `POST /api/workflows/{id}/variables` - Criar variável

### Credenciais
- `GET /api/credentials` - Listar credenciais
- `POST /api/credentials` - Criar credencial
- `PUT /api/credentials/{id}` - Atualizar credencial
- `DELETE /api/credentials/{id}` - Deletar credencial

### Métricas
- `GET /api/metrics/dashboard` - Métricas do dashboard
- `GET /api/metrics/executions` - Histórico de execuções
- `GET /api/metrics/workflows` - Métricas por workflow
- `POST /api/metrics/sync` - Sincronizar com n8n

## Monitoramento

### Logs do Serviço
```bash
# Ver logs em tempo real
sudo journalctl -u n8n-platform -f

# Ver logs específicos
sudo journalctl -u n8n-platform --since "1 hour ago"
```

### Verificar Status
```bash
# Status do serviço
sudo systemctl status n8n-platform

# Testar API
curl http://localhost:5000/api/test
```

## Backup

### Banco de Dados
```bash
# Backup do SQLite
cp /opt/n8n-platform/src/database/app.db /backup/app.db.$(date +%Y%m%d)
```

### Configurações
```bash
# Backup das configurações
tar -czf /backup/n8n-platform-config.tar.gz /opt/n8n-platform/.env
```

## Troubleshooting

### Problemas Comuns

1. **Erro de conexão com n8n:**
   - Verificar se n8n está rodando
   - Confirmar URL e API key no `.env`

2. **Permissões de arquivo:**
   ```bash
   sudo chown -R ubuntu:ubuntu /opt/n8n-platform
   chmod +x /opt/n8n-platform/src/main.py
   ```

3. **Porta já em uso:**
   ```bash
   sudo lsof -i :5000
   sudo systemctl stop n8n-platform
   ```

## Atualizações

```bash
# Parar serviço
sudo systemctl stop n8n-platform

# Atualizar código
# (copiar novos arquivos)

# Atualizar dependências
source venv/bin/activate
pip install -r requirements.txt

# Reiniciar serviço
sudo systemctl start n8n-platform
```

## Segurança

1. **Firewall:**
   ```bash
   sudo ufw allow 5000/tcp  # Se não usar Nginx
   sudo ufw allow 80/tcp    # Se usar Nginx
   ```

2. **SSL/HTTPS:**
   - Use Certbot para certificados Let's Encrypt
   - Configure Nginx com SSL

3. **Backup Regular:**
   - Configure cron jobs para backup automático
   - Mantenha backups em local seguro

## Suporte

Para dúvidas ou problemas:
1. Verificar logs do sistema
2. Consultar documentação do n8n
3. Testar endpoints da API individualmente

