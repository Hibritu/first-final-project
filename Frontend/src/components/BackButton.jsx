import { Link } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'

const BackButton = ({ to = "/", className = "", title = "Back" }) => {
  return (
    <Link
      to={to}
      className={`inline-flex items-center text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white transition-colors ${className}`}
      title={title}
    >
      <ArrowLeft className="w-5 h-5" />
      <span className="ml-2 text-sm font-medium">{title}</span>
    </Link>
  )
}

export default BackButton
