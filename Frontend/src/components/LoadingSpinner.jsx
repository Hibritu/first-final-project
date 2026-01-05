import { motion } from 'framer-motion'

const spinnerVariants = {
  animate: {
    rotate: 360,
    transition: {
      duration: 1,
      repeat: Infinity,
      ease: 'linear'
    }
  }
}

const LoadingSpinner = ({ size = 12, className = '' }) => {
  return (
    <div className={`flex items-center justify-center ${className}`}>
      <motion.div
        variants={spinnerVariants}
        animate="animate"
        className={`border-2 border-primary-600 border-t-transparent rounded-full`}
        style={{ width: size, height: size }}
      />
    </div>
  )
}

export default LoadingSpinner

