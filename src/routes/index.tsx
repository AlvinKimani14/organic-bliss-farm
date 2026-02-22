import { createFileRoute } from '@tanstack/react-router'
import { useEffect, useMemo, useState } from 'react'
import {
  AlertCircle,
  BarChart3,
  Beef,
  CheckCircle,
  DollarSign,
  Edit2,
  Heart,
  Home,
  Menu,
  Plus,
  Receipt,
  Search,
  ShoppingCart,
  Syringe,
  Trash2,
  TrendingDown,
  TrendingUp,
  X,
} from 'lucide-react'
import {
  AuthLoading,
  Authenticated,
  Unauthenticated,
  useMutation,
  useQuery,
} from 'convex/react'
import { SignInButton, UserButton } from '@clerk/tanstack-react-start'

import { api } from '../../convex/_generated/api'
import type { Id } from '../../convex/_generated/dataModel'

export const Route = createFileRoute('/')({ component: App })

type LivestockRecord = {
  _id: Id<'livestock'>
  id: string
  species: string
  breed: string
  sex: string
  dob: string
  source?: string
  tagColor?: string
  status: string
  notes?: string
}

type HealthRecord = {
  _id: Id<'health'>
  id: string
  animalId: string
  date: string
  treatment: string
  dosage?: string
  reason?: string
  nextDue?: string
  administeredBy?: string
  remarks?: string
}

type FeedRecord = {
  _id: Id<'feed'>
  id: string
  date: string
  animalGroup: string
  feedType: string
  quantity: number
  unitCost: number
  supplier?: string
  notes?: string
}

type SalesRecord = {
  _id: Id<'sales'>
  id: string
  date: string
  animalId: string
  buyer: string
  weight: number
  pricePerKg: number
  paymentMethod?: string
  remarks?: string
}

type ExpenseRecord = {
  _id: Id<'expenses'>
  id: string
  date: string
  category: string
  description: string
  amount: number
  paidBy?: string
  notes?: string
}

function App() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-50">
      <AuthLoading>
        <div className="min-h-screen flex items-center justify-center text-emerald-900">
          Loading farm dashboard...
        </div>
      </AuthLoading>
      <Unauthenticated>
        <div className="min-h-screen flex items-center justify-center p-6">
          <div className="bg-white shadow-2xl rounded-3xl p-10 max-w-xl w-full text-center space-y-6">
            <div className="text-4xl font-bold text-emerald-900">Organic Bliss</div>
            <p className="text-gray-600 text-lg">
              Sign in to manage livestock, health records, and farm finances.
            </p>
            <SignInButton mode="modal">
              <button className="bg-gradient-to-r from-emerald-600 to-teal-600 text-white px-6 py-3 rounded-xl font-semibold hover:shadow-lg transition-all hover:scale-105">
                Sign In
              </button>
            </SignInButton>
          </div>
        </div>
      </Unauthenticated>
      <Authenticated>
        <FarmManagementApp />
      </Authenticated>
    </div>
  )
}

