import { v } from 'convex/values'
import { mutation, query } from './_generated/server'
import { requireUserId } from './utils'

export const list = query({
  args: {},
  handler: async (ctx) => {
    const userId = await requireUserId(ctx)
    return ctx.db
      .query('livestock')
      .withIndex('by_user', (q) => q.eq('userId', userId))
      .order('desc')
      .collect()
  },
})

export const create = mutation({
  args: {
    id: v.string(),
    species: v.string(),
    breed: v.string(),
    sex: v.string(),
    dob: v.string(),
    source: v.optional(v.string()),
    tagColor: v.optional(v.string()),
    status: v.string(),
    notes: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const userId = await requireUserId(ctx)
    return ctx.db.insert('livestock', { ...args, userId })
  },
})

export const update = mutation({
  args: {
    docId: v.id('livestock'),
    id: v.string(),
    species: v.string(),
    breed: v.string(),
    sex: v.string(),
    dob: v.string(),
    source: v.optional(v.string()),
    tagColor: v.optional(v.string()),
    status: v.string(),
    notes: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const userId = await requireUserId(ctx)
    const doc = await ctx.db.get(args.docId)
    if (!doc || doc.userId !== userId) {
      throw new Error('Not found')
    }
    const { docId, ...patch } = args
    await ctx.db.patch(docId, patch)
  },
})

export const remove = mutation({
  args: {
    docId: v.id('livestock'),
  },
  handler: async (ctx, args) => {
    const userId = await requireUserId(ctx)
    const doc = await ctx.db.get(args.docId)
    if (!doc || doc.userId !== userId) {
      throw new Error('Not found')
    }
    await ctx.db.delete(args.docId)
  },
})
