import { Link, useLocation } from 'react-router-dom'
import { motion } from 'framer-motion'
import { LayoutDashboard, User, FileText, Send } from 'lucide-react'

const CustomerSidebar = () => {
  const location = useLocation()

  const menuItems = [
    {
      to: '/customer/dashboard',
      icon: LayoutDashboard,
      label: 'Dashboard',
      description: 'Overview'
    },
    {
      to: '/customer/profile',
      icon: User,
      label: 'Profile',
      description: 'My details'
    },
    {
      to: '/customer/waste-requests',
      icon: FileText,
      label: 'My Requests',
      description: 'Track requests'
    },
    {
      to: '/customer/send-request',
      icon: Send,
      label: 'Send Request',
      description: 'Create request'
    }
  ]

  const isActive = (path) => {
    if (path === '/customer/dashboard') return location.pathname === path
    return location.pathname.startsWith(path)
  }

  return (
    <div className="w-64 bg-white dark:bg-slate-900 h-full shadow-lg border-r border-gray-200 dark:border-slate-700">
      <div className="p-6">
        <div className="mb-8">
          <h2 className="text-lg font-bold text-gray-900 dark:text-white">Customer</h2>
          <p className="text-xs text-gray-500 dark:text-gray-400">Dashboard</p>
        </div>

        <nav className="space-y-2">
          {menuItems.map((item, index) => {
            const Icon = item.icon
            const active = isActive(item.to)
            return (
              <motion.div
                key={item.to}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
              >
                <Link
                  to={item.to}
                  className={`flex items-center px-4 py-3 rounded-lg transition-all duration-200 ${
                    active
                      ? 'bg-primary-50 dark:bg-primary-900/20 text-primary-600 dark:text-primary-400 border-r-2 border-primary-600'
                      : 'text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-slate-800'
                  }`}
                >
                  <div
                    className={`w-5 h-5 mr-3 flex items-center justify-center ${
                      active ? 'text-primary-600 dark:text-primary-400' : 'text-gray-500 dark:text-gray-400'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="flex-1">
                    <div className="font-medium text-sm">{item.label}</div>
                    <div className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{item.description}</div>
                  </div>
                </Link>
              </motion.div>
            )
          })}
        </nav>
      </div>
    </div>
  )
}

export default CustomerSidebar
