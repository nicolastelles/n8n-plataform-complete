from flask import Blueprint, jsonify

test_bp = Blueprint('test', __name__)

@test_bp.route('/test', methods=['GET'])
def test_api():
    """Endpoint de teste para verificar se a API está funcionando"""
    return jsonify({
        'success': True,
        'message': 'API está funcionando corretamente!',
        'version': '1.0.0'
    })

@test_bp.route('/health', methods=['GET'])
def health_check():
    """Endpoint de health check"""
    return jsonify({
        'status': 'healthy',
        'service': 'n8n-platform-backend'
    })

