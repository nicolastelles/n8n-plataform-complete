from flask import Blueprint, request, jsonify
from src.models.user import db
from src.models.execution import Execution
from src.models.workflow import Workflow
from src.services.n8n_client import N8nClient
from datetime import datetime, timedelta
from sqlalchemy import func, and_

metrics_bp = Blueprint('metrics', __name__)
n8n_client = N8nClient()

@metrics_bp.route('/metrics/dashboard', methods=['GET'])
def get_dashboard_metrics():
    """Obtém métricas principais para o dashboard"""
    try:
        # Sincronizar execuções do n8n
        sync_executions()
        
        # Calcular métricas
        total_executions = Execution.query.count()
        successful_executions = Execution.query.filter_by(status='success').count()
        failed_executions = Execution.query.filter_by(status='error').count()
        active_workflows = Workflow.query.filter_by(is_active=True).count()
        
        # Taxa de sucesso
        success_rate = (successful_executions / total_executions * 100) if total_executions > 0 else 0
        
        # Tempo médio de execução
        avg_execution_time = db.session.query(func.avg(Execution.execution_time)).filter(
            Execution.execution_time.isnot(None)
        ).scalar() or 0
        
        # Execuções nas últimas 24 horas
        yesterday = datetime.utcnow() - timedelta(days=1)
        recent_executions = Execution.query.filter(
            Execution.created_at >= yesterday
        ).count()
        
        return jsonify({
            'success': True,
            'data': {
                'total_executions': total_executions,
                'successful_executions': successful_executions,
                'failed_executions': failed_executions,
                'success_rate': round(success_rate, 2),
                'active_workflows': active_workflows,
                'avg_execution_time': round(avg_execution_time, 2) if avg_execution_time else 0,
                'recent_executions': recent_executions
            }
        })
        
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

@metrics_bp.route('/metrics/executions', methods=['GET'])
def get_execution_metrics():
    """Obtém métricas detalhadas de execuções"""
    try:
        # Parâmetros de filtro
        workflow_id = request.args.get('workflow_id')
        days = int(request.args.get('days', 7))
        
        # Data de início
        start_date = datetime.utcnow() - timedelta(days=days)
        
        # Query base
        query = Execution.query.filter(Execution.created_at >= start_date)
        
        if workflow_id:
            query = query.filter_by(workflow_id=workflow_id)
        
        executions = query.all()
        
        # Agrupar por data
        daily_stats = {}
        for execution in executions:
            date_key = execution.created_at.date().isoformat()
            
            if date_key not in daily_stats:
                daily_stats[date_key] = {
                    'date': date_key,
                    'total': 0,
                    'success': 0,
                    'error': 0,
                    'avg_time': 0
                }
            
            daily_stats[date_key]['total'] += 1
            
            if execution.status == 'success':
                daily_stats[date_key]['success'] += 1
            elif execution.status == 'error':
                daily_stats[date_key]['error'] += 1
        
        # Calcular tempo médio por dia
        for date_key in daily_stats:
            day_executions = [e for e in executions if e.created_at.date().isoformat() == date_key and e.execution_time]
            if day_executions:
                avg_time = sum(e.execution_time for e in day_executions) / len(day_executions)
                daily_stats[date_key]['avg_time'] = round(avg_time, 2)
        
        return jsonify({
            'success': True,
            'data': list(daily_stats.values())
        })
        
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

@metrics_bp.route('/metrics/workflows', methods=['GET'])
def get_workflow_metrics():
    """Obtém métricas por workflow"""
    try:
        # Sincronizar execuções
        sync_executions()
        
        # Obter estatísticas por workflow
        workflow_stats = db.session.query(
            Workflow.id,
            Workflow.name,
            Workflow.is_active,
            func.count(Execution.id).label('total_executions'),
            func.sum(func.case([(Execution.status == 'success', 1)], else_=0)).label('successful_executions'),
            func.sum(func.case([(Execution.status == 'error', 1)], else_=0)).label('failed_executions'),
            func.avg(Execution.execution_time).label('avg_execution_time')
        ).outerjoin(Execution).group_by(Workflow.id).all()
        
        result = []
        for stat in workflow_stats:
            total = stat.total_executions or 0
            success = stat.successful_executions or 0
            failed = stat.failed_executions or 0
            success_rate = (success / total * 100) if total > 0 else 0
            
            result.append({
                'workflow_id': stat.id,
                'workflow_name': stat.name,
                'is_active': stat.is_active,
                'total_executions': total,
                'successful_executions': success,
                'failed_executions': failed,
                'success_rate': round(success_rate, 2),
                'avg_execution_time': round(stat.avg_execution_time, 2) if stat.avg_execution_time else 0
            })
        
        return jsonify({
            'success': True,
            'data': result
        })
        
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

@metrics_bp.route('/metrics/sync', methods=['POST'])
def sync_metrics():
    """Sincroniza métricas com o n8n"""
    try:
        sync_executions()
        
        return jsonify({
            'success': True,
            'message': 'Métricas sincronizadas com sucesso'
        })
        
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

def sync_executions():
    """Sincroniza execuções do n8n com o banco local"""
    try:
        # Buscar execuções do n8n
        n8n_executions = n8n_client.get_executions(limit=1000)
        
        for n8n_execution in n8n_executions:
            execution = Execution.query.get(n8n_execution['id'])
            
            if not execution:
                # Calcular tempo de execução
                execution_time = None
                if n8n_execution.get('startedAt') and n8n_execution.get('stoppedAt'):
                    started = datetime.fromisoformat(n8n_execution['startedAt'].replace('Z', '+00:00'))
                    stopped = datetime.fromisoformat(n8n_execution['stoppedAt'].replace('Z', '+00:00'))
                    execution_time = (stopped - started).total_seconds()
                
                execution = Execution(
                    id=n8n_execution['id'],
                    workflow_id=n8n_execution['workflowId'],
                    status=n8n_execution.get('status', 'unknown'),
                    started_at=datetime.fromisoformat(n8n_execution['startedAt'].replace('Z', '+00:00')) if n8n_execution.get('startedAt') else None,
                    finished_at=datetime.fromisoformat(n8n_execution['stoppedAt'].replace('Z', '+00:00')) if n8n_execution.get('stoppedAt') else None,
                    execution_time=execution_time,
                    error_message=n8n_execution.get('error', {}).get('message') if n8n_execution.get('error') else None
                )
                
                db.session.add(execution)
        
        db.session.commit()
        
    except Exception as e:
        print(f"Erro ao sincronizar execuções: {str(e)}")
        raise

