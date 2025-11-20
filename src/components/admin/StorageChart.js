'use client'

import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts'
import { formatFileSize } from '@/utils/formatFileSize'

const COLORS = ['#ff6a88', '#b14dff', '#2ee6d5', '#58b6ff', '#ffb347', '#4c1d95']

const gradientIds = ['usedGradient', 'limitGradient']

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload) return null

  const used = payload.find((item) => item.dataKey === 'used')
  const limit = payload.find((item) => item.dataKey === 'limit')

  return (
    <div className="rounded-2xl border border-white/15 bg-white/5 px-4 py-3 text-sm text-white shadow-card backdrop-blur-xl">
      <p className="font-semibold">{label}</p>
      {used && (
        <p className="text-primary">
          Used: <span className="font-semibold">{formatFileSize(used.value)}</span>
        </p>
      )}
      {limit && (
        <p className="text-white/80">
          Limit: <span className="font-semibold">{formatFileSize(limit.value)}</span>
        </p>
      )}
      {used && limit && (
        <p className="text-xs text-white/60 mt-1">
          {(used.value / limit.value * 100).toFixed(1)}% utilized
        </p>
      )}
    </div>
  )
}

export function StorageChart({ users }) {
  const chartData = users.map((user) => ({
    name: user.employeeId,
    used: user.storageUsed,
    limit: user.storageLimit,
  }))

  return (
    <Card className="border-white/10 bg-transparent backdrop-blur">
      <CardHeader>
        <CardTitle>Storage Usage by User</CardTitle>
      </CardHeader>
      <CardContent className="pt-0">
        <ResponsiveContainer width="100%" height={320}>
          <BarChart data={chartData} barGap={6} barCategoryGap={20}>
            <defs>
              <linearGradient id={gradientIds[0]} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#ffb347" stopOpacity={0.95} />
                <stop offset="50%" stopColor="#ff6a88" stopOpacity={0.9} />
                <stop offset="100%" stopColor="#b14dff" stopOpacity={0.85} />
              </linearGradient>
              <linearGradient id={gradientIds[1]} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="rgba(255,255,255,0.7)" />
                <stop offset="100%" stopColor="rgba(255,255,255,0.25)" />
              </linearGradient>
            </defs>
            <CartesianGrid stroke="rgba(255,255,255,0.08)" vertical={false} />
            <XAxis
              dataKey="name"
              angle={-30}
              height={70}
              tick={{ fill: 'rgba(255,255,255,0.7)', fontSize: 12 }}
              tickLine={false}
              axisLine={{ stroke: 'rgba(255,255,255,0.1)' }}
            />
            <YAxis
              tickFormatter={(value) => formatFileSize(value)}
              tick={{ fill: 'rgba(255,255,255,0.7)', fontSize: 12 }}
              tickLine={false}
              axisLine={{ stroke: 'rgba(255,255,255,0.1)' }}
            />
            <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(255,255,255,0.05)' }} />
            <Bar
              dataKey="limit"
              name="Limit"
              fill={`url(#${gradientIds[1]})`}
              radius={[12, 12, 12, 12]}
            />
            <Bar
              dataKey="used"
              name="Used"
              fill={`url(#${gradientIds[0]})`}
              radius={[12, 12, 12, 12]}
            />
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  )
}

export function FileTypeChart({ fileTypeDistribution }) {
  const chartData = fileTypeDistribution.map((item, index) => ({
    name: item.type,
    value: item.size,
    color: COLORS[index % COLORS.length],
  }))

  return (
    <Card className="border-white/10 bg-transparent backdrop-blur">
      <CardHeader>
        <CardTitle>File Type Distribution</CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          <PieChart>
            <Pie
              data={chartData}
              cx="50%"
              cy="50%"
              labelLine={false}
              label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
              outerRadius={110}
              innerRadius={60}
              stroke="rgba(255,255,255,0.2)"
              dataKey="value"
            >
              {chartData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip
              content={({ active, payload }) => {
                if (!active || !payload || !payload.length) return null
                const data = payload[0]
                return (
                  <div className="rounded-2xl border border-white/15 bg-white/5 px-4 py-3 text-sm text-white shadow-card backdrop-blur-xl">
                    <p className="font-semibold">{data.name}</p>
                    <p>{formatFileSize(data.value)}</p>
                  </div>
                )
              }}
            />
          </PieChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  )
}

