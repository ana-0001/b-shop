import { prisma } from './src/lib/db'
import { hashPassword } from './src/lib/auth'

async function seed() {
  console.log('🌱 Seeding database...')

  // Create admin user
  const adminPassword = hashPassword('Admin@123')
  const admin = await prisma.user.upsert({
    where: { email: 'admin@bshop.com' },
    update: {},
    create: {
      name: 'Admin User',
      email: 'admin@bshop.com',
      password: adminPassword,
      role: 'admin',
      phone: '+201234567890',
    },
  })

  // Create demo user
  const userPassword = hashPassword('User@123')
  const user = await prisma.user.upsert({
    where: { email: 'user@bshop.com' },
    update: {},
    create: {
      name: 'Demo User',
      email: 'user@bshop.com',
      password: userPassword,
      role: 'user',
      phone: '+201098765432',
    },
  })

  // Create sample products
  const products = [
    { name: 'Wireless Headphones Pro', price: 129.99, stock: 45, category: 'Electronics', sku: 'WHP-001', status: 'active', description: 'Premium wireless headphones with noise cancellation and 30-hour battery life.' },
    { name: 'Smart Watch Ultra', price: 299.99, stock: 30, category: 'Electronics', sku: 'SWU-002', status: 'active', description: 'Advanced smartwatch with health monitoring and GPS tracking.' },
    { name: 'Leather Laptop Bag', price: 79.99, stock: 60, category: 'Accessories', sku: 'LLB-003', status: 'active', description: 'Genuine leather laptop bag with multiple compartments.' },
    { name: 'USB-C Hub Adapter', price: 39.99, stock: 120, category: 'Electronics', sku: 'UCH-004', status: 'active', description: '7-in-1 USB-C hub with HDMI, USB 3.0, and SD card reader.' },
    { name: 'Mechanical Keyboard RGB', price: 89.99, stock: 25, category: 'Electronics', sku: 'MKR-005', status: 'active', description: 'RGB mechanical keyboard with Cherry MX switches.' },
    { name: 'Portable Power Bank', price: 49.99, stock: 80, category: 'Electronics', sku: 'PPB-006', status: 'active', description: '20000mAh power bank with fast charging support.' },
    { name: 'Wireless Mouse Ergonomic', price: 59.99, stock: 55, category: 'Electronics', sku: 'WME-007', status: 'active', description: 'Ergonomic wireless mouse with adjustable DPI.' },
    { name: 'Phone Case Premium', price: 19.99, stock: 200, category: 'Accessories', sku: 'PCP-008', status: 'active', description: 'Shock-absorbing premium phone case.' },
    { name: 'Desk Lamp LED', price: 44.99, stock: 35, category: 'Home', sku: 'DLL-009', status: 'active', description: 'Adjustable LED desk lamp with 5 brightness levels.' },
    { name: 'Webcam HD 1080p', price: 69.99, stock: 40, category: 'Electronics', sku: 'WHD-010', status: 'draft', description: 'Full HD webcam with auto-focus and noise-cancelling mic.' },
    { name: 'Bluetooth Speaker Mini', price: 34.99, stock: 0, category: 'Electronics', sku: 'BSM-011', status: 'active', description: 'Compact Bluetooth speaker with waterproof design.' },
    { name: 'Cable Management Kit', price: 14.99, stock: 150, category: 'Accessories', sku: 'CMK-012', status: 'active', description: 'Complete cable management solution for desk setup.' },
  ]

  const createdProducts = []
  for (const p of products) {
    const slug = p.name.toLowerCase().replace(/[^a-z0-9]+/g, '-') + '-' + Date.now().toString(36)
    const product = await prisma.product.upsert({
      where: { sku: p.sku },
      update: {},
      create: { ...p, slug },
    })
    createdProducts.push(product)
  }

  // Create sample orders for admin user
  const statuses = ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled']
  
  for (let i = 0; i < 15; i++) {
    const numItems = Math.floor(Math.random() * 3) + 1
    const orderItems = []
    let subtotal = 0

    for (let j = 0; j < numItems; j++) {
      const product = createdProducts[Math.floor(Math.random() * (createdProducts.length - 1))]
      const quantity = Math.floor(Math.random() * 3) + 1
      const itemTotal = product.price * quantity
      subtotal += itemTotal
      orderItems.push({
        productId: product.id,
        productName: product.name,
        price: product.price,
        quantity,
        total: itemTotal,
      })
    }

    const tax = subtotal * 0.15
    const shipping = 10
    const total = subtotal + tax + shipping

    const daysAgo = Math.floor(Math.random() * 60)
    const orderDate = new Date(Date.now() - daysAgo * 24 * 60 * 60 * 1000)

    await prisma.order.create({
      data: {
        orderNumber: `BS-${orderDate.toISOString().slice(2, 10).replace(/-/g, '')}-${Math.random().toString(36).substring(2, 8).toUpperCase()}`,
        userId: user.id,
        subtotal,
        tax,
        shipping,
        total: Math.round(total * 100) / 100,
        status: statuses[Math.floor(Math.random() * statuses.length)],
        paymentStatus: Math.random() > 0.2 ? 'paid' : 'pending',
        paymentMethod: ['credit_card', 'cash_on_delivery', 'bank_transfer'][Math.floor(Math.random() * 3)],
        createdAt: orderDate,
        items: { create: orderItems },
      },
    })
  }

  console.log('✅ Seed completed!')
  console.log(`📧 Admin: admin@bshop.com / Admin@123`)
  console.log(`📧 User: user@bshop.com / User@123`)
  console.log(`📦 Products: ${createdProducts.length}`)
}

seed()
  .catch(console.error)
  .finally(() => prisma.$disconnect())
