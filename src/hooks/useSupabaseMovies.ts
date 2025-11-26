"use client"

import { useState, useEffect } from "react"
import { supabase } from "../lib/supabase"
import type { MovieWithDetails } from "../types/movie"

export function useSupabaseMovies() {
  const [movies, setMovies] = useState<MovieWithDetails[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchMovies()
  }, [])

  const fetchMovies = async () => {
    try {
      setLoading(true)
      console.log("[v0] Fetching movies from Supabase...")

      const { data: moviesData, error: moviesError } = await supabase
        .from("movies")
        .select("*")
        .eq("is_archived", false)
        .order("created_at", { ascending: false })

      if (moviesError) {
        console.error("[v0] Error fetching movies:", moviesError)
        setMovies([])
        return
      }

      console.log("[v0] Movies fetched successfully:", moviesData?.length || 0, "items")

      // Fetch links for each movie
      const transformedMovies: MovieWithDetails[] = await Promise.all(
        (moviesData || []).map(async (movie: any) => {
          const { data: links, error: linksError } = await supabase
            .from("movie_links")
            .select("*")
            .eq("movie_id", movie.id)

          if (linksError) {
            console.warn("[v0] Error fetching links for movie", movie.id, linksError)
          }

          // Fetch subtitles
          const { data: subtitles, error: subtitleError } = await supabase
            .from("subtitles")
            .select("*")
            .eq("anime_id", movie.id)

          if (subtitleError) {
            console.warn("[v0] Error fetching subtitles for movie", movie.id, subtitleError)
          }

          return {
            ...movie,
            genres: movie.genres || [],
            links: (links || []).map((link: any) => ({
              id: link.id,
              platform: link.platform,
              url: link.url,
              quality: link.quality,
              file_size: link.file_size,
              subtitles: (subtitles || []).filter((sub: any) => sub.anime_id === movie.id),
            })),
          }
        }),
      )

      setMovies(transformedMovies)
    } catch (error) {
      console.error("[v0] Error in fetchMovies:", error)
      setMovies([])
    } finally {
      setLoading(false)
    }
  }

  const addMovie = async (movieData: {
    title: string
    description?: string
    synopsis?: string
    thumbnail_url?: string
    duration?: string
    rating: number
    release_year: number
    status: "ongoing" | "completed" | "upcoming"
    studio_name?: string
    language?: string // added language field
    genres: string[]
    links: Array<{
      platform: string
      url: string
      quality?: string
      file_size?: string
    }>
  }) => {
    try {
      console.log("[v0] Adding movie:", movieData.title)

      const { data: newMovie, error: movieError } = await supabase
        .from("movies")
        .insert({
          title: movieData.title,
          description: movieData.description || "",
          synopsis: movieData.synopsis || movieData.description || "",
          release_year: movieData.release_year,
          duration: movieData.duration || null,
          studio_name: movieData.studio_name || null,
          rating: movieData.rating || 0,
          status: movieData.status,
          language: movieData.language || "Japanese", // save language to database
          thumbnail_url: movieData.thumbnail_url || null,
          is_archived: false,
        })
        .select()
        .single()

      if (movieError) {
        console.error("[v0] Error inserting movie:", movieError)
        throw new Error("Failed to add movie: " + movieError.message)
      }

      console.log("[v0] Movie created with ID:", newMovie.id)

      for (const genre of movieData.genres) {
        const { data: genreData, error: genreSearchError } = await supabase
          .from("genres")
          .select("id")
          .eq("name", genre)
          .single()

        if (genreSearchError) {
          console.error("[v0] Error finding genre:", genreSearchError)
          continue
        }

        const { error: genreError } = await supabase.from("movie_genres").insert({
          movie_id: newMovie.id,
          genre_id: genreData.id, // Use genre_id, not genre
        })

        if (genreError) {
          console.error("[v0] Error inserting genre:", genreError)
        } else {
          console.log("[v0] Genre added:", genre)
        }
      }

      // Add links
      for (const linkData of movieData.links) {
        const platformName = linkData.platform.trim()
        if (!platformName || !linkData.url.trim()) {
          console.warn("[v0] Skipping link with missing platform or URL")
          continue
        }

        const { error: linkError } = await supabase.from("movie_links").insert({
          movie_id: newMovie.id,
          platform: platformName,
          url: linkData.url.trim(),
          quality: linkData.quality?.trim() || null,
          file_size: linkData.file_size?.trim() || null,
        })

        if (linkError) {
          console.error("[v0] Error inserting movie link:", linkError)
          continue
        }

        console.log("[v0] Link created:", linkData.platform)
      }

      console.log("[v0] Movie added successfully")

      // Refresh movies list
      await fetchMovies()

      return newMovie
    } catch (error) {
      console.error("[v0] Error in addMovie:", error)
      throw error
    }
  }

  const updateMovie = async (id: string, updates: Partial<MovieWithDetails>) => {
    try {
      const allowedFields = [
        "title",
        "description",
        "synopsis",
        "thumbnail_url",
        "rating",
        "release_year",
        "status",
        "studio_name",
        "duration",
        "is_archived",
        "language", // added language field to allowedFields
      ]

      const dbUpdates: Record<string, any> = {}
      allowedFields.forEach((field) => {
        if (field in updates) {
          dbUpdates[field] = updates[field as keyof typeof updates]
        }
      })

      console.log("[v0] Updating movie with:", dbUpdates)

      const { error } = await supabase
        .from("movies")
        .update({
          ...dbUpdates,
          updated_at: new Date().toISOString(),
        })
        .eq("id", id)

      if (error) {
        console.error("[v0] Error updating movie:", error)
        throw new Error(error.message || "Failed to update movie")
      }

      console.log("[v0] Movie updated successfully")

      // Refresh movies list
      await fetchMovies()
    } catch (error) {
      console.error("[v0] Error in updateMovie:", error)
      throw error
    }
  }

  const deleteMovie = async (id: string) => {
    try {
      const { error } = await supabase.from("movies").delete().eq("id", id)

      if (error) {
        console.error("[v0] Error deleting movie:", error)
        throw new Error("Failed to delete movie")
      }

      // Refresh movies list
      await fetchMovies()
    } catch (error) {
      console.error("[v0] Error in deleteMovie:", error)
      throw error
    }
  }

  const addLinksToMovie = async (
    movieId: string,
    links: Array<{
      platform: string
      url: string
      quality?: string
      file_size?: string
    }>,
  ) => {
    try {
      console.log("[v0] Adding links to movie:", movieId)

      for (const linkData of links) {
        const platformName = linkData.platform.trim()
        if (!platformName || !linkData.url.trim()) {
          console.warn("[v0] Skipping link with missing platform or URL")
          continue
        }

        const { error: linkError } = await supabase.from("movie_links").insert({
          movie_id: movieId,
          platform: platformName,
          url: linkData.url.trim(),
          quality: linkData.quality?.trim() || null,
          file_size: linkData.file_size?.trim() || null,
        })

        if (linkError) {
          console.error("[v0] Error inserting movie link:", linkError)
          continue
        }

        console.log("[v0] Link created:", linkData.platform)
      }

      console.log("[v0] Links added successfully")

      // Refresh movies list
      await fetchMovies()
    } catch (error) {
      console.error("[v0] Error in addLinksToMovie:", error)
      throw error
    }
  }

  return {
    movies,
    loading,
    addMovie,
    updateMovie,
    deleteMovie,
    addLinksToMovie,
    refetch: fetchMovies,
  }
}
