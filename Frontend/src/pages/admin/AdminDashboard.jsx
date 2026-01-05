import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import Navbar from '../../components/Navbar'
import Footer from '../../components/Footer'
import { Users, CheckCircle, Package, FileText, Settings } from 'lucide-react'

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
    <div className="min-h-screen flex flex-col bg-gray-50">
      <Navbar />
      <main className="flex-grow py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
          >
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Admin Dashboard</h1>
            <p className="text-gray-600 mb-8">Manage the Digital Waste Management System</p>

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
                      <Icon className={`w-12 h-12 ${card.color} mb-4`} />
                      <h3 className="text-xl font-semibold mb-2">{card.title}</h3>
                      <p className="text-gray-600">{card.description}</p>
                    </Link>
                  </motion.div>
                )
              })}
            </div>
          </motion.div>
        </div>
      </main>
      <Footer />
    </div>
  )
}

export default AdminDashboard

