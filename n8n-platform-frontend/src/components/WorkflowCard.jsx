import { useState } from 'react'
import { Play, Pause, Edit, Trash2, MoreHorizontal } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'

const WorkflowCard = ({ workflow, onToggleActive, onEdit, onDelete }) => {
  const [isLoading, setIsLoading] = useState(false)

  const handleToggleActive = async () => {
    setIsLoading(true)
    try {
      await onToggleActive(workflow.id, !workflow.is_active)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Card className="hover:shadow-md transition-shadow duration-200">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-lg font-semibold truncate">
          {workflow.name}
        </CardTitle>
        <div className="flex items-center space-x-2">
          <Badge 
            variant={workflow.is_active ? "default" : "secondary"}
            className={workflow.is_active ? "bg-green-100 text-green-800" : "bg-gray-100 text-gray-800"}
          >
            {workflow.is_active ? 'ATIVO' : 'INATIVO'}
          </Badge>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm">
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => onEdit(workflow)}>
                <Edit className="mr-2 h-4 w-4" />
                Editar
              </DropdownMenuItem>
              <DropdownMenuItem 
                onClick={() => onDelete(workflow)}
                className="text-red-600"
              >
                <Trash2 className="mr-2 h-4 w-4" />
                Excluir
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </CardHeader>
      <CardContent>
        <p className="text-sm text-gray-600 mb-4 line-clamp-2">
          {workflow.description || 'Sem descrição disponível'}
        </p>
        <div className="flex items-center justify-between">
          <div className="text-xs text-gray-500">
            {workflow.variables?.length || 0} variáveis configuradas
          </div>
          <Button
            size="sm"
            variant={workflow.is_active ? "outline" : "default"}
            onClick={handleToggleActive}
            disabled={isLoading}
            className="flex items-center space-x-1"
          >
            {workflow.is_active ? (
              <>
                <Pause className="h-3 w-3" />
                <span>Pausar</span>
              </>
            ) : (
              <>
                <Play className="h-3 w-3" />
                <span>Ativar</span>
              </>
            )}
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}

export default WorkflowCard

