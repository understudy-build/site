import { getCollection } from 'astro:content'
import type { CategoryName } from './categories'

export interface Study {
  id: string
  title: string
  description: string
  categories: CategoryName[]
  url: string
}

// A study's name is its entry id.
export async function getStudies(): Promise<Study[]> {
  return (await getCollection('studies')).map(({ id, data }) => ({
    id,
    title: id,
    ...data,
  }))
}
