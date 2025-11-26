"use client"

import { useState } from "react"
import { Edit2, Trash2, Link2, ChevronDown, ChevronUp, Star } from "lucide-react"
import type { MovieWithDetails } from "../types/movie"
import EditMovieModal from "./EditMovieModal"

interface MovieCardProps {
  movie: MovieWithDetails
  isSelected: boolean
  onSelect: () => void
  onUpdate: (id: string, updates: Partial<MovieWithDetails>) => Promise<void>
  onDelete: (id: string) => Promise<void>
  onAddLinks: (movieId: string, links: any[]) => Promise<void>
  viewMode: "grid" | "list"
}

export default function MovieCard({
  movie,
  isSelected,
  onSelect,
  onUpdate,
  onDelete,
  onAddLinks,
  viewMode,
}: MovieCardProps) {
  const [isEditModalOpen, setIsEditModalOpen] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)

  const handleDelete = async () => {
    if (confirm("Are you sure you want to delete this movie?")) {
      setIsDeleting(true)
      try {
        await onDelete(movie.id)
      } catch (error) {
        console.error("Error deleting movie:", error)
        setIsDeleting(false)
      }
    }
  }

  if (viewMode === "list") {
    return (
      <>
        <div className="bg-gray-800 border border-gray-700 rounded-lg overflow-hidden">
          <div
            onClick={onSelect}
            className="flex items-center gap-4 p-4 cursor-pointer hover:bg-gray-700/50 transition-colors"
          >
            {movie.thumbnail_url && (
              <img
                src={movie.thumbnail_url || "/placeholder.svg"}
                alt={movie.title}
                className="h-24 w-16 object-cover rounded"
              />
            )}

            <div className="flex-1 min-w-0">
              <h3 className="text-lg font-semibold text-white truncate">{movie.title}</h3>
              <p className="text-sm text-gray-400 truncate">{movie.description}</p>
              <div className="flex gap-4 mt-2 text-xs text-gray-500">
                <span>{movie.release_year}</span>
                {movie.duration && <span>{movie.duration} min</span>}
                <span className="flex items-center gap-1">
                  <Star className="h-3 w-3" />
                  {movie.rating.toFixed(1)}
                </span>
                <span>{movie.links.length} links</span>
              </div>
            </div>

            <button className="p-2 text-gray-400 hover:text-white">
              {isSelected ? <ChevronUp className="h-5 w-5" /> : <ChevronDown className="h-5 w-5" />}
            </button>
          </div>

          {isSelected && (
            <div className="border-t border-gray-700 p-4 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <button
                  onClick={() => setIsEditModalOpen(true)}
                  className="flex items-center gap-2 px-3 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded transition-colors"
                >
                  <Edit2 className="h-4 w-4" />
                  Edit
                </button>
                <button
                  onClick={handleDelete}
                  disabled={isDeleting}
                  className="flex items-center gap-2 px-3 py-2 bg-red-600 hover:bg-red-700 text-white rounded transition-colors disabled:opacity-50"
                >
                  <Trash2 className="h-4 w-4" />
                  Delete
                </button>
              </div>

              {/* Movie Links */}
              <div>
                <h4 className="font-semibold text-white mb-2">Streaming Links ({movie.links.length})</h4>
                {movie.links.length === 0 ? (
                  <p className="text-sm text-gray-400">No links added yet</p>
                ) : (
                  <div className="space-y-2">
                    {movie.links.map((link) => (
                      <a
                        key={link.id}
                        href={link.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-2 p-2 bg-gray-700 hover:bg-gray-600 rounded text-sm text-blue-400 hover:text-blue-300"
                      >
                        <Link2 className="h-4 w-4" />
                        {link.platform}
                        {link.quality && <span className="text-gray-400">- {link.quality}</span>}
                      </a>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {isEditModalOpen && (
          <EditMovieModal movie={movie} onUpdate={onUpdate} onClose={() => setIsEditModalOpen(false)} />
        )}
      </>
    )
  }

  // Grid view
  return (
    <>
      <div className="bg-gray-800 border border-gray-700 rounded-lg overflow-hidden hover:border-gray-600 transition-colors">
        {movie.thumbnail_url && (
          <img src={movie.thumbnail_url || "/placeholder.svg"} alt={movie.title} className="w-full h-40 object-cover" />
        )}

        <div className="p-4">
          <h3 className="font-semibold text-white mb-2 line-clamp-2">{movie.title}</h3>

          <div className="flex items-center gap-2 mb-3">
            <Star className="h-4 w-4 text-yellow-400 fill-yellow-400" />
            <span className="text-sm text-white">{movie.rating.toFixed(1)}</span>
            <span className="text-xs text-gray-500 ml-auto">{movie.release_year}</span>
          </div>

          <p className="text-xs text-gray-400 line-clamp-2 mb-3">{movie.description}</p>

          <div className="space-y-2">
            <span className="inline-block px-2 py-1 text-xs bg-blue-600/20 text-blue-400 rounded">
              {movie.links.length} links
            </span>

            <div className="flex gap-2 pt-2 border-t border-gray-700">
              <button
                onClick={() => setIsEditModalOpen(true)}
                className="flex-1 flex items-center justify-center gap-1 px-2 py-1 bg-blue-600/20 hover:bg-blue-600/30 text-blue-400 rounded text-sm transition-colors"
              >
                <Edit2 className="h-4 w-4" />
                Edit
              </button>
              <button
                onClick={handleDelete}
                disabled={isDeleting}
                className="flex-1 flex items-center justify-center gap-1 px-2 py-1 bg-red-600/20 hover:bg-red-600/30 text-red-400 rounded text-sm transition-colors disabled:opacity-50"
              >
                <Trash2 className="h-4 w-4" />
                Delete
              </button>
            </div>
          </div>
        </div>
      </div>

      {isEditModalOpen && (
        <EditMovieModal movie={movie} onUpdate={onUpdate} onClose={() => setIsEditModalOpen(false)} />
      )}
    </>
  )
}
