import { useState, useEffect } from 'react'
import { Activity, CheckCircle, XCircle, Clock, Workflow } from 'lucide-react'
import Layout from '@/components/Layout'
import MetricCard from '@/components/MetricCard'
import WorkflowCard from '@/components/WorkflowCard'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

const Dashboard = () => {
  const [metrics, setMetrics] = useState({
    total_executions: 0,
    successful_executions: 0,
    failed_executions: 0,
    success_rate: 0,
    active_workflows: 0,
    avg_execution_time: 0,
    recent_executions: 0
  })
  
  const [workflows, setWorkflows] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchDashboardData()
  }, [])

  const fetchDashboardData = async () => {
    try {
      setLoading(true)
      
      // Buscar métricas do dashboard
      const metricsResponse = await fetch('/api/metrics/dashboard')
      if (metricsResponse.ok) {
        const metricsData = await metricsResponse.json()
        if (metricsData.success) {
          setMetrics(metricsData.data)
        }
      }

      // Buscar workflows
      const workflowsResponse = await fetch('/api/workflows')
      if (workflowsResponse.ok) {
        const workflowsData = await workflowsResponse.json()
        if (workflowsData.success) {
          setWorkflows(workflowsData.data.slice(0, 6)) // Mostrar apenas os primeiros 6
        }
      }
    } catch (error) {
      console.error('Erro ao buscar dados do dashboard:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleToggleWorkflow = async (workflowId, activate) => {
    try {
      const endpoint = activate ? 'activate' : 'deactivate'
      const response = await fetch(`/api/workflows/${workflowId}/${endpoint}`, {
        method: 'POST'
      })
      
      if (response.ok) {
        // Atualizar a lista de workflows
        setWorkflows(workflows.map(w => 
          w.id === workflowId ? { ...w, is_active: activate } : w
        ))
        
        // Atualizar métricas
        fetchDashboardData()
      }
    } catch (error) {
      console.error('Erro ao alterar status do workflow:', error)
    }
  }

  const handleEditWorkflow = (workflow) => {
    // Implementar navegação para edição
    console.log('Editar workflow:', workflow)
  }

  const handleDeleteWorkflow = (workflow) => {
    // Implementar confirmação e exclusão
    console.log('Excluir workflow:', workflow)
  }

  if (loading) {
    return (
      <Layout currentPage="dashboard">
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        </div>
      </Layout>
    )
  }

  return (
    <Layout currentPage="dashboard">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
            <p className="text-gray-600">Visão geral dos seus fluxos de automação</p>
          </div>
          <Button>
            <Workflow className="mr-2 h-4 w-4" />
            Novo Workflow
          </Button>
        </div>

        {/* Métricas principais */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <MetricCard
            title="Total de Execuções"
            value={metrics.total_executions.toLocaleString()}
            subtitle="Todas as execuções"
            icon={Activity}
            color="blue"
          />
          <MetricCard
            title="Taxa de Sucesso"
            value={`${metrics.success_rate}%`}
            subtitle={`${metrics.successful_executions} sucessos`}
            icon={CheckCircle}
            color="green"
          />
          <MetricCard
            title="Tempo Médio"
            value={`${metrics.avg_execution_time}s`}
            subtitle="Tempo de execução"
            icon={Clock}
            color="purple"
          />
          <MetricCard
            title="Workflows Ativos"
            value={metrics.active_workflows}
            subtitle="Em execução"
            icon={Workflow}
            color="blue"
          />
        </div>

        {/* Execuções recentes */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card className="lg:col-span-1">
            <CardHeader>
              <CardTitle>Execuções Recentes</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Últimas 24h</span>
                  <span className="text-lg font-semibold">{metrics.recent_executions}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Sucessos</span>
                  <span className="text-lg font-semibold text-green-600">
                    {metrics.successful_executions}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Falhas</span>
                  <span className="text-lg font-semibold text-red-600">
                    {metrics.failed_executions}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="lg:col-span-2">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>Workflows Recentes</CardTitle>
                <Button variant="outline" size="sm">
                  Ver Todos
                </Button>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {workflows.map((workflow) => (
                    <WorkflowCard
                      key={workflow.id}
                      workflow={workflow}
                      onToggleActive={handleToggleWorkflow}
                      onEdit={handleEditWorkflow}
                      onDelete={handleDeleteWorkflow}
                    />
                  ))}
                </div>
                {workflows.length === 0 && (
                  <div className="text-center py-8 text-gray-500">
                    Nenhum workflow encontrado
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </Layout>
  )
}

export default Dashboard

