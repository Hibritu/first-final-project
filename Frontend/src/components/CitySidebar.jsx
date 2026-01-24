import { Link, useLocation } from 'react-router-dom'
import { motion } from 'framer-motion'
import { 
  LayoutDashboard, 
  Building2, 
  Package, 
  FileText, 
  Users,
  TrendingUp,
  MapPin,
  Settings
} from 'lucide-react'

const CitySidebar = () => {
  const location = useLocation()

  const menuItems = [
    {
      to: '/city/dashboard',
      icon: LayoutDashboard,
      label: 'Dashboard',
      description: 'Overview and statistics'
    },
    {
      to: '/city/subcities',
      icon: Building2,
      label: 'Sub-cities',
      description: 'Manage sub-cities'
    },
    {
      to: '/city/resource-requests',
      icon: Package,
      label: 'Resource Requests',
      description: 'Handle resource requests'
    },
    {
      to: '/city/policies',
      icon: FileText,
      label: 'Policies',
      description: 'City policies and rules'
    },
    {
      to: '/city/customer-requests',
      icon: FileText,
      label: 'Customer Requests',
      description: 'View citizen requests'
    },
    {
      to: '/city/associations',
      icon: Users,
      label: 'Associations',
      description: 'Manage waste associations'
    },
    {
      to: '/city/analytics',
      icon: TrendingUp,
      label: 'Analytics',
      description: 'Waste management analytics'
    }
  ]

  const isActive = (path) => {
    if (path === '/city/dashboard') {
      return location.pathname === path
    }
    return location.pathname.startsWith(path)
  }

  return (
    <div className="w-64 bg-white dark:bg-slate-900 h-full shadow-lg border-r border-gray-200 dark:border-slate-700">
      <div className="p-6">
        <div className="flex items-center mb-8">
          <div className="w-10 h-10 bg-primary-100 dark:bg-primary-900 rounded-lg flex items-center justify-center mr-3">
            <Building2 className="w-6 h-6 text-primary-600 dark:text-primary-400" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-gray-900 dark:text-white">City Admin</h2>
            <p className="text-xs text-gray-500 dark:text-gray-400">Management Panel</p>
          </div>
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
                transition={{ delay: index * 0.1 }}
              >
                <Link
                  to={item.to}
                  className={`
                    flex items-center px-4 py-3 rounded-lg transition-all duration-200
                    ${active 
                      ? 'bg-primary-50 dark:bg-primary-900/20 text-primary-600 dark:text-primary-400 border-r-2 border-primary-600' 
                      : 'text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-slate-800'
                    }
                  `}
                >
                  <div className={`
                    w-5 h-5 mr-3 flex items-center justify-center
                    ${active ? 'text-primary-600 dark:text-primary-400' : 'text-gray-500 dark:text-gray-400'}
                  `}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="flex-1">
                    <div className="font-medium text-sm">{item.label}</div>
                    <div className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                      {item.description}
                    </div>
                  </div>
                </Link>
              </motion.div>
            )
          })}
        </nav>

        <div className="mt-8 pt-8 border-t border-gray-200 dark:border-slate-700">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            className="bg-gradient-to-r from-primary-50 to-blue-50 dark:from-primary-900/20 dark:to-blue-900/20 rounded-lg p-4"
          >
            <div className="flex items-center mb-2">
              <MapPin className="w-4 h-4 text-primary-600 dark:text-primary-400 mr-2" />
              <span className="text-sm font-semibold text-gray-900 dark:text-white">Quick Stats</span>
            </div>
            <div className="text-xs text-gray-600 dark:text-gray-400 space-y-1">
              <div>• 5 Sub-cities managed</div>
              <div>• 12 Active associations</div>
              <div>• 98% Collection rate</div>
            </div>
          </motion.div>
        </div>

        <div className="mt-6">
          <motion.button
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7 }}
            className="w-full flex items-center justify-center px-4 py-2 text-sm text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors"
          >
            <Settings className="w-4 h-4 mr-2" />
            Settings
          </motion.button>
        </div>
      </div>
    </div>
  )
}

export default CitySidebar
