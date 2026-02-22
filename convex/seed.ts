import { mutation } from './_generated/server'
import { requireUserId } from './utils'

export const seedDemoData = mutation({
  args: {},
  handler: async (ctx) => {
    const userId = await requireUserId(ctx)
    const existing = await ctx.db
      .query('livestock')
      .withIndex('by_user', (q) => q.eq('userId', userId))
      .first()

    if (existing) {
      return { seeded: false }
    }

    const sampleLivestock = [
      {
        id: 'COW001',
        species: 'Cattle',
        breed: 'Friesian',
        sex: 'Female',
        dob: '2022-01-15',
        source: 'Purchased',
        tagColor: 'Blue',
        status: 'Active',
        notes: 'High milk producer',
      },
      {
        id: 'GOAT001',
        species: 'Goat',
        breed: 'Boer',
        sex: 'Male',
        dob: '2023-06-20',
        source: 'Purchased',
        tagColor: 'Green',
        status: 'Active',
        notes: 'Breeding buck',
      },
      {
        id: 'SHEEP001',
        species: 'Sheep',
        breed: 'Dorper',
        sex: 'Male',
        dob: '2022-08-10',
        source: 'Purchased',
        tagColor: 'Blue',
        status: 'Active',
        notes: 'Breeding ram',
      },
    ]

    const sampleHealth = [
      {
        id: '1',
        animalId: 'COW001',
        date: '2026-02-01',
        treatment: 'FMD Vaccine',
        dosage: '2ml',
        reason: 'Routine',
        nextDue: '2026-08-01',
        administeredBy: 'Dr. Kamau',
        remarks: 'Annual booster',
      },
    ]

    const sampleFeed = [
      {
        id: '1',
        date: '2026-02-13',
        animalGroup: 'All Cattle',
        feedType: 'Dairy Concentrate',
        quantity: 100,
        unitCost: 45,
        supplier: 'AgriSupply Ltd',
        notes: 'Monthly bulk order',
      },
    ]

    const sampleSales = [
      {
        id: '1',
        date: '2026-01-22',
        animalId: 'COW003',
        buyer: 'Butcher Joseph',
        weight: 450,
        pricePerKg: 280,
        paymentMethod: 'M-Pesa',
        remarks: 'Prime beef cattle',
      },
    ]

    const sampleExpenses = [
      {
        id: '1',
        date: '2026-02-11',
        category: 'Veterinary',
        description: 'Dr. Kamau consultation',
        amount: 3500,
        paidBy: 'Farm Account',
        notes: 'Goat treatment',
      },
    ]

    for (const item of sampleLivestock) {
      await ctx.db.insert('livestock', { ...item, userId })
    }
    for (const item of sampleHealth) {
      await ctx.db.insert('health', { ...item, userId })
    }
    for (const item of sampleFeed) {
      await ctx.db.insert('feed', { ...item, userId })
    }
    for (const item of sampleSales) {
      await ctx.db.insert('sales', { ...item, userId })
    }
    for (const item of sampleExpenses) {
      await ctx.db.insert('expenses', { ...item, userId })
    }

    return { seeded: true }
  },
})
