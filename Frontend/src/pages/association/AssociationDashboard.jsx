import { Link } from 'react-router-dom'
import { User, Bell } from 'lucide-react'
import SidebarLayout from '../../components/SidebarLayout'
import AssociationSidebar from '../../components/AssociationSidebar'

const AssociationDashboard = () => {
  return (
    <SidebarLayout
      Sidebar={AssociationSidebar}
      title="Association Dashboard"
      subtitle="Manage your association activities"
      userLabel="Association"
      userEmail=""
      userInitials="AS"
    >
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Link to="/association/profile" className="card hover:shadow-lg transition-shadow block">
          <User className="w-10 h-10 text-primary-600 mb-4" />
          <h3 className="text-lg font-semibold mb-1 text-gray-900 dark:text-slate-50">Association Profile</h3>
          <p className="text-sm text-gray-600 dark:text-slate-300">
            View your association details and assigned kebeles.
          </p>
        </Link>
        <Link to="/association/send-notification" className="card hover:shadow-lg transition-shadow block">
          <Bell className="w-10 h-10 text-primary-600 mb-4" />
          <h3 className="text-lg font-semibold mb-1 text-gray-900 dark:text-slate-50">Send Notification</h3>
          <p className="text-sm text-gray-600 dark:text-slate-300">
            Send notifications to citizens in your assigned kebeles.
          </p>
        </Link>
      </div>
    </SidebarLayout>
  )
}

export default AssociationDashboard

