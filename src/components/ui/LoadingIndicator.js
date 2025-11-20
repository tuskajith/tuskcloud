'use client'

import { motion } from 'framer-motion'

export function LoadingIndicator({ label = 'Loading...', fullscreen = false }) {
  const content = (
    <motion.div
      className="flex flex-col items-center space-y-3 rounded-3xl bg-white/5 px-8 py-6 text-center shadow-card backdrop-blur-2xl border border-white/10"
      initial={{ opacity: 0, y: 10, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.3 }}
    >
      <div className="flex space-x-2">
        {[0, 1, 2].map((i) => (
          <motion.span
            key={i}
            className="h-3 w-3 rounded-full bg-[radial-gradient(circle,_#ffb347,_#ff6a88)] shadow-glow"
            animate={{ y: ['0%', '-60%', '0%'], opacity: [0.2, 1, 0.2] }}
            transition={{ repeat: Infinity, duration: 0.9, delay: i * 0.15 }}
          />
        ))}
      </div>
      <p className="text-sm font-medium text-white/70">{label}</p>
    </motion.div>
  )

  if (fullscreen) {
    return (
      <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/70 backdrop-blur-2xl">
        {content}
      </div>
    )
  }

  return content
}

