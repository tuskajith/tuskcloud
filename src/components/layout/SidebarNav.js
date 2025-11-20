'use client'

import Image from 'next/image'
import { cn } from '@/utils/cn'
import tusklogo from "../../Assets/tusklogo.png"; // relative to this file


export function SidebarNav({ title = 'Navigation', subtitle = 'Manage your workspace', tabs, activeTab, onTabChange }) {
  return (
    <aside className="hidden md:flex w-72 flex-shrink-0 border-r border-white/10 bg-gradient-to-b from-white/10/5 via-white/5 to-transparent backdrop-blur-2xl">
      <div className="flex flex-col h-full w-full justify-between">
        <div className="p-6 space-y-6">
          <div>
            {/* <p className="text-lg font-semibold text-foreground">{title}</p>
            {subtitle && <p className="text-sm text-muted-foreground">{subtitle}</p>} */}
            {/* <Image src="https://www.tuskmelon.com/wp-content/uploads/2022/05/Tuskmelon-Full-Logo-With-Out-Data-Drive.png.webp" alt="Logo" width={100} height={100} /> */}
            <Image
              src={tusklogo}
              alt="Tuskmelon Logo"
              width={200}
              height={100} 
              priority
            />

          </div>
          <nav className="space-y-1">
            {tabs.map((tab) => {
              const Icon = tab.icon
              const selected = tab.id === activeTab
              return (
                <button
                  key={tab.id}
                  onClick={() => onTabChange(tab.id)}
                  className={cn(
                    'w-full text-left px-4 py-3 rounded-xl transition-all flex items-start space-x-3 border border-transparent',
                    selected
                      ? 'bg-[length:200%_auto] bg-[linear-gradient(120deg,#ffb347_0%,#ff6a88_45%,#b14dff_90%)] text-white shadow-glow'
                      : 'text-white/70 hover:text-white hover:bg-white/10 border-white/5'
                  )}
                >
                  {Icon && <Icon className="h-5 w-5 mt-0.5" />}
                  <div>
                    <p className="font-medium">{tab.label}</p>
                    {tab.description && (
                      <p className={cn('text-xs', selected ? 'text-primary-foreground/80' : 'text-muted-foreground')}>
                        {tab.description}
                      </p>
                    )}
                  </div>
                </button>
              )
            })}
          </nav>
        </div>
      </div>
    </aside>
  )
}

