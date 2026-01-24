import SidebarLayout from '../../components/SidebarLayout'
import SubCitySidebar from '../../components/SubCitySidebar'

const SubCityAdminDashboard = () => {
  return (
    <SidebarLayout
      Sidebar={SubCitySidebar}
      title="Sub-City Dashboard"
      subtitle="Overview and actions for sub-city waste management"
      userLabel="Sub-City Admin"
      userEmail=""
      userInitials="SC"
    >
      <div className="card">
        <p className="text-gray-600 dark:text-slate-300">
          Sub-City Admin dashboard content coming soon. Here you will see key metrics and
          actions related to sub-city waste management.
        </p>
      </div>
    </SidebarLayout>
  )
}

export default SubCityAdminDashboard

