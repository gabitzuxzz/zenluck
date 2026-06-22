import { PrismaClient, Rarity } from '@prisma/client';

const prisma = new PrismaClient();

const cases = [
  {
    name: 'Starter Pack',
    slug: 'starter-pack',
    description: 'Good stuff for beginners. Vouchers and small accounts.',
    price: 5,
    color: '#2ecc71',
    imageUrl: '/cases/starter.png',
    items: [
      { name: '$5 Amazon Voucher', rarity: Rarity.COMMON, value: 5, weight: 35, imageUrl: '/items/amazon5.png' },
      { name: 'Spotify 1-Month', rarity: Rarity.COMMON, value: 3, weight: 25, imageUrl: '/items/spotify.png' },
      { name: '$10 Netflix Gift Card', rarity: Rarity.UNCOMMON, value: 10, weight: 18, imageUrl: '/items/netflix10.png' },
      { name: 'Discord Nitro Basic', rarity: Rarity.UNCOMMON, value: 8, weight: 12, imageUrl: '/items/nitro.png' },
      { name: '$25 Steam Voucher', rarity: Rarity.RARE, value: 25, weight: 6, imageUrl: '/items/steam25.png' },
      { name: 'ChatGPT Plus 1-Month', rarity: Rarity.EPIC, value: 30, weight: 4, imageUrl: '/items/chatgpt.png' },
    ],
  },
  {
    name: 'Premium Vault',
    slug: 'premium-vault',
    description: 'Mid-tier case with premium accounts and vouchers.',
    price: 25,
    color: '#1a8a3f',
    imageUrl: '/cases/premium.png',
    items: [
      { name: '$25 Amazon Voucher', rarity: Rarity.COMMON, value: 25, weight: 25, imageUrl: '/items/amazon25.png' },
      { name: 'Spotify Premium 3-Month', rarity: Rarity.UNCOMMON, value: 30, weight: 22, imageUrl: '/items/spotify3.png' },
      { name: '$50 Steam Gift Card', rarity: Rarity.UNCOMMON, value: 50, weight: 18, imageUrl: '/items/steam50.png' },
      { name: 'Netflix Premium 1-Month', rarity: Rarity.RARE, value: 40, weight: 15, imageUrl: '/items/netflix50.png' },
      { name: 'YouTube Premium 6-Month', rarity: Rarity.RARE, value: 60, weight: 10, imageUrl: '/items/youtube6.png' },
      { name: 'Adobe Creative Cloud 1-Mo', rarity: Rarity.EPIC, value: 80, weight: 6, imageUrl: '/items/adobe.png' },
      { name: 'ChatGPT Plus 3-Month', rarity: Rarity.LEGENDARY, value: 100, weight: 4, imageUrl: '/items/chatgpt3.png' },
    ],
  },
  {
    name: 'Pro Toolbox',
    slug: 'pro-toolbox',
    description: 'Tools and subscriptions for power users.',
    price: 50,
    color: '#165a36',
    imageUrl: '/cases/toolbox.png',
    items: [
      { name: 'Canva Pro 1-Month', rarity: Rarity.COMMON, value: 15, weight: 20, imageUrl: '/items/canva.png' },
      { name: 'Notion Plus Plan', rarity: Rarity.UNCOMMON, value: 20, weight: 18, imageUrl: '/items/notion.png' },
      { name: 'NordVPN 1-Year', rarity: Rarity.UNCOMMON, value: 60, weight: 16, imageUrl: '/items/nordvpn.png' },
      { name: 'Grammarly Premium 1-Mo', rarity: Rarity.RARE, value: 30, weight: 15, imageUrl: '/items/grammarly.png' },
      { name: 'Figma Professional 1-Mo', rarity: Rarity.RARE, value: 45, weight: 12, imageUrl: '/items/figma.png' },
      { name: 'JetBrains All Products', rarity: Rarity.EPIC, value: 150, weight: 8, imageUrl: '/items/jetbrains.png' },
      { name: 'GitHub Copilot 1-Year', rarity: Rarity.LEGENDARY, value: 200, weight: 6, imageUrl: '/items/copilot.png' },
      { name: 'Cursor Pro 1-Year', rarity: Rarity.MYTHIC, value: 500, weight: 5, imageUrl: '/items/cursor.png' },
    ],
  },
  {
    name: 'Mega Accounts',
    slug: 'mega-accounts',
    description: 'High-value account subscriptions and premium vouchers.',
    price: 100,
    color: '#0d5c2e',
    imageUrl: '/cases/mega.png',
    items: [
      { name: '$100 Amazon Voucher', rarity: Rarity.COMMON, value: 100, weight: 20, imageUrl: '/items/amazon100.png' },
      { name: 'Netflix Premium 6-Month', rarity: Rarity.UNCOMMON, value: 120, weight: 18, imageUrl: '/items/netflix6.png' },
      { name: 'Spotify Family 1-Year', rarity: Rarity.UNCOMMON, value: 180, weight: 16, imageUrl: '/items/spotify12.png' },
      { name: 'ChatGPT Plus 1-Year', rarity: Rarity.RARE, value: 240, weight: 14, imageUrl: '/items/chatgpt12.png' },
      { name: 'YouTube Premium 1-Year', rarity: Rarity.RARE, value: 180, weight: 12, imageUrl: '/items/youtube12.png' },
      { name: 'Adobe CC 1-Year', rarity: Rarity.EPIC, value: 600, weight: 8, imageUrl: '/items/adobe12.png' },
      { name: 'Tesla Supercharging $500', rarity: Rarity.LEGENDARY, value: 500, weight: 6, imageUrl: '/items/tesla.png' },
      { name: '$1000 Apple Gift Card', rarity: Rarity.MYTHIC, value: 1000, weight: 6, imageUrl: '/items/apple1000.png' },
    ],
  },
];

async function main() {
  console.log('Seeding database...');

  const existingCases = await prisma.case.findFirst();
  if (existingCases) {
    console.log('Database already seeded, skipping...');
    return;
  }

  for (const c of cases) {
    await prisma.case.create({
      data: {
        name: c.name,
        slug: c.slug,
        description: c.description,
        price: c.price,
        color: c.color,
        imageUrl: c.imageUrl,
        items: {
          create: c.items.map((item) => ({
            name: item.name,
            rarity: item.rarity,
            value: item.value,
            weight: item.weight,
            imageUrl: item.imageUrl,
          })),
        },
      },
    });
    console.log(`Created case: ${c.name}`);
  }

  console.log('Seeding complete!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
