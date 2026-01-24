import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Users, CheckCircle, Package, FileText, Settings } from 'lucide-react'
import SidebarLayout from '../../components/SidebarLayout'
import AdminSidebar from '../../components/AdminSidebar'

const AdminDashboard = () => {
  const cards = [
    {
      icon: Users,
      title: 'Association Leaders',
      description: 'Approve and manage Association leaders',
      link: '/admin/association-leaders',
      color: 'text-blue-600'
    },
    {
      icon: Package,
      title: 'Waste Requests',
      description: 'Manage all waste collection requests',
      link: '/admin/waste-requests',
      color: 'text-green-600'
    },
    {
      icon: CheckCircle,
      title: 'Pending Approvals',
      description: 'Review pending Association leader approvals',
      link: '/admin/association-leaders/pending',
      color: 'text-yellow-600'
    },
    {
      icon: FileText,
      title: 'City Management',
      description: 'Access city admin features',
      link: '/city/dashboard',
      color: 'text-purple-600'
    }
  ]

  return (
    <SidebarLayout
      Sidebar={AdminSidebar}
      title="Admin Dashboard"
      subtitle="Manage approvals and system resources"
      userLabel="Admin"
      userEmail=""
      userInitials="AD"
    >
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {cards.map((card, index) => {
            const Icon = card.icon
            return (
              <motion.div
                key={card.title}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <Link
                  to={card.link}
                  className="card hover:shadow-lg transition-shadow block"
                >
                  <Icon className={`w-10 h-10 ${card.color} mb-4`} />
                  <h3 className="text-lg font-semibold mb-1 text-gray-900 dark:text-slate-50">{card.title}</h3>
                  <p className="text-sm text-gray-600 dark:text-slate-300">{card.description}</p>
                </Link>
              </motion.div>
            )
          })}
        </div>
      </motion.div>
    </SidebarLayout>
  )
}

export default AdminDashboard

