import { v } from 'convex/values'
import { mutation, query } from './_generated/server'
import { requireUserId } from './utils'

export const list = query({
  args: {},
  handler: async (ctx) => {
    const userId = await requireUserId(ctx)
    return ctx.db
      .query('health')
      .withIndex('by_user', (q) => q.eq('userId', userId))
      .order('desc')
      .collect()
  },
})

export const create = mutation({
  args: {
    id: v.string(),
    animalId: v.string(),
    date: v.string(),
    treatment: v.string(),
    dosage: v.optional(v.string()),
    reason: v.optional(v.string()),
    nextDue: v.optional(v.string()),
    administeredBy: v.optional(v.string()),
    remarks: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const userId = await requireUserId(ctx)
    return ctx.db.insert('health', { ...args, userId })
  },
})

export const update = mutation({
  args: {
    docId: v.id('health'),
    id: v.string(),
    animalId: v.string(),
    date: v.string(),
    treatment: v.string(),
    dosage: v.optional(v.string()),
    reason: v.optional(v.string()),
    nextDue: v.optional(v.string()),
    administeredBy: v.optional(v.string()),
    remarks: v.optional(v.string()),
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
    docId: v.id('health'),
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
