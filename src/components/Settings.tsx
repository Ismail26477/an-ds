"use client"

import type React from "react"
import { useState } from "react"
import { Download, Database, Check, AlertCircle, SettingsIcon, UserIcon } from "./Icons"
import type { AnimeWithDetails } from "../hooks/useSupabaseAnime"
import type { Movie } from "../types/movie"

interface SettingsProps {
  anime: AnimeWithDetails[]
  movies: Movie[]
  user: { id: string; name: string } | null
}

const Settings: React.FC<SettingsProps> = ({ anime, movies, user }) => {
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null)

  const showMessage = (type: "success" | "error", text: string) => {
    setMessage({ type, text })
    setTimeout(() => setMessage(null), 3000)
  }

  const exportData = () => {
    try {
      const dataStr = JSON.stringify({ anime, movies }, null, 2)
      const dataUri = "data:application/json;charset=utf-8," + encodeURIComponent(dataStr)

      const exportFileDefaultName = `anime_data_${new Date().toISOString().split("T")[0]}.json`

      const linkElement = document.createElement("a")
      linkElement.setAttribute("href", dataUri)
      linkElement.setAttribute("download", exportFileDefaultName)
      linkElement.click()

      showMessage("success", "Data exported successfully!")
    } catch (error) {
      showMessage("error", "Failed to export data")
    }
  }

  const stats = {
    totalAnime: anime.length,
    totalMovies: movies.length,
    totalLinks:
      anime.reduce((sum, item) => sum + item.episodes.reduce((epSum, ep) => epSum + ep.links.length, 0), 0) +
      movies.reduce((sum, item) => sum + item.links.length, 0),
    completedAnime: anime.filter((item) => item.status === "completed").length,
    ongoingAnime: anime.filter((item) => item.status === "ongoing").length,
    averageRating:
      anime.length > 0 ? (anime.reduce((sum, item) => sum + item.rating, 0) / anime.length).toFixed(1) : "0",
    averageMovieRating:
      movies.length > 0 ? (movies.reduce((sum, item) => sum + item.rating, 0) / movies.length).toFixed(1) : "0",
    topGenres: (() => {
      const genreCounts: { [key: string]: number } = {}
      anime.forEach((item) => {
        if (item.genres && Array.isArray(item.genres)) {
          item.genres.forEach((genre) => {
            genreCounts[genre] = (genreCounts[genre] || 0) + 1
          })
        }
      })
      movies.forEach((item) => {
        if (item.genres && Array.isArray(item.genres)) {
          item.genres.forEach((genre) => {
            genreCounts[genre] = (genreCounts[genre] || 0) + 1
          })
        }
      })
      return Object.entries(genreCounts)
        .sort(([, a], [, b]) => b - a)
        .slice(0, 3)
        .map(([genre, count]) => `${genre} (${count})`)
    })(),
  }

  if (!user) {
    return (
      <div className="p-6">
        <div className="text-center py-12">
          <p className="text-gray-400">Please sign in to access settings.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-white flex items-center space-x-2">
          <SettingsIcon className="h-8 w-8 text-purple-400" />
          <span>Settings & Account</span>
        </h1>
        <p className="text-gray-400 mt-2">Manage your anime & movies database and export/import data</p>
      </div>

      {message && (
        <div
          className={`
          mb-6 px-4 py-3 rounded-lg border flex items-center space-x-2
          ${
            message.type === "success"
              ? "bg-green-500/20 border-green-500 text-green-400"
              : "bg-red-500/20 border-red-500 text-red-400"
          }
        `}
        >
          {message.type === "success" ? <Check className="h-5 w-5" /> : <AlertCircle className="h-5 w-5" />}
          <span>{message.text}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* User Profile */}
        <div className="bg-gray-800 rounded-lg border border-gray-700 p-6">
          <h2 className="text-xl font-bold text-white mb-4 flex items-center space-x-2">
            <UserIcon className="h-5 w-5 text-green-400" />
            <span>Account Information</span>
          </h2>

          <div className="space-y-4">
            <div className="bg-gray-700/50 rounded-lg p-4">
              <p className="text-sm text-gray-400 mb-1">Name</p>
              <p className="text-white font-medium">{user.name}</p>
            </div>
            <div className="bg-gray-700/50 rounded-lg p-4">
              <p className="text-sm text-gray-400 mb-1">User ID</p>
              <p className="text-white font-medium">{user.id}</p>
            </div>
          </div>
        </div>

        {/* Statistics */}
        <div className="bg-gray-800 rounded-lg border border-gray-700 p-6">
          <h2 className="text-xl font-bold text-white mb-4 flex items-center space-x-2">
            <Database className="h-5 w-5 text-blue-400" />
            <span>Database Statistics</span>
          </h2>

          <div className="grid grid-cols-2 gap-4">
            <div className="bg-gray-700/50 rounded-lg p-3">
              <p className="text-2xl font-bold text-white">{stats.totalAnime}</p>
              <p className="text-sm text-gray-400">Total Anime</p>
            </div>

            <div className="bg-gray-700/50 rounded-lg p-3">
              <p className="text-2xl font-bold text-cyan-400">{stats.totalMovies}</p>
              <p className="text-sm text-gray-400">Total Movies</p>
            </div>

            <div className="bg-gray-700/50 rounded-lg p-3">
              <p className="text-2xl font-bold text-purple-400">{stats.totalLinks}</p>
              <p className="text-sm text-gray-400">Total Links</p>
            </div>

            <div className="bg-gray-700/50 rounded-lg p-3">
              <p className="text-2xl font-bold text-green-400">{stats.completedAnime}</p>
              <p className="text-sm text-gray-400">Completed</p>
            </div>

            <div className="bg-gray-700/50 rounded-lg p-3">
              <p className="text-2xl font-bold text-yellow-400">{stats.ongoingAnime}</p>
              <p className="text-sm text-gray-400">Ongoing</p>
            </div>
          </div>

          <div className="mt-4 space-y-3">
            <div className="bg-gray-700/50 rounded-lg p-3">
              <p className="text-lg font-semibold text-white">{stats.averageRating}/10</p>
              <p className="text-sm text-gray-400">Average Anime Rating</p>
            </div>

            <div className="bg-gray-700/50 rounded-lg p-3">
              <p className="text-lg font-semibold text-white">{stats.averageMovieRating}/10</p>
              <p className="text-sm text-gray-400">Average Movie Rating</p>
            </div>

            <div className="bg-gray-700/50 rounded-lg p-3">
              <p className="text-sm font-semibold text-white mb-1">Top Genres:</p>
              <div className="space-y-1">
                {stats.topGenres.length > 0 ? (
                  stats.topGenres.map((genre, index) => (
                    <span
                      key={index}
                      className="inline-block text-xs bg-purple-500/20 text-purple-300 px-2 py-1 rounded mr-1"
                    >
                      {genre}
                    </span>
                  ))
                ) : (
                  <p className="text-xs text-gray-500">No genres yet</p>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Data Management */}
        <div className="bg-gray-800 rounded-lg border border-gray-700 p-6">
          <h2 className="text-xl font-bold text-white mb-4 flex items-center space-x-2">
            <Database className="h-5 w-5 text-green-400" />
            <span>Data Management</span>
          </h2>

          <div className="space-y-4">
            {/* Export Data */}
            <div className="bg-gray-700/50 rounded-lg p-4">
              <h3 className="font-semibold text-white mb-2">Export Data</h3>
              <p className="text-sm text-gray-400 mb-3">
                Download your anime & movies database as a JSON file for backup or sharing.
              </p>
              <button
                onClick={exportData}
                className="w-full flex items-center justify-center space-x-2 bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg transition-colors"
              >
                <Download className="h-4 w-4" />
                <span>Export Database</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Data Format Information */}
      <div className="mt-6 bg-gray-800 rounded-lg border border-gray-700 p-6">
        <h2 className="text-lg font-bold text-white mb-3">Data Format Information</h2>
        <div className="bg-gray-700/50 rounded-lg p-4">
          <p className="text-sm text-gray-300 mb-2">
            Your data is securely stored in Supabase. The exported JSON file contains your anime and movies data.
          </p>
          <pre className="text-xs text-gray-400 bg-gray-900 p-3 rounded overflow-x-auto">
            {`{
  "anime": [...],
  "movies": [
    {
      "id": "unique_id",
      "title": "Movie Title",
      "description": "Description",
      "release_year": 2023,
      "duration": 120,
      "rating": 8.5,
      "language": "Japanese",
      "status": "released",
      "genres": ["Action", "Adventure"],
      "links": [...]
    }
  ]
}`}
          </pre>
        </div>
      </div>
    </div>
  )
}

export default Settings