function FarmManagementApp() {
  const [activeView, setActiveView] = useState('dashboard')
  const [searchTerm, setSearchTerm] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [modalType, setModalType] = useState('')
  const [editingItem, setEditingItem] = useState<any>(null)
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [seeded, setSeeded] = useState(false)

  const livestock = useQuery(api.livestock.list)
  const health = useQuery(api.health.list)
  const feed = useQuery(api.feed.list)
  const breeding = useQuery(api.breeding.list)
  const sales = useQuery(api.sales.list)
  const expenses = useQuery(api.expenses.list)

  const livestockData = livestock ?? []
  const healthData = health ?? []
  const feedData = feed ?? []
  const breedingData = breeding ?? []
  const salesData = sales ?? []
  const expensesData = expenses ?? []

  const seedDemoData = useMutation(api.seed.seedDemoData)
  const createLivestock = useMutation(api.livestock.create)
  const updateLivestock = useMutation(api.livestock.update)
  const removeLivestock = useMutation(api.livestock.remove)
  const createHealth = useMutation(api.health.create)
  const updateHealth = useMutation(api.health.update)
  const removeHealth = useMutation(api.health.remove)
  const createFeed = useMutation(api.feed.create)
  const updateFeed = useMutation(api.feed.update)
  const removeFeed = useMutation(api.feed.remove)
  const createBreeding = useMutation(api.breeding.create)
  const updateBreeding = useMutation(api.breeding.update)
  const removeBreeding = useMutation(api.breeding.remove)
  const createSales = useMutation(api.sales.create)
  const updateSales = useMutation(api.sales.update)
  const removeSales = useMutation(api.sales.remove)
  const createExpenses = useMutation(api.expenses.create)
  const updateExpenses = useMutation(api.expenses.update)
  const removeExpenses = useMutation(api.expenses.remove)

  useEffect(() => {
    if (seeded) return
    const allLoaded =
      livestock !== undefined &&
      health !== undefined &&
      feed !== undefined &&
      breeding !== undefined &&
      sales !== undefined &&
      expenses !== undefined
    if (!allLoaded) return

    const hasAnyData =
      livestockData.length > 0 ||
      healthData.length > 0 ||
      feedData.length > 0 ||
      breedingData.length > 0 ||
      salesData.length > 0 ||
      expensesData.length > 0

    if (!hasAnyData) {
      seedDemoData().finally(() => setSeeded(true))
    } else {
      setSeeded(true)
    }
  }, [
    breeding,
    expenses,
    feed,
    health,
    livestock,
    sales,
    seeded,
    seedDemoData,
  ])

  const openModal = (type: string, item: any = null) => {
    setModalType(type)
    setEditingItem(item)
    setShowModal(true)
  }

  const closeModal = () => {
    setShowModal(false)
    setEditingItem(null)
  }

  const handleSubmit = async (formData: any) => {
    const withId = (data: any) => ({
      id: data.id || Date.now().toString(),
      ...data,
    })

    switch (modalType) {
      case 'livestock':
        if (editingItem) {
          await updateLivestock({ docId: editingItem._id, ...formData })
        } else {
          await createLivestock(formData)
        }
        break
      case 'health':
        if (editingItem) {
          await updateHealth({ docId: editingItem._id, ...formData })
        } else {
          await createHealth(withId(formData))
        }
        break
      case 'feed':
        if (editingItem) {
          await updateFeed({ docId: editingItem._id, ...formData })
        } else {
          await createFeed(withId(formData))
        }
        break
      case 'breeding':
        if (editingItem) {
          await updateBreeding({ docId: editingItem._id, ...formData })
        } else {
          await createBreeding(withId(formData))
        }
        break
      case 'sales':
        if (editingItem) {
          await updateSales({ docId: editingItem._id, ...formData })
        } else {
          await createSales(withId(formData))
        }
        break
      case 'expenses':
        if (editingItem) {
          await updateExpenses({ docId: editingItem._id, ...formData })
        } else {
          await createExpenses(withId(formData))
        }
        break
      default:
        break
    }

    closeModal()
  }

  const handleDelete = async (type: string, docId: Id<any>) => {
    if (!confirm('Are you sure you want to delete this record?')) return

    switch (type) {
      case 'livestock':
        await removeLivestock({ docId })
        break
      case 'health':
        await removeHealth({ docId })
        break
      case 'feed':
        await removeFeed({ docId })
        break
      case 'breeding':
        await removeBreeding({ docId })
        break
      case 'sales':
        await removeSales({ docId })
        break
      case 'expenses':
        await removeExpenses({ docId })
        break
      default:
        break
    }
  }

  const metrics = useMemo(
    () =>
      calculateMetrics({
        livestock: livestockData,
        health: healthData,
        feed: feedData,
        sales: salesData,
        expenses: expensesData,
      }),
    [livestockData, healthData, feedData, salesData, expensesData],
  )

  return (
    <div className="flex h-screen bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-50">
      <div
        className={`${sidebarOpen ? 'w-64' : 'w-20'} bg-gradient-to-b from-emerald-900 to-teal-900 text-white transition-all duration-300 shadow-2xl`}
      >
        <div className="p-6">
          <div className="flex items-center justify-between mb-8">
            {sidebarOpen && (
              <h1 className="text-2xl font-bold bg-gradient-to-r from-emerald-200 to-teal-100 bg-clip-text text-transparent">
                Organic Bliss
              </h1>
            )}
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="p-2 hover:bg-emerald-800 rounded-lg transition-colors"
            >
              <Menu size={24} />
            </button>
          </div>

          <nav className="space-y-2">
            {[
              { id: 'dashboard', icon: Home, label: 'Dashboard' },
              { id: 'livestock', icon: Beef, label: 'Livestock' },
              { id: 'health', icon: Syringe, label: 'Health & Vaccination' },
              { id: 'feed', icon: ShoppingCart, label: 'Feed & Costs' },
              { id: 'breeding', icon: Heart, label: 'Breeding' },
              { id: 'sales', icon: DollarSign, label: 'Sales & Income' },
              { id: 'expenses', icon: Receipt, label: 'Expenses' },
            ].map((item) => (
              <button
                key={item.id}
                onClick={() => setActiveView(item.id)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
                  activeView === item.id
                    ? 'bg-gradient-to-r from-emerald-600 to-teal-600 shadow-lg scale-105'
                    : 'hover:bg-emerald-800/50'
                }`}
              >
                <item.icon size={20} />
                {sidebarOpen && <span className="font-medium">{item.label}</span>}
              </button>
            ))}
          </nav>
        </div>
      </div>

      <div className="flex-1 overflow-auto">
        <div className="p-8">
          <div className="flex items-center justify-end mb-6">
            <UserButton />
          </div>
          {activeView === 'dashboard' && (
            <Dashboard metrics={metrics} livestock={livestockData} />
          )}
          {activeView === 'livestock' && (
            <DataView
              title="Livestock Register"
              data={livestockData}
              columns={['id', 'species', 'breed', 'sex', 'dob', 'status']}
              onAdd={() => openModal('livestock')}
              onEdit={(item) => openModal('livestock', item)}
              onDelete={(docId) => handleDelete('livestock', docId)}
              searchTerm={searchTerm}
              setSearchTerm={setSearchTerm}
              calculateAge={calculateAge}
            />
          )}
          {activeView === 'health' && (
            <DataView
              title="Health & Vaccination Records"
              data={healthData}
              columns={['animalId', 'date', 'treatment', 'reason', 'nextDue']}
              onAdd={() => openModal('health')}
              onEdit={(item) => openModal('health', item)}
              onDelete={(docId) => handleDelete('health', docId)}
              searchTerm={searchTerm}
              setSearchTerm={setSearchTerm}
            />
          )}
          {activeView === 'feed' && (
            <DataView
              title="Feed & Costs"
              data={feedData}
              columns={['date', 'animalGroup', 'feedType', 'quantity', 'unitCost']}
              onAdd={() => openModal('feed')}
              onEdit={(item) => openModal('feed', item)}
              onDelete={(docId) => handleDelete('feed', docId)}
              searchTerm={searchTerm}
              setSearchTerm={setSearchTerm}
            />
          )}
          {activeView === 'breeding' && (
            <DataView
              title="Breeding Records"
              data={breedingData}
              columns={['date', 'animalId', 'partnerId', 'method', 'expectedDue']}
              onAdd={() => openModal('breeding')}
              onEdit={(item) => openModal('breeding', item)}
              onDelete={(docId) => handleDelete('breeding', docId)}
              searchTerm={searchTerm}
              setSearchTerm={setSearchTerm}
            />
          )}
          {activeView === 'sales' && (
            <DataView
              title="Sales & Income"
              data={salesData}
              columns={['date', 'animalId', 'buyer', 'weight', 'pricePerKg']}
              onAdd={() => openModal('sales')}
              onEdit={(item) => openModal('sales', item)}
              onDelete={(docId) => handleDelete('sales', docId)}
              searchTerm={searchTerm}
              setSearchTerm={setSearchTerm}
            />
          )}
          {activeView === 'expenses' && (
            <DataView
              title="Expenses Summary"
              data={expensesData}
              columns={['date', 'category', 'description', 'amount']}
              onAdd={() => openModal('expenses')}
              onEdit={(item) => openModal('expenses', item)}
              onDelete={(docId) => handleDelete('expenses', docId)}
              searchTerm={searchTerm}
              setSearchTerm={setSearchTerm}
            />
          )}
        </div>
      </div>

      {showModal && (
        <FormModal
          type={modalType}
          item={editingItem}
          onSubmit={handleSubmit}
          onClose={closeModal}
          livestock={livestockData}
        />
      )}
    </div>
  )
}

function calculateAge(dob: string) {
  const birth = new Date(dob)
  const now = new Date()
  const months =
    (now.getFullYear() - birth.getFullYear()) * 12 +
    (now.getMonth() - birth.getMonth())
  return months
}

function calculateMetrics({
  livestock,
  health,
  feed,
  sales,
  expenses,
}: {
  livestock: LivestockRecord[]
  health: HealthRecord[]
  feed: FeedRecord[]
  sales: SalesRecord[]
  expenses: ExpenseRecord[]
}) {
  const activeCount = livestock.filter((l) => l.status === 'Active').length
  const thisMonth = new Date().getMonth()
  const thisYear = new Date().getFullYear()

  const monthlySales = sales.filter((s) => {
    const date = new Date(s.date)
    return date.getMonth() === thisMonth && date.getFullYear() === thisYear
  })

  const monthlyIncome = monthlySales.reduce(
    (sum, s) => sum + s.weight * s.pricePerKg,
    0,
  )

  const monthlyFeedCosts = feed
    .filter((f) => {
      const date = new Date(f.date)
      return date.getMonth() === thisMonth && date.getFullYear() === thisYear
    })
    .reduce((sum, f) => sum + f.quantity * f.unitCost, 0)

  const monthlyExpenses = expenses
    .filter((e) => {
      const date = new Date(e.date)
      return date.getMonth() === thisMonth && date.getFullYear() === thisYear
    })
    .reduce((sum, e) => sum + e.amount, 0)

  const totalExpenses = monthlyFeedCosts + monthlyExpenses
  const netProfit = monthlyIncome - totalExpenses
  const margin = monthlyIncome > 0 ? (netProfit / monthlyIncome) * 100 : 0

  const recentHealth = health.filter((h) => {
    const date = new Date(h.date)
    const thirtyDaysAgo = new Date()
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)
    return date >= thirtyDaysAgo && h.reason !== 'Routine'
  }).length

  return {
    totalLivestock: livestock.length,
    activeAnimals: activeCount,
    monthlySales: monthlySales.length,
    healthIssues: recentHealth,
    monthlyIncome,
    totalExpenses,
    netProfit,
    margin,
  }
}

function Dashboard({
  metrics,
  livestock,
}: {
  metrics: ReturnType<typeof calculateMetrics>
  livestock: LivestockRecord[]
}) {
  const speciesCounts = livestock.reduce<Record<string, number>>(
    (acc, animal) => {
      if (animal.status === 'Active') {
        acc[animal.species] = (acc[animal.species] || 0) + 1
      }
      return acc
    },
    {},
  )

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-4xl font-bold text-emerald-900">Farm Dashboard</h1>
        <div className="text-sm text-gray-600">
          {new Date().toLocaleDateString('en-US', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric',
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <MetricCard
          title="Total Livestock"
          value={metrics.totalLivestock}
          icon={Beef}
          color="from-blue-500 to-blue-600"
        />
        <MetricCard
          title="Active Animals"
          value={metrics.activeAnimals}
          icon={CheckCircle}
          color="from-emerald-500 to-emerald-600"
        />
        <MetricCard
          title="Monthly Sales"
          value={metrics.monthlySales}
          icon={DollarSign}
          color="from-amber-500 to-amber-600"
        />
        <MetricCard
          title="Health Issues (30d)"
          value={metrics.healthIssues}
          icon={AlertCircle}
          color="from-red-500 to-red-600"
        />
      </div>

      <div className="bg-white rounded-2xl shadow-xl p-6">
        <h2 className="text-2xl font-bold text-gray-800 mb-4 flex items-center gap-2">
          <BarChart3 className="text-emerald-600" />
          Financial Overview - This Month
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="bg-gradient-to-br from-emerald-50 to-teal-50 rounded-xl p-4">
            <div className="text-sm text-gray-600 mb-1">Total Income</div>
            <div className="text-2xl font-bold text-emerald-700">
              KES {metrics.monthlyIncome.toLocaleString()}
            </div>
          </div>
          <div className="bg-gradient-to-br from-amber-50 to-orange-50 rounded-xl p-4">
            <div className="text-sm text-gray-600 mb-1">Total Expenses</div>
            <div className="text-2xl font-bold text-amber-700">
              KES {metrics.totalExpenses.toLocaleString()}
            </div>
          </div>
          <div
            className={`bg-gradient-to-br ${
              metrics.netProfit >= 0
                ? 'from-green-50 to-emerald-50'
                : 'from-red-50 to-pink-50'
            } rounded-xl p-4`}
          >
            <div className="text-sm text-gray-600 mb-1">Net Profit/Loss</div>
            <div
              className={`text-2xl font-bold ${
                metrics.netProfit >= 0 ? 'text-green-700' : 'text-red-700'
              } flex items-center gap-1`}
            >
              {metrics.netProfit >= 0 ? (
                <TrendingUp size={20} />
              ) : (
                <TrendingDown size={20} />
              )}
              KES {Math.abs(metrics.netProfit).toLocaleString()}
            </div>
          </div>
          <div className="bg-gradient-to-br from-purple-50 to-indigo-50 rounded-xl p-4">
            <div className="text-sm text-gray-600 mb-1">Profit Margin</div>
            <div className="text-2xl font-bold text-purple-700">
              {metrics.margin.toFixed(1)}%
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-xl p-6">
        <h2 className="text-2xl font-bold text-gray-800 mb-4">
          Livestock by Species
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {Object.entries(speciesCounts).map(([species, count]) => (
            <div
              key={species}
              className="bg-gradient-to-br from-emerald-50 to-teal-50 rounded-xl p-4 text-center"
            >
              <div className="text-3xl font-bold text-emerald-700">{count}</div>
              <div className="text-sm text-gray-600 mt-1">{species}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

function MetricCard({
  title,
  value,
  icon: Icon,
  color,
}: {
  title: string
  value: number
  icon: React.ComponentType<{ size?: number; className?: string }>
  color: string
}) {
  return (
    <div className={`bg-gradient-to-br ${color} rounded-2xl shadow-xl p-6 text-white`}>
      <div className="flex items-center justify-between mb-2">
        <div className="text-sm opacity-90">{title}</div>
        <Icon size={24} className="opacity-80" />
      </div>
      <div className="text-4xl font-bold">{value}</div>
    </div>
  )
}

function DataView({
  title,
  data,
  columns,
  onAdd,
  onEdit,
  onDelete,
  searchTerm,
  setSearchTerm,
  calculateAge,
}: {
  title: string
  data: Array<Record<string, any>>
  columns: string[]
  onAdd: () => void
  onEdit: (item: any) => void
  onDelete: (docId: Id<any>) => void
  searchTerm: string
  setSearchTerm: (value: string) => void
  calculateAge?: (dob: string) => number
}) {
  const filteredData = data.filter((item) =>
    Object.values(item).some((val) =>
      val?.toString().toLowerCase().includes(searchTerm.toLowerCase()),
    ),
  )

  const columnLabel = (col: string) => {
    if (col === 'id') return 'Animal ID'
    if (col === 'dob') return 'Date of Birth'
    if (col === 'unitCost') return 'Unit Cost'
    if (col === 'pricePerKg') return 'Price per Kg'
    if (col === 'nextDue') return 'Next Due'
    if (col === 'animalGroup') return 'Animal/Group'
    if (col === 'expectedDue') return 'Expected Due'
    return col.replace(/([A-Z])/g, ' $1').trim()
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-4xl font-bold text-emerald-900">{title}</h1>
        <button
          onClick={onAdd}
          className="flex items-center gap-2 bg-gradient-to-r from-emerald-600 to-teal-600 text-white px-6 py-3 rounded-xl hover:shadow-lg transition-all hover:scale-105"
        >
          <Plus size={20} />
          Add New
        </button>
      </div>

      <div className="relative">
        <Search
          className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400"
          size={20}
        />
        <input
          type="text"
          placeholder="Search records..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full pl-12 pr-4 py-3 rounded-xl border-2 border-gray-200 focus:border-emerald-500 focus:outline-none bg-white shadow-sm"
        />
      </div>

      <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gradient-to-r from-emerald-600 to-teal-600 text-white">
              <tr>
                {columns.map((col) => (
                  <th
                    key={col}
                    className="px-6 py-4 text-left text-sm font-semibold uppercase tracking-wider"
                  >
                    {columnLabel(col)}
                  </th>
                ))}
                <th className="px-6 py-4 text-left text-sm font-semibold uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {filteredData.map((item, idx) => (
                <tr
                  key={item._id || idx}
                  className="hover:bg-emerald-50 transition-colors"
                >
                  {columns.map((col) => (
                    <td key={col} className="px-6 py-4 text-sm text-gray-700">
                      {col === 'dob' && calculateAge ? (
                        <div>
                          <div>{item[col]}</div>
                          <div className="text-xs text-gray-500">
                            {calculateAge(item[col])} months
                          </div>
                        </div>
                      ) : col === 'unitCost' ||
                        col === 'pricePerKg' ||
                        col === 'amount' ? (
                        `KES ${item[col]?.toLocaleString() || 0}`
                      ) : col === 'quantity' || col === 'weight' ? (
                        `${item[col]} ${col === 'weight' ? 'kg' : 'units'}`
                      ) : (
                        item[col]
                      )}
                    </td>
                  ))}
                  <td className="px-6 py-4 text-sm">
                    <div className="flex gap-2">
                      <button
                        onClick={() => onEdit(item)}
                        className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                      >
                        <Edit2 size={16} />
                      </button>
                      <button
                        onClick={() => onDelete(item._id)}
                        className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

function FormModal({
  type,
  item,
  onSubmit,
  onClose,
  livestock,
}: {
  type: string
  item: any
  onSubmit: (data: any) => void
  onClose: () => void
  livestock: LivestockRecord[]
}) {
  const [formData, setFormData] = useState<any>(item || {})

  const handleChange = (field: string, value: any) => {
    setFormData((prev: any) => ({ ...prev, [field]: value }))
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSubmit(formData)
  }

  const renderFields = () => {
    switch (type) {
      case 'livestock':
        return (
          <>
            <input
              required
              placeholder="Animal ID (e.g., COW001)"
              value={formData.id || ''}
              onChange={(e) => handleChange('id', e.target.value)}
              className="w-full p-3 border-2 border-gray-200 rounded-xl focus:border-emerald-500 focus:outline-none"
            />
            <select
              required
              value={formData.species || ''}
              onChange={(e) => handleChange('species', e.target.value)}
              className="w-full p-3 border-2 border-gray-200 rounded-xl focus:border-emerald-500 focus:outline-none"
            >
              <option value="">Select Species</option>
              <option value="Cattle">Cattle</option>
              <option value="Goat">Goat</option>
              <option value="Sheep">Sheep</option>
              <option value="Pig">Pig</option>
              <option value="Poultry">Poultry</option>
            </select>
            <input
              required
              placeholder="Breed"
              value={formData.breed || ''}
              onChange={(e) => handleChange('breed', e.target.value)}
              className="w-full p-3 border-2 border-gray-200 rounded-xl focus:border-emerald-500 focus:outline-none"
            />
            <select
              required
              value={formData.sex || ''}
              onChange={(e) => handleChange('sex', e.target.value)}
              className="w-full p-3 border-2 border-gray-200 rounded-xl focus:border-emerald-500 focus:outline-none"
            >
              <option value="">Select Sex</option>
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Mixed">Mixed</option>
            </select>
            <input
              required
              type="date"
              placeholder="Date of Birth"
              value={formData.dob || ''}
              onChange={(e) => handleChange('dob', e.target.value)}
              className="w-full p-3 border-2 border-gray-200 rounded-xl focus:border-emerald-500 focus:outline-none"
            />
            <input
              placeholder="Source"
              value={formData.source || ''}
              onChange={(e) => handleChange('source', e.target.value)}
              className="w-full p-3 border-2 border-gray-200 rounded-xl focus:border-emerald-500 focus:outline-none"
            />
            <input
              placeholder="Tag Color"
              value={formData.tagColor || ''}
              onChange={(e) => handleChange('tagColor', e.target.value)}
              className="w-full p-3 border-2 border-gray-200 rounded-xl focus:border-emerald-500 focus:outline-none"
            />
            <select
              required
              value={formData.status || 'Active'}
              onChange={(e) => handleChange('status', e.target.value)}
              className="w-full p-3 border-2 border-gray-200 rounded-xl focus:border-emerald-500 focus:outline-none"
            >
              <option value="Active">Active</option>
              <option value="Sold">Sold</option>
              <option value="Deceased">Deceased</option>
              <option value="Transferred">Transferred</option>
            </select>
            <textarea
              placeholder="Notes"
              value={formData.notes || ''}
              onChange={(e) => handleChange('notes', e.target.value)}
              className="w-full p-3 border-2 border-gray-200 rounded-xl focus:border-emerald-500 focus:outline-none"
              rows={3}
            />
          </>
        )
      case 'health':
        return (
          <>
            <select
              required
              value={formData.animalId || ''}
              onChange={(e) => handleChange('animalId', e.target.value)}
              className="w-full p-3 border-2 border-gray-200 rounded-xl focus:border-emerald-500 focus:outline-none"
            >
              <option value="">Select Animal</option>
              {livestock.map((l) => (
                <option key={l._id} value={l.id}>
                  {l.id} - {l.species}
                </option>
              ))}
            </select>
            <input
              required
              type="date"
              value={formData.date || ''}
              onChange={(e) => handleChange('date', e.target.value)}
              className="w-full p-3 border-2 border-gray-200 rounded-xl focus:border-emerald-500 focus:outline-none"
            />
            <input
              required
              placeholder="Vaccine/Treatment"
              value={formData.treatment || ''}
              onChange={(e) => handleChange('treatment', e.target.value)}
              className="w-full p-3 border-2 border-gray-200 rounded-xl focus:border-emerald-500 focus:outline-none"
            />
            <input
              placeholder="Dosage"
              value={formData.dosage || ''}
              onChange={(e) => handleChange('dosage', e.target.value)}
              className="w-full p-3 border-2 border-gray-200 rounded-xl focus:border-emerald-500 focus:outline-none"
            />
            <select
              value={formData.reason || ''}
              onChange={(e) => handleChange('reason', e.target.value)}
              className="w-full p-3 border-2 border-gray-200 rounded-xl focus:border-emerald-500 focus:outline-none"
            >
              <option value="">Select Reason</option>
              <option value="Routine">Routine</option>
              <option value="Treatment">Treatment</option>
              <option value="Emergency">Emergency</option>
            </select>
            <input
              type="date"
              placeholder="Next Due Date"
              value={formData.nextDue || ''}
              onChange={(e) => handleChange('nextDue', e.target.value)}
              className="w-full p-3 border-2 border-gray-200 rounded-xl focus:border-emerald-500 focus:outline-none"
            />
            <input
              placeholder="Administered By"
              value={formData.administeredBy || ''}
              onChange={(e) => handleChange('administeredBy', e.target.value)}
              className="w-full p-3 border-2 border-gray-200 rounded-xl focus:border-emerald-500 focus:outline-none"
            />
            <textarea
              placeholder="Remarks"
              value={formData.remarks || ''}
              onChange={(e) => handleChange('remarks', e.target.value)}
              className="w-full p-3 border-2 border-gray-200 rounded-xl focus:border-emerald-500 focus:outline-none"
              rows={3}
            />
          </>
        )
      case 'feed':
        return (
          <>
            <input
              required
              type="date"
              value={formData.date || ''}
              onChange={(e) => handleChange('date', e.target.value)}
              className="w-full p-3 border-2 border-gray-200 rounded-xl focus:border-emerald-500 focus:outline-none"
            />
            <input
              required
              placeholder="Animal ID / Group"
              value={formData.animalGroup || ''}
              onChange={(e) => handleChange('animalGroup', e.target.value)}
              className="w-full p-3 border-2 border-gray-200 rounded-xl focus:border-emerald-500 focus:outline-none"
            />
            <input
              required
              placeholder="Feed Type"
              value={formData.feedType || ''}
              onChange={(e) => handleChange('feedType', e.target.value)}
              className="w-full p-3 border-2 border-gray-200 rounded-xl focus:border-emerald-500 focus:outline-none"
            />
            <input
              required
              type="number"
              placeholder="Quantity"
              value={formData.quantity ?? ''}
              onChange={(e) => handleChange('quantity', Number(e.target.value))}
              className="w-full p-3 border-2 border-gray-200 rounded-xl focus:border-emerald-500 focus:outline-none"
            />
            <input
              required
              type="number"
              placeholder="Unit Cost (KES)"
              value={formData.unitCost ?? ''}
              onChange={(e) => handleChange('unitCost', Number(e.target.value))}
              className="w-full p-3 border-2 border-gray-200 rounded-xl focus:border-emerald-500 focus:outline-none"
            />
            <input
              placeholder="Supplier"
              value={formData.supplier || ''}
              onChange={(e) => handleChange('supplier', e.target.value)}
              className="w-full p-3 border-2 border-gray-200 rounded-xl focus:border-emerald-500 focus:outline-none"
            />
            <textarea
              placeholder="Notes"
              value={formData.notes || ''}
              onChange={(e) => handleChange('notes', e.target.value)}
              className="w-full p-3 border-2 border-gray-200 rounded-xl focus:border-emerald-500 focus:outline-none"
              rows={3}
            />
          </>
        )
      case 'breeding':
        return (
          <>
            <input
              required
              type="date"
              value={formData.date || ''}
              onChange={(e) => handleChange('date', e.target.value)}
              className="w-full p-3 border-2 border-gray-200 rounded-xl focus:border-emerald-500 focus:outline-none"
            />
            <select
              required
              value={formData.animalId || ''}
              onChange={(e) => handleChange('animalId', e.target.value)}
              className="w-full p-3 border-2 border-gray-200 rounded-xl focus:border-emerald-500 focus:outline-none"
            >
              <option value="">Select Animal</option>
              {livestock.map((l) => (
                <option key={l._id} value={l.id}>
                  {l.id} - {l.species}
                </option>
              ))}
            </select>
            <input
              placeholder="Partner ID"
              value={formData.partnerId || ''}
              onChange={(e) => handleChange('partnerId', e.target.value)}
              className="w-full p-3 border-2 border-gray-200 rounded-xl focus:border-emerald-500 focus:outline-none"
            />
            <select
              value={formData.method || ''}
              onChange={(e) => handleChange('method', e.target.value)}
              className="w-full p-3 border-2 border-gray-200 rounded-xl focus:border-emerald-500 focus:outline-none"
            >
              <option value="">Select Method</option>
              <option value="Natural">Natural</option>
              <option value="Artificial Insemination">Artificial Insemination</option>
            </select>
            <input
              type="date"
              placeholder="Expected Due Date"
              value={formData.expectedDue || ''}
              onChange={(e) => handleChange('expectedDue', e.target.value)}
              className="w-full p-3 border-2 border-gray-200 rounded-xl focus:border-emerald-500 focus:outline-none"
            />
            <textarea
              placeholder="Notes"
              value={formData.notes || ''}
              onChange={(e) => handleChange('notes', e.target.value)}
              className="w-full p-3 border-2 border-gray-200 rounded-xl focus:border-emerald-500 focus:outline-none"
              rows={3}
            />
          </>
        )
      case 'sales':
        return (
          <>
            <input
              required
              type="date"
              value={formData.date || ''}
              onChange={(e) => handleChange('date', e.target.value)}
              className="w-full p-3 border-2 border-gray-200 rounded-xl focus:border-emerald-500 focus:outline-none"
            />
            <select
              required
              value={formData.animalId || ''}
              onChange={(e) => handleChange('animalId', e.target.value)}
              className="w-full p-3 border-2 border-gray-200 rounded-xl focus:border-emerald-500 focus:outline-none"
            >
              <option value="">Select Animal</option>
              {livestock.map((l) => (
                <option key={l._id} value={l.id}>
                  {l.id} - {l.species}
                </option>
              ))}
            </select>
            <input
              required
              placeholder="Buyer Name"
              value={formData.buyer || ''}
              onChange={(e) => handleChange('buyer', e.target.value)}
              className="w-full p-3 border-2 border-gray-200 rounded-xl focus:border-emerald-500 focus:outline-none"
            />
            <input
              required
              type="number"
              placeholder="Weight (Kg)"
              value={formData.weight ?? ''}
              onChange={(e) => handleChange('weight', Number(e.target.value))}
              className="w-full p-3 border-2 border-gray-200 rounded-xl focus:border-emerald-500 focus:outline-none"
            />
            <input
              required
              type="number"
              placeholder="Price per Kg"
              value={formData.pricePerKg ?? ''}
              onChange={(e) => handleChange('pricePerKg', Number(e.target.value))}
              className="w-full p-3 border-2 border-gray-200 rounded-xl focus:border-emerald-500 focus:outline-none"
            />
            <select
              value={formData.paymentMethod || ''}
              onChange={(e) => handleChange('paymentMethod', e.target.value)}
              className="w-full p-3 border-2 border-gray-200 rounded-xl focus:border-emerald-500 focus:outline-none"
            >
              <option value="">Select Payment Method</option>
              <option value="Cash">Cash</option>
              <option value="M-Pesa">M-Pesa</option>
              <option value="Bank Transfer">Bank Transfer</option>
            </select>
            <textarea
              placeholder="Remarks"
              value={formData.remarks || ''}
              onChange={(e) => handleChange('remarks', e.target.value)}
              className="w-full p-3 border-2 border-gray-200 rounded-xl focus:border-emerald-500 focus:outline-none"
              rows={3}
            />
          </>
        )
      case 'expenses':
        return (
          <>
            <input
              required
              type="date"
              value={formData.date || ''}
              onChange={(e) => handleChange('date', e.target.value)}
              className="w-full p-3 border-2 border-gray-200 rounded-xl focus:border-emerald-500 focus:outline-none"
            />
            <select
              required
              value={formData.category || ''}
              onChange={(e) => handleChange('category', e.target.value)}
              className="w-full p-3 border-2 border-gray-200 rounded-xl focus:border-emerald-500 focus:outline-none"
            >
              <option value="">Select Category</option>
              <option value="Veterinary">Veterinary</option>
              <option value="Labor">Labor</option>
              <option value="Equipment">Equipment</option>
              <option value="Utilities">Utilities</option>
              <option value="Transport">Transport</option>
              <option value="Repairs">Repairs</option>
              <option value="Insurance">Insurance</option>
              <option value="Other">Other</option>
            </select>
            <input
              required
              placeholder="Description"
              value={formData.description || ''}
              onChange={(e) => handleChange('description', e.target.value)}
              className="w-full p-3 border-2 border-gray-200 rounded-xl focus:border-emerald-500 focus:outline-none"
            />
            <input
              required
              type="number"
              placeholder="Amount (KES)"
              value={formData.amount ?? ''}
              onChange={(e) => handleChange('amount', Number(e.target.value))}
              className="w-full p-3 border-2 border-gray-200 rounded-xl focus:border-emerald-500 focus:outline-none"
            />
            <input
              placeholder="Paid By"
              value={formData.paidBy || ''}
              onChange={(e) => handleChange('paidBy', e.target.value)}
              className="w-full p-3 border-2 border-gray-200 rounded-xl focus:border-emerald-500 focus:outline-none"
            />
            <textarea
              placeholder="Notes"
              value={formData.notes || ''}
              onChange={(e) => handleChange('notes', e.target.value)}
              className="w-full p-3 border-2 border-gray-200 rounded-xl focus:border-emerald-500 focus:outline-none"
              rows={3}
            />
          </>
        )
      default:
        return null
    }
  }

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-gradient-to-r from-emerald-600 to-teal-600 text-white p-6 flex items-center justify-between rounded-t-2xl">
          <h2 className="text-2xl font-bold">
            {item ? 'Edit' : 'Add New'}{' '}
            {type.charAt(0).toUpperCase() + type.slice(1)}
          </h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-white/20 rounded-lg transition-colors"
          >
            <X size={24} />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {renderFields()}
          <div className="flex gap-4 pt-4">
            <button
              type="submit"
              className="flex-1 bg-gradient-to-r from-emerald-600 to-teal-600 text-white py-3 rounded-xl hover:shadow-lg transition-all hover:scale-105 font-semibold"
            >
              {item ? 'Update' : 'Create'}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="flex-1 bg-gray-200 text-gray-700 py-3 rounded-xl hover:bg-gray-300 transition-colors font-semibold"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
