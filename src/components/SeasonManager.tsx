"use client"

import type React from "react"
import { useMemo } from "react"
import type { Episode } from "../hooks/useSupabaseAnime"
import { Calendar } from "./Icons"

interface SeasonManagerProps {
  episodes: Episode[]
  animeTitle: string
}

export const SeasonManager: React.FC<SeasonManagerProps> = ({ episodes, animeTitle }) => {
  const seasonedEpisodes = useMemo(() => {
    const grouped: Record<number, Episode[]> = {}

    episodes.forEach((ep) => {
      const season = ep.season || 1
      if (!grouped[season]) {
        grouped[season] = []
      }
      grouped[season].push(ep)
    })

    // Sort seasons and episodes within each season
    const sorted: Record<number, Episode[]> = {}
    Object.keys(grouped)
      .map(Number)
      .sort((a, b) => a - b)
      .forEach((season) => {
        sorted[season] = grouped[season].sort((a, b) => a.episode_number - b.episode_number)
      })

    return sorted
  }, [episodes])

  return (
    <div className="space-y-4">
      <div className="flex items-center space-x-2">
        <Calendar className="h-5 w-5 text-purple-500" />
        <h3 className="text-lg font-semibold text-white">Seasons & Episodes</h3>
      </div>

      <div className="space-y-3">
        {Object.entries(seasonedEpisodes).map(([season, seasonEpisodes]) => (
          <div key={season} className="bg-gray-700 rounded-lg border border-gray-600 overflow-hidden">
            <div className="bg-purple-600/20 border-b border-gray-600 px-4 py-2">
              <h4 className="text-white font-medium">Season {season}</h4>
              <p className="text-xs text-gray-400">{seasonEpisodes.length} episode(s)</p>
            </div>
            <div className="p-3 space-y-2">
              {seasonEpisodes.map((ep) => (
                <div key={ep.id} className="flex items-center justify-between bg-gray-600 px-3 py-2 rounded">
                  <div className="flex items-center space-x-3">
                    <div className="flex items-center justify-center w-6 h-6 bg-purple-500 rounded text-white text-xs font-medium">
                      {ep.episode_number}
                    </div>
                    <div>
                      <p className="text-white text-sm font-medium">{ep.title || `Episode ${ep.episode_number}`}</p>
                      <p className="text-xs text-gray-400">{ep.language}</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    {ep.links && ep.links.length > 0 && (
                      <span className="text-xs bg-blue-500/30 text-blue-300 px-2 py-1 rounded">
                        {ep.links.length} link{ep.links.length !== 1 ? "s" : ""}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
