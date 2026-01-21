const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient({
  datasourceUrl: process.env.DATABASE_URL
});

async function main() {
  console.log('🌱 Starting database seeding...');

  // Create Roles (Hanya 3 role: Admin, Seller, Pelanggan)
  console.log('Creating roles...');
  const roles = await Promise.all([
    prisma.role.upsert({
      where: { name: 'Admin' },
      update: {},
      create: { name: 'Admin' }
    }),
    prisma.role.upsert({
      where: { name: 'Seller' },
      update: {},
      create: { name: 'Seller' }
    }),
    prisma.role.upsert({
      where: { name: 'Pelanggan' },
      update: {},
      create: { name: 'Pelanggan' }
    })
  ]);
  console.log(`✅ Created ${roles.length} roles: ${roles.map(r => r.name).join(', ')}`);

  // Create Admin User
  console.log('Creating admin user...');
  const adminRole = roles.find(r => r.name === 'Admin');
  const hashedPassword = await bcrypt.hash('admin123', 10);
  
  const admin = await prisma.user.upsert({
    where: { email: 'admin@multiartha.com' },
    update: {},
    create: {
      name: 'Administrator',
      email: 'admin@multiartha.com',
      password: hashedPassword,
      roleId: adminRole.id
    }
  });
  console.log(`✅ Created admin user: ${admin.email}`);

  // Create Seller User
  console.log('Creating seller user...');
  const sellerRole = roles.find(r => r.name === 'Seller');
  const sellerPassword = await bcrypt.hash('seller123', 10);
  
  const seller = await prisma.user.upsert({
    where: { email: 'seller@multiartha.com' },
    update: {},
    create: {
      name: 'Seller Demo',
      email: 'seller@multiartha.com',
      password: sellerPassword,
      roleId: sellerRole.id
    }
  });
  console.log(`✅ Created seller user: ${seller.email}`);

  // Create Pelanggan (default role untuk registrasi)
  console.log('Creating pelanggan user...');
  const pelangganRole = roles.find(r => r.name === 'Pelanggan');
  const pelangganPassword = await bcrypt.hash('pelanggan123', 10);
  
  const pelanggan = await prisma.user.upsert({
    where: { email: 'pelanggan@multiartha.com' },
    update: {},
    create: {
      name: 'Pelanggan Demo',
      email: 'pelanggan@multiartha.com',
      password: pelangganPassword,
      roleId: pelangganRole.id
    }
  });
  console.log(`✅ Created pelanggan user: ${pelanggan.email}`);

  // Create Sample Products
  console.log('Creating sample products...');
  const products = await Promise.all([
    prisma.product.upsert({
      where: { id: 1 },
      update: {},
      create: {
        name: 'Adidas X Pop Polo Shirt Navy/Blue',
        price: 69.99,
        stock: 50
      }
    }),
    prisma.product.upsert({
      where: { id: 2 },
      update: {},
      create: {
        name: 'Adidas X Pop TRX Vintage Navy/White',
        price: 89.99,
        stock: 30
      }
    }),
    prisma.product.upsert({
      where: { id: 3 },
      update: {},
      create: {
        name: 'Adidas X Pop Beckenbauer Track Jacket',
        price: 120.00,
        stock: 25
      }
    }),
    prisma.product.upsert({
      where: { id: 4 },
      update: {},
      create: {
        name: 'Adidas X Pop Classic T-Shirt Grey/Navy',
        price: 120.00,
        stock: 45
      }
    }),
    prisma.product.upsert({
      where: { id: 5 },
      update: {},
      create: {
        name: 'Adidas X Pop SL Cap Navy/White',
        price: 35.00,
        stock: 100
      }
    }),
    prisma.product.upsert({
      where: { id: 6 },
      update: {},
      create: {
        name: 'Butter Yard Pullover Hood Denim',
        price: 125.00,
        stock: 20
      }
    }),
    prisma.product.upsert({
      where: { id: 7 },
      update: {},
      create: {
        name: 'Parra Rug Pull T-Shirt White',
        price: 60.00,
        stock: 35
      }
    }),
    prisma.product.upsert({
      where: { id: 8 },
      update: {},
      create: {
        name: 'Carhartt L/S DeadKebab Knock Knock Sweat',
        price: 130.00,
        stock: 15
      }
    })
  ]);
  console.log(`✅ Created ${products.length} sample products`);

  console.log('\n🎉 Database seeding completed!');
  console.log('\n📋 Login credentials:');
  console.log('   Admin: admin@multiartha.com / admin123');
  console.log('   Seller: seller@multiartha.com / seller123');
  console.log('   Pelanggan: pelanggan@multiartha.com / pelanggan123');
}

main()
  .catch((e) => {
    console.error('❌ Error during seeding:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
