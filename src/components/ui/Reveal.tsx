'use client'

import React, { useRef } from 'react'
import { motion, useInView } from 'framer-motion'

interface RevealProps {
  children: React.ReactNode
  width?: 'fit-content' | '100%'
  delay?: number
  direction?: 'up' | 'down' | 'left' | 'right'
}

export default function Reveal({ children, width = '100%', delay = 0, direction = 'up' }: RevealProps) {
  const ref = useRef(null)
  const isInView = useInView(ref, { once: true, margin: '-50px' })

  let initialY = 0
  let initialX = 0

  if (direction === 'up') initialY = 50
  if (direction === 'down') initialY = -50
  if (direction === 'left') initialX = 50
  if (direction === 'right') initialX = -50

  return (
    <div ref={ref} style={{ width }}>
      <motion.div
        variants={{
          hidden: { opacity: 0, y: initialY, x: initialX },
          visible: { opacity: 1, y: 0, x: 0 }
        }}
        initial="hidden"
        animate={isInView ? 'visible' : 'hidden'}
        transition={{ duration: 0.6, delay, ease: [0.2, 0.8, 0.2, 1] }}
      >
        {children}
      </motion.div>
    </div>
  )
}
