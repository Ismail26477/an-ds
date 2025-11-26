"use client"

import { useState } from "react"
import type { MovieWithDetails } from "../types/movie"
import MovieCard from "./MovieCard"
import { Grid, List } from "lucide-react"

interface MovieListProps {
  movies: MovieWithDetails[]
  onUpdateMovie: (id: string, updates: Partial<MovieWithDetails>) => Promise<void>
  onDeleteMovie: (id: string) => Promise<void>
  onAddLinks: (movieId: string, links: any[]) => Promise<void>
  selectedMovie: string | null
  setSelectedMovie: (id: string | null) => void
  loading: boolean
}

export default function MovieList({
  movies,
  onUpdateMovie,
  onDeleteMovie,
  onAddLinks,
  selectedMovie,
  setSelectedMovie,
  loading,
}: MovieListProps) {
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid")
  const [searchQuery, setSearchQuery] = useState("")

  const filteredMovies = movies.filter(
    (movie) =>
      movie.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      movie.description.toLowerCase().includes(searchQuery.toLowerCase()),
  )

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p className="text-gray-400">Loading movies...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-white mb-2">Movies</h1>
        <p className="text-gray-400">Manage your anime movies library</p>
      </div>

      {/* Search and Controls */}
      <div className="flex gap-4 mb-8">
        <div className="flex-1">
          <input
            type="text"
            placeholder="Search movies..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-blue-500"
          />
        </div>

        <div className="flex gap-2 bg-gray-800 border border-gray-700 rounded-lg p-1">
          <button
            onClick={() => setViewMode("grid")}
            className={`p-2 rounded transition-colors ${viewMode === "grid" ? "bg-blue-600 text-white" : "text-gray-400 hover:text-white"}`}
          >
            <Grid className="h-5 w-5" />
          </button>
          <button
            onClick={() => setViewMode("list")}
            className={`p-2 rounded transition-colors ${viewMode === "list" ? "bg-blue-600 text-white" : "text-gray-400 hover:text-white"}`}
          >
            <List className="h-5 w-5" />
          </button>
        </div>
      </div>

      {/* Movies Display */}
      {filteredMovies.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-gray-400">No movies found. Add your first movie!</p>
        </div>
      ) : (
        <div
          className={
            viewMode === "grid" ? "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6" : "space-y-4"
          }
        >
          {filteredMovies.map((movie) => (
            <MovieCard
              key={movie.id}
              movie={movie}
              isSelected={selectedMovie === movie.id}
              onSelect={() => setSelectedMovie(selectedMovie === movie.id ? null : movie.id)}
              onUpdate={onUpdateMovie}
              onDelete={onDeleteMovie}
              onAddLinks={onAddLinks}
              viewMode={viewMode}
            />
          ))}
        </div>
      )}
    </div>
  )
}
