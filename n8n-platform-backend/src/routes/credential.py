from flask import Blueprint, request, jsonify
from src.models.user import db
from src.models.credential import Credential
from src.services.n8n_client import N8nClient
from datetime import datetime

credential_bp = Blueprint('credential', __name__)
n8n_client = N8nClient()

@credential_bp.route('/credentials', methods=['GET'])
def get_credentials():
    """Obtém todas as credenciais"""
    try:
        # Buscar credenciais do n8n
        n8n_credentials = n8n_client.get_credentials()
        
        # Sincronizar com banco local
        for n8n_credential in n8n_credentials:
            credential = Credential.query.get(n8n_credential['id'])
            if not credential:
                credential = Credential(
                    id=n8n_credential['id'],
                    name=n8n_credential['name'],
                    credential_type=n8n_credential.get('type', 'unknown')
                )
                db.session.add(credential)
            else:
                credential.name = n8n_credential['name']
                credential.credential_type = n8n_credential.get('type', 'unknown')
                credential.updated_at = datetime.utcnow()
        
        db.session.commit()
        
        # Retornar credenciais do banco local
        credentials = Credential.query.all()
        return jsonify({
            'success': True,
            'data': [credential.to_dict() for credential in credentials]
        })
        
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

@credential_bp.route('/credentials/<credential_id>', methods=['GET'])
def get_credential(credential_id):
    """Obtém uma credencial específica"""
    try:
        credential = Credential.query.get_or_404(credential_id)
        return jsonify({
            'success': True,
            'data': credential.to_dict()
        })
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

@credential_bp.route('/credentials', methods=['POST'])
def create_credential():
    """Cria uma nova credencial"""
    try:
        data = request.get_json()
        
        # Criar credencial no n8n
        n8n_credential_data = {
            'name': data['name'],
            'type': data['credential_type'],
            'data': data.get('credential_data', {})
        }
        
        n8n_response = n8n_client.create_credential(n8n_credential_data)
        
        # Salvar no banco local
        credential = Credential(
            id=n8n_response['id'],
            name=data['name'],
            credential_type=data['credential_type']
        )
        
        db.session.add(credential)
        db.session.commit()
        
        return jsonify({
            'success': True,
            'data': credential.to_dict()
        }), 201
        
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

@credential_bp.route('/credentials/<credential_id>', methods=['PUT'])
def update_credential(credential_id):
    """Atualiza uma credencial"""
    try:
        data = request.get_json()
        
        # Atualizar no n8n
        n8n_credential_data = {
            'name': data.get('name'),
            'data': data.get('credential_data', {})
        }
        
        n8n_client.update_credential(credential_id, n8n_credential_data)
        
        # Atualizar no banco local
        credential = Credential.query.get_or_404(credential_id)
        
        if 'name' in data:
            credential.name = data['name']
        
        credential.updated_at = datetime.utcnow()
        db.session.commit()
        
        return jsonify({
            'success': True,
            'data': credential.to_dict()
        })
        
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

@credential_bp.route('/credentials/<credential_id>', methods=['DELETE'])
def delete_credential(credential_id):
    """Deleta uma credencial"""
    try:
        # Deletar do n8n
        n8n_client.delete_credential(credential_id)
        
        # Deletar do banco local
        credential = Credential.query.get_or_404(credential_id)
        db.session.delete(credential)
        db.session.commit()
        
        return jsonify({
            'success': True,
            'message': 'Credencial deletada com sucesso'
        })
        
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

@credential_bp.route('/credentials/types', methods=['GET'])
def get_credential_types():
    """Obtém os tipos de credenciais disponíveis"""
    try:
        # Lista de tipos de credenciais suportados
        credential_types = [
            {
                'type': 'google',
                'name': 'Google Account',
                'description': 'Credenciais para serviços do Google (Gmail, Sheets, Drive, etc.)',
                'icon': 'google'
            },
            {
                'type': 'evolution',
                'name': 'Evolution API',
                'description': 'Credenciais para Evolution API (WhatsApp)',
                'icon': 'whatsapp'
            },
            {
                'type': 'github',
                'name': 'GitHub',
                'description': 'Credenciais para GitHub API',
                'icon': 'github'
            },
            {
                'type': 'microsoft',
                'name': 'Microsoft',
                'description': 'Credenciais para serviços Microsoft (Outlook, Teams, etc.)',
                'icon': 'microsoft'
            },
            {
                'type': 'webhook',
                'name': 'Webhook',
                'description': 'Configuração de webhooks personalizados',
                'icon': 'webhook'
            }
        ]
        
        return jsonify({
            'success': True,
            'data': credential_types
        })
        
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

