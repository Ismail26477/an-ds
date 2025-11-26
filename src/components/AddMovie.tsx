"use client"

import type React from "react"

import { useState } from "react"
import { AlertCircle, Plus, X } from "lucide-react"
import { SUPPORTED_PLATFORMS, ANIME_GENRES } from "../types/anime"

interface AddMovieProps {
  onAddMovie: (movieData: any) => Promise<void>
  onSuccess: () => void
}

interface MovieLink {
  platform: string
  url: string
  quality?: string
  file_size?: string
}

const MOVIE_LANGUAGES = [
  "Japanese",
  "English",
  "Korean",
  "Chinese",
  "Hindi",
  "Spanish",
  "French",
  "German",
  "Italian",
  "Russian",
  "Portuguese",
  "Thai",
  "Vietnamese",
  "Filipino",
]

export default function AddMovie({ onAddMovie, onSuccess }: AddMovieProps) {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [successMessage, setSuccessMessage] = useState("")

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    synopsis: "",
    release_year: new Date().getFullYear(),
    duration: "",
    studio_name: "",
    rating: 7.5,
    status: "upcoming" as const,
    thumbnail_url: "",
    language: "Japanese", // added language field
    genres: [] as string[],
    links: [{ platform: "", url: "", quality: "", file_size: "" }] as MovieLink[],
  })

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target
    setFormData((prev) => ({
      ...prev,
      [name]: type === "number" ? Number.parseFloat(value) : name === "release_year" ? Number.parseInt(value) : value,
    }))
    if (errors[name]) {
      setErrors((prev) => {
        const newErrors = { ...prev }
        delete newErrors[name]
        return newErrors
      })
    }
  }

  const handleLinkChange = (index: number, field: keyof MovieLink, value: string) => {
    const newLinks = [...formData.links]
    newLinks[index] = {
      ...newLinks[index],
      [field]: value,
    }
    setFormData((prev) => ({
      ...prev,
      links: newLinks,
    }))
  }

  const addLinkField = () => {
    setFormData((prev) => ({
      ...prev,
      links: [...prev.links, { platform: "", url: "", quality: "", file_size: "" }],
    }))
  }

  const removeLinkField = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      links: prev.links.filter((_, i) => i !== index),
    }))
  }

  const toggleGenre = (genre: string) => {
    setFormData((prev) => ({
      ...prev,
      genres: prev.genres.includes(genre) ? prev.genres.filter((g) => g !== genre) : [...prev.genres, genre],
    }))
  }

  const validateForm = () => {
    const newErrors: Record<string, string> = {}

    if (!formData.title.trim()) {
      newErrors.title = "Title is required"
    }
    if (!formData.description.trim()) {
      newErrors.description = "Description is required"
    }
    if (formData.release_year < 1900 || formData.release_year > new Date().getFullYear() + 5) {
      newErrors.release_year = "Please enter a valid year"
    }
    if (formData.rating < 0 || formData.rating > 10) {
      newErrors.rating = "Rating must be between 0 and 10"
    }

    const validLinks = formData.links.filter((link) => link.platform.trim() || link.url.trim())
    if (validLinks.length === 0) {
      newErrors.links = "At least one link is required"
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!validateForm()) {
      return
    }

    setIsSubmitting(true)
    try {
      const validLinks = formData.links.filter((link) => link.platform.trim() && link.url.trim())

      await onAddMovie({
        title: formData.title,
        description: formData.description,
        synopsis: formData.synopsis,
        release_year: formData.release_year,
        duration: formData.duration,
        studio_name: formData.studio_name,
        rating: formData.rating,
        status: formData.status,
        language: formData.language, // added language to payload
        thumbnail_url: formData.thumbnail_url,
        genres: formData.genres,
        links: validLinks,
      })

      setSuccessMessage("Movie added successfully!")
      setTimeout(() => {
        onSuccess()
      }, 1500)
    } catch (error) {
      console.error("Error adding movie:", error)
      setErrors({
        submit: error instanceof Error ? error.message : "Failed to add movie",
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-white mb-2">Add New Movie</h1>
        <p className="text-gray-400">Create a new anime movie entry</p>
      </div>

      {successMessage && (
        <div className="mb-6 p-4 bg-green-500/10 border border-green-500/20 rounded-lg text-green-400">
          {successMessage}
        </div>
      )}

      {errors.submit && (
        <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-lg flex items-start gap-3">
          <AlertCircle className="h-5 w-5 text-red-400 flex-shrink-0 mt-0.5" />
          <p className="text-red-400">{errors.submit}</p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-8">
        {/* Basic Information */}
        <div className="bg-gray-800 border border-gray-700 rounded-lg p-6">
          <h2 className="text-xl font-semibold text-white mb-4">Basic Information</h2>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Movie Title</label>
              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleInputChange}
                placeholder="Enter movie title"
                className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-blue-500"
              />
              {errors.title && <p className="text-red-400 text-sm mt-1">{errors.title}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Description</label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleInputChange}
                placeholder="Enter movie description"
                rows={3}
                className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 resize-none"
              />
              {errors.description && <p className="text-red-400 text-sm mt-1">{errors.description}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Synopsis</label>
              <textarea
                name="synopsis"
                value={formData.synopsis}
                onChange={handleInputChange}
                placeholder="Enter detailed synopsis (optional)"
                rows={3}
                className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 resize-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Release Year</label>
                <input
                  type="number"
                  name="release_year"
                  value={formData.release_year}
                  onChange={handleInputChange}
                  min="1900"
                  className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:border-blue-500"
                />
                {errors.release_year && <p className="text-red-400 text-sm mt-1">{errors.release_year}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Duration (minutes)</label>
                <input
                  type="text"
                  name="duration"
                  value={formData.duration}
                  onChange={handleInputChange}
                  placeholder="e.g., 90"
                  className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-blue-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Rating (0-10)</label>
                <input
                  type="number"
                  name="rating"
                  value={formData.rating}
                  onChange={handleInputChange}
                  min="0"
                  max="10"
                  step="0.1"
                  className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:border-blue-500"
                />
                {errors.rating && <p className="text-red-400 text-sm mt-1">{errors.rating}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Status</label>
                <select
                  name="status"
                  value={formData.status}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:border-blue-500"
                >
                  <option value="upcoming">Upcoming</option>
                  <option value="completed">Completed</option>
                  <option value="ongoing">Ongoing</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Language</label>
                <select
                  name="language"
                  value={formData.language}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:border-blue-500"
                >
                  {MOVIE_LANGUAGES.map((lang) => (
                    <option key={lang} value={lang}>
                      {lang}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Studio Name</label>
                <input
                  type="text"
                  name="studio_name"
                  value={formData.studio_name}
                  onChange={handleInputChange}
                  placeholder="e.g., Studio Ghibli"
                  className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-blue-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Thumbnail URL</label>
              <input
                type="text"
                name="thumbnail_url"
                value={formData.thumbnail_url}
                onChange={handleInputChange}
                placeholder="https://..."
                className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-blue-500"
              />
            </div>
          </div>
        </div>

        {/* Genres */}
        <div className="bg-gray-800 border border-gray-700 rounded-lg p-6">
          <h2 className="text-xl font-semibold text-white mb-4">Genres</h2>
          <div className="grid grid-cols-3 gap-2">
            {ANIME_GENRES.map((genre) => (
              <button
                key={genre}
                type="button"
                onClick={() => toggleGenre(genre)}
                className={`px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                  formData.genres.includes(genre)
                    ? "bg-blue-600 text-white"
                    : "bg-gray-700 text-gray-300 hover:bg-gray-600"
                }`}
              >
                {genre}
              </button>
            ))}
          </div>
        </div>

        {/* Links */}
        <div className="bg-gray-800 border border-gray-700 rounded-lg p-6">
          <h2 className="text-xl font-semibold text-white mb-4">Streaming Links</h2>

          <div className="space-y-4">
            {formData.links.map((link, index) => (
              <div key={index} className="flex gap-2">
                <select
                  value={link.platform}
                  onChange={(e) => handleLinkChange(index, "platform", e.target.value)}
                  className="w-32 px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:border-blue-500"
                >
                  <option value="">Select platform</option>
                  {SUPPORTED_PLATFORMS.map((platform) => (
                    <option key={platform} value={platform}>
                      {platform}
                    </option>
                  ))}
                </select>

                <input
                  type="text"
                  value={link.url}
                  onChange={(e) => handleLinkChange(index, "url", e.target.value)}
                  placeholder="Streaming URL"
                  className="flex-1 px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-blue-500"
                />

                <input
                  type="text"
                  value={link.quality}
                  onChange={(e) => handleLinkChange(index, "quality", e.target.value)}
                  placeholder="Quality (e.g., 1080p)"
                  className="w-24 px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-blue-500"
                />

                <input
                  type="text"
                  value={link.file_size}
                  onChange={(e) => handleLinkChange(index, "file_size", e.target.value)}
                  placeholder="Size"
                  className="w-24 px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-blue-500"
                />

                {formData.links.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeLinkField(index)}
                    className="p-2 text-red-400 hover:bg-red-500/10 rounded-lg transition-colors"
                  >
                    <X className="h-5 w-5" />
                  </button>
                )}
              </div>
            ))}

            {errors.links && <p className="text-red-400 text-sm">{errors.links}</p>}

            <button
              type="button"
              onClick={addLinkField}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
            >
              <Plus className="h-4 w-4" />
              Add Link
            </button>
          </div>
        </div>

        {/* Submit Button */}
        <div className="flex gap-4">
          <button
            type="submit"
            disabled={isSubmitting}
            className="flex-1 px-6 py-3 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white font-medium rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isSubmitting ? "Adding Movie..." : "Add Movie"}
          </button>
        </div>
      </form>
    </div>
  )
}
