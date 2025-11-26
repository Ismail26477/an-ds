"use client"

import type React from "react"
import { Plus, Upload, SettingsIcon, Play, Film } from "./Icons"

interface SidebarProps {
  currentPage: string
  setCurrentPage: (page: string) => void
  animeCount: number
  movieCount?: number
}

function Library(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
      <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
    </svg>
  )
}

function TrendingUp(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <polyline points="23 6 13.5 15.5 8.5 10.5 1 17" />
      <polyline points="17 6 23 6 23 12" />
    </svg>
  )
}

const Sidebar: React.FC<SidebarProps> = ({ currentPage, setCurrentPage, animeCount, movieCount = 0 }) => {
  const menuItems = [
    {
      id: "anime-list",
      label: "Anime List",
      icon: Library,
      description: `${animeCount} anime`,
    },
    {
      id: "add-anime",
      label: "Add Anime",
      icon: Plus,
      description: "Create new entry",
    },
    {
      id: "movies-list",
      label: "Movies",
      icon: Film,
      description: `${movieCount} movies`,
    },
    {
      id: "add-movie",
      label: "Add Movie",
      icon: Plus,
      description: "Create new movie",
    },
    {
      id: "bulk-upload",
      label: "Bulk Upload",
      icon: Upload,
      description: "Upload links",
    },
    {
      id: "settings",
      label: "Settings",
      icon: SettingsIcon,
      description: "Preferences & data",
    },
  ]

  return (
    <aside className="fixed left-0 top-0 h-screen w-64 bg-gray-800 border-r border-gray-700 overflow-y-auto">
      <div className="p-6">
        {/* Logo */}
        <div className="flex items-center space-x-3 mb-8">
          <div className="p-2 bg-gradient-to-br from-purple-500 to-blue-600 rounded-lg">
            <Play className="h-6 w-6 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-white">AnimeDB</h1>
            <p className="text-sm text-gray-400">Dashboard</p>
          </div>
        </div>

        {/* Stats */}
        <div className="bg-gradient-to-r from-purple-600/20 to-blue-600/20 rounded-lg p-4 mb-6 border border-purple-500/20">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-2xl font-bold text-white">{animeCount}</p>
              <p className="text-sm text-gray-400">Total Anime</p>
            </div>
            <TrendingUp className="h-8 w-8 text-purple-400" />
          </div>
        </div>

        {/* Navigation */}
        <nav className="space-y-2">
          {menuItems.map((item) => {
            const Icon = item.icon
            const isActive = currentPage === item.id

            return (
              <button
                key={item.id}
                onClick={() => setCurrentPage(item.id)}
                className={`
                  w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-all duration-200
                  ${
                    isActive
                      ? "bg-gradient-to-r from-purple-600 to-blue-600 text-white shadow-lg"
                      : "text-gray-300 hover:bg-gray-700 hover:text-white"
                  }
                `}
              >
                <Icon className={`h-5 w-5 ${isActive ? "text-white" : "text-gray-400"}`} />
                <div className="flex-1 text-left">
                  <p className="font-medium">{item.label}</p>
                  <p className={`text-xs ${isActive ? "text-purple-100" : "text-gray-500"}`}>{item.description}</p>
                </div>
              </button>
            )
          })}
        </nav>
      </div>
    </aside>
  )
}

export default Sidebar
