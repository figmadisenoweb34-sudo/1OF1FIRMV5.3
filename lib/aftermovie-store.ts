"use client"

import { useState, useEffect, useCallback } from "react"

// Types
export interface AfterMovieMedia {
  id: string
  type: "image" | "video"
  src: string
  alt: string
  eventId: string // Which event this media belongs to
}

// LocalStorage key
const AFTERMOVIE_KEY = "1of1_aftermovie_media"

// Default data for Babadook event
const defaultAfterMovieMedia: AfterMovieMedia[] = [
  { id: "bb-1", type: "image", src: "https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=400&q=80", alt: "Babadook event 1", eventId: "babadook" },
  { id: "bb-2", type: "image", src: "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=400&q=80", alt: "Babadook event 2", eventId: "babadook" },
  { id: "bb-3", type: "image", src: "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=400&q=80", alt: "Babadook event 3", eventId: "babadook" },
  { id: "bb-4", type: "image", src: "https://images.unsplash.com/photo-1429962714451-bb934ecdc4ec?w=400&q=80", alt: "Babadook event 4", eventId: "babadook" },
  { id: "bb-5", type: "video", src: "https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?w=400&q=80", alt: "Babadook video 1", eventId: "babadook" },
  { id: "bb-6", type: "image", src: "https://images.unsplash.com/photo-1504680177321-2e6a879aac86?w=400&q=80", alt: "Babadook event 5", eventId: "babadook" },
]

// Helper to get data from localStorage
function getStoredMedia(): AfterMovieMedia[] {
  if (typeof window === "undefined") return defaultAfterMovieMedia
  try {
    const stored = localStorage.getItem(AFTERMOVIE_KEY)
    if (stored) {
      return JSON.parse(stored)
    }
  } catch (error) {
    console.error("Error reading aftermovie media from localStorage:", error)
  }
  return defaultAfterMovieMedia
}

// Helper to save data to localStorage
function saveMedia(data: AfterMovieMedia[]): void {
  if (typeof window === "undefined") return
  try {
    localStorage.setItem(AFTERMOVIE_KEY, JSON.stringify(data))
    // Dispatch custom event to notify other components
    setTimeout(() => {
      window.dispatchEvent(new CustomEvent("aftermovie-updated", { detail: { timestamp: Date.now() } }))
    }, 0)
  } catch (error) {
    console.error("Error saving aftermovie media to localStorage:", error)
  }
}

// Hook for AfterMovie Media
export function useAfterMovieMedia(eventId?: string) {
  const [allMedia, setAllMedia] = useState<AfterMovieMedia[]>(defaultAfterMovieMedia)
  const [isLoaded, setIsLoaded] = useState(false)

  // Load from localStorage on mount
  useEffect(() => {
    const stored = getStoredMedia()
    setAllMedia(stored)
    setIsLoaded(true)
  }, [])

  // Listen for updates from other components
  useEffect(() => {
    const handleUpdate = () => {
      const stored = getStoredMedia()
      setAllMedia(stored)
    }
    window.addEventListener("aftermovie-updated", handleUpdate)
    return () => window.removeEventListener("aftermovie-updated", handleUpdate)
  }, [])

  // Filter media by eventId if provided
  const media = eventId ? allMedia.filter(m => m.eventId === eventId) : allMedia

  const addMedia = useCallback((newMedia: Omit<AfterMovieMedia, "id">) => {
    setAllMedia(prev => {
      const mediaWithId: AfterMovieMedia = {
        ...newMedia,
        id: `media-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
      }
      const newMediaList = [...prev, mediaWithId]
      saveMedia(newMediaList)
      return newMediaList
    })
  }, [])

  const updateMedia = useCallback((updatedMedia: AfterMovieMedia) => {
    setAllMedia(prev => {
      const newMediaList = prev.map(m => m.id === updatedMedia.id ? updatedMedia : m)
      saveMedia(newMediaList)
      return newMediaList
    })
  }, [])

  const deleteMedia = useCallback((mediaId: string) => {
    setAllMedia(prev => {
      const newMediaList = prev.filter(m => m.id !== mediaId)
      saveMedia(newMediaList)
      return newMediaList
    })
  }, [])

  const resetToDefaults = useCallback(() => {
    setAllMedia(defaultAfterMovieMedia)
    saveMedia(defaultAfterMovieMedia)
  }, [])

  return { 
    media, 
    allMedia, 
    addMedia, 
    updateMedia, 
    deleteMedia, 
    resetToDefaults, 
    isLoaded 
  }
}
