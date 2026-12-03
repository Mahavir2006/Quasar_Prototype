'use client';

import { motion } from 'motion/react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { Hash, RefreshCw, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/Button';

export default function NotFound() {
  return (
    <div className="min-h-screen bg-bg-0 flex items-center justify-center px-6">
      <motion.div
        className="text-center max-w-md"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        <div className="w-24 h-24 mx-auto mb-8 relative">
          <motion.div
            className="absolute inset-0 border-4 border-ember-500/30 rounded-full"
            animate={{ rotate: 360 }}
            transition={{ duration: 4, repeat: Infinity, ease: 'linear' }}
          />
          <motion.div
            className="absolute inset-0 border-4 border-ember-500 border-t-transparent rounded-full"
            animate={{ rotate: -360 }}
            transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
          />
          <Hash className="w-12 h-12 text-ember-500 relative z-10" />
        </div>

        <h1 className="text-display-l mb-4">This route failed verification.</h1>
        <p className="text-body ink-2 mb-8">The hash chain is broken. No valid path exists to this destination.</p>

        <div className="flex items-center justify-center gap-4">
          <Button onClick={() => window.history.back()} iconLeft={<ArrowLeft />}>Go Back</Button>
          <Button variant="secondary" onClick={() => window.location.href = '/'} iconLeft={<RefreshCw />}>Home</Button>
        </div>

        <div className="mt-12 p-4 bg-bg-1 border-hairline rounded-lg text-small ink-3">
          <p className="font-mono mb-2">DEBUG: Route not found in static export</p>
          <p>Check that the route exists in <code className="font-mono bg-bg-2 px-1 rounded">src/app/</code> and runs <code className="font-mono bg-bg-2 px-1 rounded">npm run build</code></p>
        </div>
      </motion.div>
    </div>
  );
}