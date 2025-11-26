"use client"

import { useState } from "react"
import Sidebar from "./components/Sidebar"
import AnimeList from "./components/AnimeList"
import AddAnime from "./components/AddAnime"
import BulkUpload from "./components/BulkUpload"
import Settings from "./components/Settings"
import MovieList from "./components/MovieList"
import AddMovie from "./components/AddMovie"
import { useSupabaseAnime } from "./hooks/useSupabaseAnime"
import { useSupabaseMovies } from "./hooks/useSupabaseMovies"
import { LogOut } from "./components/Icons"

function App() {
  const {
    anime,
    loading: animeLoading,
    addAnime,
    updateAnime,
    deleteAnime,
    addLinksToAnime,
    addEpisodes,
  } = useSupabaseAnime()

  const { movies, loading: moviesLoading, addMovie, updateMovie, deleteMovie, addLinksToMovie } = useSupabaseMovies()

  const [currentPage, setCurrentPage] = useState("anime-list")
  const [selectedAnime, setSelectedAnime] = useState<string | null>(null)
  const [selectedMovie, setSelectedMovie] = useState<string | null>(null)

  const handleSignOut = async () => {
    console.log("Sign out clicked")
  }

  const renderCurrentPage = () => {
    switch (currentPage) {
      case "anime-list":
        return (
          <AnimeList
            anime={anime}
            onUpdateAnime={updateAnime}
            onDeleteAnime={deleteAnime}
            onAddEpisodes={addEpisodes}
            selectedAnime={selectedAnime}
            setSelectedAnime={setSelectedAnime}
            loading={animeLoading}
          />
        )
      case "add-anime":
        return <AddAnime onAddAnime={addAnime} onSuccess={() => setCurrentPage("anime-list")} />
      case "movies-list":
        return (
          <MovieList
            movies={movies}
            onUpdateMovie={updateMovie}
            onDeleteMovie={deleteMovie}
            onAddLinks={addLinksToMovie}
            selectedMovie={selectedMovie}
            setSelectedMovie={setSelectedMovie}
            loading={moviesLoading}
          />
        )
      case "add-movie":
        return <AddMovie onAddMovie={addMovie} onSuccess={() => setCurrentPage("movies-list")} />
      case "bulk-upload":
        return <BulkUpload anime={anime} onAddLinks={addLinksToAnime} />
      case "settings":
        return <Settings anime={anime} movies={movies} user={{ id: "guest", name: "Guest User" }} />
      default:
        return (
          <AnimeList
            anime={anime}
            onUpdateAnime={updateAnime}
            onDeleteAnime={deleteAnime}
            onAddEpisodes={addEpisodes}
            selectedAnime={selectedAnime}
            setSelectedAnime={setSelectedAnime}
            loading={animeLoading}
          />
        )
    }
  }

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      {/* Header with user info and sign out */}
      <header className="fixed top-0 right-0 z-40 p-4">
        <div className="flex items-center space-x-4 bg-gray-800 rounded-lg px-4 py-2 border border-gray-700">
          <div className="text-sm">
            <p className="text-gray-300">Welcome back</p>
            <p className="text-white font-medium">Guest User</p>
          </div>
          <button
            onClick={handleSignOut}
            className="p-2 text-gray-400 hover:text-red-400 transition-colors"
            title="Sign Out"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </header>

      <div className="flex">
        <Sidebar
          currentPage={currentPage}
          setCurrentPage={setCurrentPage}
          animeCount={anime.length}
          movieCount={movies.length}
        />
        <main className="flex-1 ml-64 pt-16">{renderCurrentPage()}</main>
      </div>
    </div>
  )
}

export default App
