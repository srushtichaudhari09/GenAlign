import { createContext, useContext } from 'react'

export const AlignmentContext = createContext(null)

export function useAlignment() {
  return useContext(AlignmentContext)
}
