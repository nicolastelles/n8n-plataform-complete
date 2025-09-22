import requests
import os
from typing import Dict, List, Optional

class N8nClient:
    def __init__(self, base_url: str = None, api_key: str = None):
        self.base_url = base_url or os.getenv('N8N_BASE_URL', 'http://localhost:5678')
        self.api_key = api_key or os.getenv('N8N_API_KEY')
        self.headers = {
            'X-N8N-API-KEY': self.api_key,
            'Content-Type': 'application/json'
        }
    
    def _make_request(self, method: str, endpoint: str, data: Dict = None) -> Dict:
        """Faz uma requisição para a API do n8n"""
        url = f"{self.base_url}/api/v1{endpoint}"
        
        try:
            response = requests.request(
                method=method,
                url=url,
                headers=self.headers,
                json=data,
                timeout=30
            )
            response.raise_for_status()
            return response.json()
        except requests.exceptions.RequestException as e:
            raise Exception(f"Erro na comunicação com n8n: {str(e)}")
    
    # Métodos para Workflows
    def get_workflows(self, active: Optional[bool] = None) -> List[Dict]:
        """Obtém todos os workflows"""
        endpoint = "/workflows"
        if active is not None:
            endpoint += f"?active={str(active).lower()}"
        
        response = self._make_request('GET', endpoint)
        return response.get('data', [])
    
    def get_workflow(self, workflow_id: str) -> Dict:
        """Obtém um workflow específico"""
        endpoint = f"/workflows/{workflow_id}"
        return self._make_request('GET', endpoint)
    
    def activate_workflow(self, workflow_id: str) -> Dict:
        """Ativa um workflow"""
        endpoint = f"/workflows/{workflow_id}/activate"
        return self._make_request('POST', endpoint)
    
    def deactivate_workflow(self, workflow_id: str) -> Dict:
        """Desativa um workflow"""
        endpoint = f"/workflows/{workflow_id}/deactivate"
        return self._make_request('POST', endpoint)
    
    def update_workflow(self, workflow_id: str, workflow_data: Dict) -> Dict:
        """Atualiza um workflow"""
        endpoint = f"/workflows/{workflow_id}"
        return self._make_request('PUT', endpoint, workflow_data)
    
    # Métodos para Credenciais
    def get_credentials(self) -> List[Dict]:
        """Obtém todas as credenciais"""
        endpoint = "/credentials"
        response = self._make_request('GET', endpoint)
        return response.get('data', [])
    
    def get_credential(self, credential_id: str) -> Dict:
        """Obtém uma credencial específica"""
        endpoint = f"/credentials/{credential_id}"
        return self._make_request('GET', endpoint)
    
    def create_credential(self, credential_data: Dict) -> Dict:
        """Cria uma nova credencial"""
        endpoint = "/credentials"
        return self._make_request('POST', endpoint, credential_data)
    
    def update_credential(self, credential_id: str, credential_data: Dict) -> Dict:
        """Atualiza uma credencial"""
        endpoint = f"/credentials/{credential_id}"
        return self._make_request('PUT', endpoint, credential_data)
    
    def delete_credential(self, credential_id: str) -> Dict:
        """Deleta uma credencial"""
        endpoint = f"/credentials/{credential_id}"
        return self._make_request('DELETE', endpoint)
    
    # Métodos para Execuções
    def get_executions(self, workflow_id: str = None, limit: int = 100) -> List[Dict]:
        """Obtém execuções"""
        endpoint = "/executions"
        params = []
        
        if workflow_id:
            params.append(f"workflowId={workflow_id}")
        if limit:
            params.append(f"limit={limit}")
        
        if params:
            endpoint += "?" + "&".join(params)
        
        response = self._make_request('GET', endpoint)
        return response.get('data', [])
    
    def get_execution(self, execution_id: str) -> Dict:
        """Obtém uma execução específica"""
        endpoint = f"/executions/{execution_id}"
        return self._make_request('GET', endpoint)
    
    def stop_execution(self, execution_id: str) -> Dict:
        """Para uma execução"""
        endpoint = f"/executions/{execution_id}/stop"
        return self._make_request('POST', endpoint)

