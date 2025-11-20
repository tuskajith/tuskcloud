'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/Card'
import { motion } from 'framer-motion'

export default function LoginPage() {
  const [employeeId, setEmployeeId] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  useEffect(() => {
    // Check if already logged in
    fetch('/api/auth/verify')
      .then((res) => res.json())
      .then((data) => {
        if (data.user) {
          if (data.user.role === 'admin') {
            router.push('/admin')
          } else {
            router.push('/user/dashboard')
          }
        }
      })
  }, [router])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ employeeId, password }),
      })

      const data = await response.json()

      if (!response.ok) {
        setError(data.error || 'Login failed')
        setLoading(false)
        return
      }

      // Redirect based on role
      if (data.user.role === 'admin') {
        router.push('/admin')
      } else {
        router.push('/user/dashboard')
      }
    } catch (err) {
      setError('An error occurred. Please try again.')
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_20%_20%,rgba(255,106,136,0.25),transparent_55%),radial-gradient(circle_at_80%_0%,rgba(91,62,252,0.28),transparent_45%),radial-gradient(circle_at_50%_100%,rgba(46,230,213,0.25),transparent_50%),#050910] flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-6xl">
        <div className="grid gap-8 lg:grid-cols-2">
          <motion.div
            initial={{ opacity: 0, x: -25 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
            className="relative overflow-hidden rounded-3xl border border-white/15 bg-white/5 shadow-[0_30px_80px_rgba(5,9,16,0.65)]"
          >
            <div
              className="absolute inset-0 bg-cover bg-center"
              style={{
                backgroundImage:
                  'url(https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&w=1200&q=80)',
              }}
            />
            <div className="absolute inset-0 bg-gradient-to-br from-[#050910]/80 via-[#0f172a]/70 to-[#050910]/90 backdrop-blur-[2px]" />
            <div className="relative z-10 p-10 text-white space-y-6">
              {/* <p className="text-sm uppercase tracking-[0.3em] text-white/70">Tuskmelon</p> */}
              <h1 className="text-4xl font-bold leading-tight gradient-text">
               {/* Tuskmelon */}
              </h1>
              {/* <p className="text-lg text-white/80">
                Secure uploads, instant sharing, and AI-ready insights. Join the workspace that scales with your
                organization.
              </p>
              <div className="grid grid-cols-2 gap-4 text-sm text-white/80">
                {[
                  'Zero-knowledge encryption',
                  'Granular admin roles',
                  'Usage analytics',
                  'Lightning-fast uploads',
                ].map((item) => (
                  <div key={item} className="flex items-center space-x-2">
                    <span className="h-2 w-2 rounded-full bg-white/80" />
                    <span>{item}</span>
                  </div>
                ))}
              </div> */}
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 25 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="flex items-center"
          >
            <Card className="tm-surface w-full rounded-3xl border border-white/10">
              <CardHeader className="space-y-1 text-center">
                <CardTitle className="text-3xl font-bold">Welcome back</CardTitle>
                <CardDescription className="text-white/70">
                  Sign in using your Tuskmelon credentials
                </CardDescription>
              </CardHeader>
              <CardContent className="px-8 pb-10">
                <form onSubmit={handleSubmit} className="space-y-5">
                  {error && (
                    <div className="rounded-xl border border-red-400/40 bg-red-500/15 px-4 py-3 text-sm text-red-200">
                      {error}
                    </div>
                  )}
                  <div className="space-y-2">
                    <label htmlFor="employeeId" className="text-sm font-medium text-white/80">
                      Employee ID
                    </label>
                    <Input
                      id="employeeId"
                      type="text"
                      placeholder="Enter your employee ID"
                      value={employeeId}
                      onChange={(e) => setEmployeeId(e.target.value)}
                      required
                      disabled={loading}
                    />
                  </div>
                  <div className="space-y-2">
                    <label htmlFor="password" className="text-sm font-medium text-white/80">
                      Password
                    </label>
                    <Input
                      id="password"
                      type="password"
                      placeholder="Enter your password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                      disabled={loading}
                    />
                  </div>
                  <Button type="submit" className="w-full" disabled={loading}>
                    {loading ? 'Signing in...' : 'Sign In'}
                  </Button>
                  <p className="text-xs text-center text-white/60">
                    Having trouble? Reach out to support@tuskmelon.com
                  </p>
                </form>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </div>
    </div>
  )
}

