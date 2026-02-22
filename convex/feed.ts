import { v } from 'convex/values'
import { mutation, query } from './_generated/server'
import { requireUserId } from './utils'

export const list = query({
  args: {},
  handler: async (ctx) => {
    const userId = await requireUserId(ctx)
    return ctx.db
      .query('feed')
      .withIndex('by_user', (q) => q.eq('userId', userId))
      .order('desc')
      .collect()
  },
})

export const create = mutation({
  args: {
    id: v.string(),
    date: v.string(),
    animalGroup: v.string(),
    feedType: v.string(),
    quantity: v.number(),
    unitCost: v.number(),
    supplier: v.optional(v.string()),
    notes: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const userId = await requireUserId(ctx)
    return ctx.db.insert('feed', { ...args, userId })
  },
})

export const update = mutation({
  args: {
    docId: v.id('feed'),
    id: v.string(),
    date: v.string(),
    animalGroup: v.string(),
    feedType: v.string(),
    quantity: v.number(),
    unitCost: v.number(),
    supplier: v.optional(v.string()),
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
    docId: v.id('feed'),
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
