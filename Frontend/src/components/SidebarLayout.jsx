import { Link } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'

const SidebarLayout = ({ Sidebar, title, subtitle, userLabel, userEmail, userInitials, children }) => {
  return (
    <div className="flex h-screen bg-gray-50 dark:bg-slate-950">
      <Sidebar />

      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="bg-white dark:bg-slate-900 shadow-sm border-b border-gray-200 dark:border-slate-700">
          <div className="px-8 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <Link
                  to="/"
                  className="flex items-center text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white transition-colors"
                  title="Back to Home"
                >
                  <ArrowLeft className="w-5 h-5" />
                </Link>
                <div>
                  <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{title}</h1>
                  {subtitle && (
                    <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">{subtitle}</p>
                  )}
                </div>
              </div>

              <div className="flex items-center space-x-4">
                {userLabel && (
                  <div className="text-right">
                    <div className="text-sm font-medium text-gray-900 dark:text-white">{userLabel}</div>
                    {userEmail && (
                      <div className="text-xs text-gray-500 dark:text-gray-400">{userEmail}</div>
                    )}
                  </div>
                )}
                {userInitials && (
                  <div className="w-8 h-8 bg-primary-100 dark:bg-primary-900 rounded-full flex items-center justify-center">
                    <span className="text-sm font-semibold text-primary-600 dark:text-primary-400">{userInitials}</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto">
          <div className="p-8">{children}</div>
        </main>
      </div>
    </div>
  )
}

export default SidebarLayout
