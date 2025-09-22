import { useState, useEffect } from 'react'
import { Plus, Search, Filter } from 'lucide-react'
import Layout from '@/components/Layout'
import WorkflowCard from '@/components/WorkflowCard'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

const Workflows = () => {
  const [workflows, setWorkflows] = useState([])
  const [filteredWorkflows, setFilteredWorkflows] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')

  useEffect(() => {
    fetchWorkflows()
  }, [])

  useEffect(() => {
    filterWorkflows()
  }, [workflows, searchTerm, statusFilter])

  const fetchWorkflows = async () => {
    try {
      setLoading(true)
      const response = await fetch('/api/workflows')
      
      if (response.ok) {
        const data = await response.json()
        if (data.success) {
          setWorkflows(data.data)
        }
      }
    } catch (error) {
      console.error('Erro ao buscar workflows:', error)
    } finally {
      setLoading(false)
    }
  }

  const filterWorkflows = () => {
    let filtered = workflows

    // Filtrar por termo de busca
    if (searchTerm) {
      filtered = filtered.filter(workflow =>
        workflow.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (workflow.description && workflow.description.toLowerCase().includes(searchTerm.toLowerCase()))
      )
    }

    // Filtrar por status
    if (statusFilter !== 'all') {
      const isActive = statusFilter === 'active'
      filtered = filtered.filter(workflow => workflow.is_active === isActive)
    }

    setFilteredWorkflows(filtered)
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
      }
    } catch (error) {
      console.error('Erro ao alterar status do workflow:', error)
    }
  }

  const handleEditWorkflow = (workflow) => {
    // Implementar navegação para edição
    console.log('Editar workflow:', workflow)
  }

  const handleDeleteWorkflow = async (workflow) => {
    if (confirm(`Tem certeza que deseja excluir o workflow "${workflow.name}"?`)) {
      try {
        const response = await fetch(`/api/workflows/${workflow.id}`, {
          method: 'DELETE'
        })
        
        if (response.ok) {
          setWorkflows(workflows.filter(w => w.id !== workflow.id))
        }
      } catch (error) {
        console.error('Erro ao excluir workflow:', error)
      }
    }
  }

  const activeCount = workflows.filter(w => w.is_active).length
  const inactiveCount = workflows.filter(w => !w.is_active).length

  if (loading) {
    return (
      <Layout currentPage="workflows">
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        </div>
      </Layout>
    )
  }

  return (
    <Layout currentPage="workflows">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Workflows</h1>
            <p className="text-gray-600">Gerencie seus fluxos de automação</p>
          </div>
          <Button>
            <Plus className="mr-2 h-4 w-4" />
            Novo Workflow
          </Button>
        </div>

        {/* Estatísticas */}
        <div className="flex space-x-4">
          <Badge variant="outline" className="px-3 py-1">
            Total: {workflows.length}
          </Badge>
          <Badge variant="default" className="px-3 py-1 bg-green-100 text-green-800">
            Ativos: {activeCount}
          </Badge>
          <Badge variant="secondary" className="px-3 py-1">
            Inativos: {inactiveCount}
          </Badge>
        </div>

        {/* Filtros */}
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input
              placeholder="Buscar workflows..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-full sm:w-48">
              <Filter className="mr-2 h-4 w-4" />
              <SelectValue placeholder="Filtrar por status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos</SelectItem>
              <SelectItem value="active">Ativos</SelectItem>
              <SelectItem value="inactive">Inativos</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Lista de workflows */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredWorkflows.map((workflow) => (
            <WorkflowCard
              key={workflow.id}
              workflow={workflow}
              onToggleActive={handleToggleWorkflow}
              onEdit={handleEditWorkflow}
              onDelete={handleDeleteWorkflow}
            />
          ))}
        </div>

        {filteredWorkflows.length === 0 && !loading && (
          <div className="text-center py-12">
            <div className="text-gray-500 text-lg mb-2">
              {searchTerm || statusFilter !== 'all' 
                ? 'Nenhum workflow encontrado com os filtros aplicados'
                : 'Nenhum workflow encontrado'
              }
            </div>
            <p className="text-gray-400 text-sm">
              {searchTerm || statusFilter !== 'all'
                ? 'Tente ajustar os filtros de busca'
                : 'Comece criando seu primeiro workflow'
              }
            </p>
          </div>
        )}
      </div>
    </Layout>
  )
}

export default Workflows

