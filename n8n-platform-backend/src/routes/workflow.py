from flask import Blueprint, request, jsonify
from src.models.user import db
from src.models.workflow import Workflow, WorkflowVariable
from src.services.n8n_client import N8nClient
from datetime import datetime

workflow_bp = Blueprint('workflow', __name__)
n8n_client = N8nClient()

@workflow_bp.route('/workflows', methods=['GET'])
def get_workflows():
    """Obtém todos os workflows"""
    try:
        # Buscar workflows do n8n
        n8n_workflows = n8n_client.get_workflows()
        
        # Sincronizar com banco local
        for n8n_workflow in n8n_workflows:
            workflow = Workflow.query.get(n8n_workflow['id'])
            if not workflow:
                workflow = Workflow(
                    id=n8n_workflow['id'],
                    name=n8n_workflow['name'],
                    description=n8n_workflow.get('description', ''),
                    is_active=n8n_workflow.get('active', False)
                )
                db.session.add(workflow)
            else:
                workflow.name = n8n_workflow['name']
                workflow.description = n8n_workflow.get('description', '')
                workflow.is_active = n8n_workflow.get('active', False)
                workflow.updated_at = datetime.utcnow()
        
        db.session.commit()
        
        # Retornar workflows do banco local
        workflows = Workflow.query.all()
        return jsonify({
            'success': True,
            'data': [workflow.to_dict() for workflow in workflows]
        })
        
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

@workflow_bp.route('/workflows/<workflow_id>', methods=['GET'])
def get_workflow(workflow_id):
    """Obtém um workflow específico"""
    try:
        workflow = Workflow.query.get_or_404(workflow_id)
        return jsonify({
            'success': True,
            'data': workflow.to_dict()
        })
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

@workflow_bp.route('/workflows/<workflow_id>/activate', methods=['POST'])
def activate_workflow(workflow_id):
    """Ativa um workflow"""
    try:
        # Ativar no n8n
        n8n_client.activate_workflow(workflow_id)
        
        # Atualizar no banco local
        workflow = Workflow.query.get_or_404(workflow_id)
        workflow.is_active = True
        workflow.updated_at = datetime.utcnow()
        db.session.commit()
        
        return jsonify({
            'success': True,
            'message': 'Workflow ativado com sucesso'
        })
        
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

@workflow_bp.route('/workflows/<workflow_id>/deactivate', methods=['POST'])
def deactivate_workflow(workflow_id):
    """Desativa um workflow"""
    try:
        # Desativar no n8n
        n8n_client.deactivate_workflow(workflow_id)
        
        # Atualizar no banco local
        workflow = Workflow.query.get_or_404(workflow_id)
        workflow.is_active = False
        workflow.updated_at = datetime.utcnow()
        db.session.commit()
        
        return jsonify({
            'success': True,
            'message': 'Workflow desativado com sucesso'
        })
        
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

@workflow_bp.route('/workflows/<workflow_id>/variables', methods=['GET'])
def get_workflow_variables(workflow_id):
    """Obtém as variáveis de um workflow"""
    try:
        workflow = Workflow.query.get_or_404(workflow_id)
        variables = WorkflowVariable.query.filter_by(workflow_id=workflow_id).all()
        
        return jsonify({
            'success': True,
            'data': [variable.to_dict() for variable in variables]
        })
        
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

@workflow_bp.route('/workflows/<workflow_id>/variables', methods=['POST'])
def create_workflow_variable(workflow_id):
    """Cria uma nova variável para um workflow"""
    try:
        data = request.get_json()
        
        # Verificar se o workflow existe
        workflow = Workflow.query.get_or_404(workflow_id)
        
        # Criar nova variável
        variable = WorkflowVariable(
            workflow_id=workflow_id,
            key=data['key'],
            value=data.get('value', ''),
            variable_type=data.get('variable_type', 'string'),
            description=data.get('description', '')
        )
        
        db.session.add(variable)
        db.session.commit()
        
        return jsonify({
            'success': True,
            'data': variable.to_dict()
        }), 201
        
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

@workflow_bp.route('/workflows/<workflow_id>/variables/<int:variable_id>', methods=['PUT'])
def update_workflow_variable(workflow_id, variable_id):
    """Atualiza uma variável de workflow"""
    try:
        data = request.get_json()
        
        variable = WorkflowVariable.query.filter_by(
            id=variable_id,
            workflow_id=workflow_id
        ).first_or_404()
        
        # Atualizar campos
        if 'key' in data:
            variable.key = data['key']
        if 'value' in data:
            variable.value = data['value']
        if 'variable_type' in data:
            variable.variable_type = data['variable_type']
        if 'description' in data:
            variable.description = data['description']
        
        variable.updated_at = datetime.utcnow()
        db.session.commit()
        
        return jsonify({
            'success': True,
            'data': variable.to_dict()
        })
        
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

@workflow_bp.route('/workflows/<workflow_id>/variables/<int:variable_id>', methods=['DELETE'])
def delete_workflow_variable(workflow_id, variable_id):
    """Deleta uma variável de workflow"""
    try:
        variable = WorkflowVariable.query.filter_by(
            id=variable_id,
            workflow_id=workflow_id
        ).first_or_404()
        
        db.session.delete(variable)
        db.session.commit()
        
        return jsonify({
            'success': True,
            'message': 'Variável deletada com sucesso'
        })
        
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

