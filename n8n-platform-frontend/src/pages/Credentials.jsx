import { useState, useEffect } from 'react'
import { Plus, Search, Key, Edit, Trash2, MoreHorizontal } from 'lucide-react'
import Layout from '@/components/Layout'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

const Credentials = () => {
  const [credentials, setCredentials] = useState([])
  const [credentialTypes, setCredentialTypes] = useState([])
  const [filteredCredentials, setFilteredCredentials] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [editingCredential, setEditingCredential] = useState(null)
  const [formData, setFormData] = useState({
    name: '',
    credential_type: '',
    credential_data: {}
  })

  useEffect(() => {
    fetchCredentials()
    fetchCredentialTypes()
  }, [])

  useEffect(() => {
    filterCredentials()
  }, [credentials, searchTerm])

  const fetchCredentials = async () => {
    try {
      setLoading(true)
      const response = await fetch('/api/credentials')
      
      if (response.ok) {
        const data = await response.json()
        if (data.success) {
          setCredentials(data.data)
        }
      }
    } catch (error) {
      console.error('Erro ao buscar credenciais:', error)
    } finally {
      setLoading(false)
    }
  }

  const fetchCredentialTypes = async () => {
    try {
      const response = await fetch('/api/credentials/types')
      
      if (response.ok) {
        const data = await response.json()
        if (data.success) {
          setCredentialTypes(data.data)
        }
      }
    } catch (error) {
      console.error('Erro ao buscar tipos de credenciais:', error)
    }
  }

  const filterCredentials = () => {
    let filtered = credentials

    if (searchTerm) {
      filtered = filtered.filter(credential =>
        credential.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        credential.credential_type.toLowerCase().includes(searchTerm.toLowerCase())
      )
    }

    setFilteredCredentials(filtered)
  }

  const handleCreateCredential = () => {
    setEditingCredential(null)
    setFormData({
      name: '',
      credential_type: '',
      credential_data: {}
    })
    setIsDialogOpen(true)
  }

  const handleEditCredential = (credential) => {
    setEditingCredential(credential)
    setFormData({
      name: credential.name,
      credential_type: credential.credential_type,
      credential_data: {}
    })
    setIsDialogOpen(true)
  }

  const handleDeleteCredential = async (credential) => {
    if (confirm(`Tem certeza que deseja excluir a credencial "${credential.name}"?`)) {
      try {
        const response = await fetch(`/api/credentials/${credential.id}`, {
          method: 'DELETE'
        })
        
        if (response.ok) {
          setCredentials(credentials.filter(c => c.id !== credential.id))
        }
      } catch (error) {
        console.error('Erro ao excluir credencial:', error)
      }
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    try {
      const url = editingCredential 
        ? `/api/credentials/${editingCredential.id}`
        : '/api/credentials'
      
      const method = editingCredential ? 'PUT' : 'POST'
      
      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(formData)
      })
      
      if (response.ok) {
        const data = await response.json()
        if (data.success) {
          if (editingCredential) {
            setCredentials(credentials.map(c => 
              c.id === editingCredential.id ? data.data : c
            ))
          } else {
            setCredentials([...credentials, data.data])
          }
          setIsDialogOpen(false)
        }
      }
    } catch (error) {
      console.error('Erro ao salvar credencial:', error)
    }
  }

  const getCredentialIcon = (type) => {
    const iconMap = {
      google: '🔍',
      evolution: '📱',
      github: '🐙',
      microsoft: '🏢',
      webhook: '🔗'
    }
    return iconMap[type] || '🔑'
  }

  if (loading) {
    return (
      <Layout currentPage="credentials">
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        </div>
      </Layout>
    )
  }

  return (
    <Layout currentPage="credentials">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Credenciais</h1>
            <p className="text-gray-600">Gerencie suas credenciais de serviços externos</p>
          </div>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button onClick={handleCreateCredential}>
                <Plus className="mr-2 h-4 w-4" />
                Nova Credencial
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
              <DialogHeader>
                <DialogTitle>
                  {editingCredential ? 'Editar Credencial' : 'Nova Credencial'}
                </DialogTitle>
                <DialogDescription>
                  Configure as credenciais para integração com serviços externos.
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleSubmit}>
                <div className="grid gap-4 py-4">
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="name" className="text-right">
                      Nome
                    </Label>
                    <Input
                      id="name"
                      value={formData.name}
                      onChange={(e) => setFormData({...formData, name: e.target.value})}
                      className="col-span-3"
                      required
                    />
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="type" className="text-right">
                      Tipo
                    </Label>
                    <Select 
                      value={formData.credential_type} 
                      onValueChange={(value) => setFormData({...formData, credential_type: value})}
                    >
                      <SelectTrigger className="col-span-3">
                        <SelectValue placeholder="Selecione o tipo" />
                      </SelectTrigger>
                      <SelectContent>
                        {credentialTypes.map((type) => (
                          <SelectItem key={type.type} value={type.type}>
                            {type.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <DialogFooter>
                  <Button type="submit">
                    {editingCredential ? 'Atualizar' : 'Criar'}
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        {/* Estatísticas */}
        <div className="flex space-x-4">
          <Badge variant="outline" className="px-3 py-1">
            Total: {credentials.length}
          </Badge>
          <Badge variant="default" className="px-3 py-1 bg-green-100 text-green-800">
            Ativas: {credentials.filter(c => c.is_active).length}
          </Badge>
        </div>

        {/* Busca */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
          <Input
            placeholder="Buscar credenciais..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>

        {/* Lista de credenciais */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredCredentials.map((credential) => (
            <Card key={credential.id} className="hover:shadow-md transition-shadow duration-200">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-lg font-semibold flex items-center">
                  <span className="mr-2 text-xl">
                    {getCredentialIcon(credential.credential_type)}
                  </span>
                  {credential.name}
                </CardTitle>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="sm">
                      <MoreHorizontal className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem onClick={() => handleEditCredential(credential)}>
                      <Edit className="mr-2 h-4 w-4" />
                      Editar
                    </DropdownMenuItem>
                    <DropdownMenuItem 
                      onClick={() => handleDeleteCredential(credential)}
                      className="text-red-600"
                    >
                      <Trash2 className="mr-2 h-4 w-4" />
                      Excluir
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Tipo:</span>
                    <Badge variant="outline">
                      {credentialTypes.find(t => t.type === credential.credential_type)?.name || credential.credential_type}
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Status:</span>
                    <Badge 
                      variant={credential.is_active ? "default" : "secondary"}
                      className={credential.is_active ? "bg-green-100 text-green-800" : "bg-gray-100 text-gray-800"}
                    >
                      {credential.is_active ? 'Ativa' : 'Inativa'}
                    </Badge>
                  </div>
                  <div className="text-xs text-gray-500 mt-2">
                    Criada em: {new Date(credential.created_at).toLocaleDateString('pt-BR')}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {filteredCredentials.length === 0 && !loading && (
          <div className="text-center py-12">
            <Key className="mx-auto h-12 w-12 text-gray-400 mb-4" />
            <div className="text-gray-500 text-lg mb-2">
              {searchTerm 
                ? 'Nenhuma credencial encontrada com os filtros aplicados'
                : 'Nenhuma credencial configurada'
              }
            </div>
            <p className="text-gray-400 text-sm">
              {searchTerm
                ? 'Tente ajustar os filtros de busca'
                : 'Comece criando sua primeira credencial'
              }
            </p>
          </div>
        )}
      </div>
    </Layout>
  )
}

export default Credentials

