import { useState, useEffect } from 'react'
import { RefreshCw, TrendingUp, TrendingDown, Activity } from 'lucide-react'
import Layout from '@/components/Layout'
import MetricCard from '@/components/MetricCard'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from 'recharts'

const Metrics = () => {
  const [metrics, setMetrics] = useState({
    total_executions: 0,
    successful_executions: 0,
    failed_executions: 0,
    success_rate: 0,
    active_workflows: 0,
    avg_execution_time: 0
  })
  
  const [executionTrends, setExecutionTrends] = useState([])
  const [workflowMetrics, setWorkflowMetrics] = useState([])
  const [loading, setLoading] = useState(true)
  const [timeRange, setTimeRange] = useState('7')

  useEffect(() => {
    fetchMetrics()
  }, [timeRange])

  const fetchMetrics = async () => {
    try {
      setLoading(true)
      
      // Buscar métricas gerais
      const dashboardResponse = await fetch('/api/metrics/dashboard')
      if (dashboardResponse.ok) {
        const dashboardData = await dashboardResponse.json()
        if (dashboardData.success) {
          setMetrics(dashboardData.data)
        }
      }

      // Buscar tendências de execução
      const trendsResponse = await fetch(`/api/metrics/executions?days=${timeRange}`)
      if (trendsResponse.ok) {
        const trendsData = await trendsResponse.json()
        if (trendsData.success) {
          setExecutionTrends(trendsData.data)
        }
      }

      // Buscar métricas por workflow
      const workflowResponse = await fetch('/api/metrics/workflows')
      if (workflowResponse.ok) {
        const workflowData = await workflowResponse.json()
        if (workflowData.success) {
          setWorkflowMetrics(workflowData.data)
        }
      }
    } catch (error) {
      console.error('Erro ao buscar métricas:', error)
    } finally {
      setLoading(false)
    }
  }

  const syncMetrics = async () => {
    try {
      const response = await fetch('/api/metrics/sync', { method: 'POST' })
      if (response.ok) {
        fetchMetrics()
      }
    } catch (error) {
      console.error('Erro ao sincronizar métricas:', error)
    }
  }

  // Dados para o gráfico de pizza
  const pieData = [
    { name: 'Sucessos', value: metrics.successful_executions, color: '#10B981' },
    { name: 'Falhas', value: metrics.failed_executions, color: '#EF4444' }
  ]

  if (loading) {
    return (
      <Layout currentPage="metrics">
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        </div>
      </Layout>
    )
  }

  return (
    <Layout currentPage="metrics">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Métricas</h1>
            <p className="text-gray-600">Acompanhe o desempenho dos seus workflows</p>
          </div>
          <div className="flex space-x-2">
            <Select value={timeRange} onValueChange={setTimeRange}>
              <SelectTrigger className="w-32">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="7">7 dias</SelectItem>
                <SelectItem value="14">14 dias</SelectItem>
                <SelectItem value="30">30 dias</SelectItem>
              </SelectContent>
            </Select>
            <Button onClick={syncMetrics} variant="outline">
              <RefreshCw className="mr-2 h-4 w-4" />
              Sincronizar
            </Button>
          </div>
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
            icon={TrendingUp}
            color="green"
          />
          <MetricCard
            title="Taxa de Falha"
            value={`${(100 - metrics.success_rate).toFixed(1)}%`}
            subtitle={`${metrics.failed_executions} falhas`}
            icon={TrendingDown}
            color="red"
          />
          <MetricCard
            title="Tempo Médio"
            value={`${metrics.avg_execution_time}s`}
            subtitle="Tempo de execução"
            icon={Activity}
            color="purple"
          />
        </div>

        {/* Gráficos */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Tendências de execução */}
          <Card>
            <CardHeader>
              <CardTitle>Tendências de Execução</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={executionTrends}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip />
                  <Line 
                    type="monotone" 
                    dataKey="total" 
                    stroke="#2563EB" 
                    strokeWidth={2}
                    name="Total"
                  />
                  <Line 
                    type="monotone" 
                    dataKey="success" 
                    stroke="#10B981" 
                    strokeWidth={2}
                    name="Sucessos"
                  />
                  <Line 
                    type="monotone" 
                    dataKey="error" 
                    stroke="#EF4444" 
                    strokeWidth={2}
                    name="Falhas"
                  />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Distribuição de status */}
          <Card>
            <CardHeader>
              <CardTitle>Distribuição de Status</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        {/* Performance por workflow */}
        <Card>
          <CardHeader>
            <CardTitle>Performance por Workflow</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={400}>
              <BarChart data={workflowMetrics}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="workflow_name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="success_rate" fill="#10B981" name="Taxa de Sucesso %" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Tabela de workflows */}
        <Card>
          <CardHeader>
            <CardTitle>Detalhes por Workflow</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b">
                    <th className="text-left py-2">Workflow</th>
                    <th className="text-left py-2">Status</th>
                    <th className="text-right py-2">Execuções</th>
                    <th className="text-right py-2">Sucessos</th>
                    <th className="text-right py-2">Falhas</th>
                    <th className="text-right py-2">Taxa de Sucesso</th>
                    <th className="text-right py-2">Tempo Médio</th>
                  </tr>
                </thead>
                <tbody>
                  {workflowMetrics.map((workflow) => (
                    <tr key={workflow.workflow_id} className="border-b">
                      <td className="py-2 font-medium">{workflow.workflow_name}</td>
                      <td className="py-2">
                        <span className={`px-2 py-1 rounded-full text-xs ${
                          workflow.is_active 
                            ? 'bg-green-100 text-green-800' 
                            : 'bg-gray-100 text-gray-800'
                        }`}>
                          {workflow.is_active ? 'Ativo' : 'Inativo'}
                        </span>
                      </td>
                      <td className="text-right py-2">{workflow.total_executions}</td>
                      <td className="text-right py-2 text-green-600">{workflow.successful_executions}</td>
                      <td className="text-right py-2 text-red-600">{workflow.failed_executions}</td>
                      <td className="text-right py-2">{workflow.success_rate}%</td>
                      <td className="text-right py-2">{workflow.avg_execution_time}s</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {workflowMetrics.length === 0 && (
                <div className="text-center py-8 text-gray-500">
                  Nenhum dado de métrica disponível
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </Layout>
  )
}

export default Metrics

