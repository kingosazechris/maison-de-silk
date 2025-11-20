import { db } from '@/db';
import { categories } from '@/db/schema';

async function main() {
    const sampleCategories = [
        {
            name: 'Silk Scarves',
            slug: 'silk-scarves',
            description: 'Luxurious silk scarves in various designs and sizes',
            imageUrl: '/images/categories/scarves.jpg',
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
        },
        {
            name: 'Silk Dresses',
            slug: 'silk-dresses',
            description: 'Elegant silk evening dresses and day dresses',
            imageUrl: '/images/categories/dresses.jpg',
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
        },
        {
            name: 'Silk Blouses',
            slug: 'silk-blouses',
            description: 'Professional and casual silk blouses and tops',
            imageUrl: '/images/categories/blouses.jpg',
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
        },
        {
            name: 'Silk Bedding',
            slug: 'silk-bedding',
            description: 'Premium silk pillowcases, sheets, and duvet covers',
            imageUrl: '/images/categories/bedding.jpg',
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
        },
        {
            name: 'Accessories',
            slug: 'accessories',
            description: 'Silk accessories including ties, pocket squares, and sleep masks',
            imageUrl: '/images/categories/accessories.jpg',
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
        }
    ];

    await db.insert(categories).values(sampleCategories);
    
    console.log('✅ Categories seeder completed successfully');
}

main().catch((error) => {
    console.error('❌ Seeder failed:', error);
});