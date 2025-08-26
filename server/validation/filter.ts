import { z } from 'zod'

export const FetchPostsFiltersSchema = z.object({
  author: z.string().optional(),
  title: z.string().optional(),
  createdAt: z.string().optional(), // YYYY-MM-DD
  take: z.number().min(1).default(10), // obrigatório, padrão 10
})

export type FetchPostsFilters = z.infer<typeof FetchPostsFiltersSchema>