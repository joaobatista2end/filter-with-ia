import { defineEventHandler, getQuery } from 'h3';
import { ChatOpenAI } from '@langchain/openai';
import { HumanMessage } from '@langchain/core/messages';
import { PrismaClient } from '@/generated/prisma'
import { FetchPostsFiltersSchema, FetchPostsFilters } from '../validation/filter';

const prisma = new PrismaClient();

const fetchPosts = async (filters: FetchPostsFilters) => {
  const { author, title, createdAt, take } = filters

  const where: any = {}
  if (author) where.author = { contains: author }
  if (title) where.title = { contains: title }
  if (createdAt) where.createdAt = { gte: new Date(createdAt) }

  return prisma.post.findMany({
    where,
    take,
    orderBy: { createdAt: 'desc' },
  })
}

export default defineEventHandler(async (event) => {
  const body = getQuery<{ message: string }>(event)

  if (!body.message) return { error: 'A mensagem do usuário é obrigatória' }

  const prompt = `
Você é um assistente que filtra posts de blog.
Sua tarefa é gerar apenas um JSON válido seguindo o esquema:
- "author": autor do post (opcional)
- "title": título do post (opcional)
- "createdAt": data mínima do post (opcional, YYYY-MM-DD)
- "take": quantidade de posts a retornar (obrigatório, padrão 10)

⚠️ Retorne apenas JSON válido, sem texto adicional.

Mensagem do usuário: ${body.message}
`

  const model = new ChatOpenAI({
    model: 'gpt-4o-mini',
    temperature: 0,
    openAIApiKey: process.env.OPEN_API_KEY,
  })

  // Invoca o modelo
  const rawResponse = await model.invoke([new HumanMessage(prompt)])

  // Parse JSON manualmente
  let filters: FetchPostsFilters
  try {
    const json = JSON.parse(rawResponse.text.replace(/^```json\s*/i, '').replace(/```$/i, '').trim())

    console.log({ json })
    filters = FetchPostsFiltersSchema.parse(json)
  } catch (err) {
    console.log(rawResponse.text)
    return { error: 'O modelo não retornou um JSON válido ou campos inválidos.' }
  }

  const posts = await fetchPosts(filters)
  return { posts }
})