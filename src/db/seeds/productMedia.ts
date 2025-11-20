import { db } from '@/db';
import { productMedia } from '@/db/schema';

async function main() {
    const sampleProductMedia = [
        // Silk Scarves (Products 1-4) - 4 images each
        // Product 1 - Azure Dreams Silk Scarf
        { productId: 1, url: '/images/products/product-1-1.jpg', type: 'IMAGE', sortOrder: 0, createdAt: new Date('2024-01-10').toISOString() },
        { productId: 1, url: '/images/products/product-1-2.jpg', type: 'IMAGE', sortOrder: 1, createdAt: new Date('2024-01-10').toISOString() },
        { productId: 1, url: '/images/products/product-1-3.jpg', type: 'IMAGE', sortOrder: 2, createdAt: new Date('2024-01-10').toISOString() },
        { productId: 1, url: '/images/products/product-1-4.jpg', type: 'IMAGE', sortOrder: 3, createdAt: new Date('2024-01-10').toISOString() },

        // Product 2 - Crimson Sunset Silk Scarf
        { productId: 2, url: '/images/products/product-2-1.jpg', type: 'IMAGE', sortOrder: 0, createdAt: new Date('2024-01-10').toISOString() },
        { productId: 2, url: '/images/products/product-2-2.jpg', type: 'IMAGE', sortOrder: 1, createdAt: new Date('2024-01-10').toISOString() },
        { productId: 2, url: '/images/products/product-2-3.jpg', type: 'IMAGE', sortOrder: 2, createdAt: new Date('2024-01-10').toISOString() },
        { productId: 2, url: '/images/products/product-2-4.jpg', type: 'IMAGE', sortOrder: 3, createdAt: new Date('2024-01-10').toISOString() },

        // Product 3 - Emerald Garden Silk Scarf
        { productId: 3, url: '/images/products/product-3-1.jpg', type: 'IMAGE', sortOrder: 0, createdAt: new Date('2024-01-11').toISOString() },
        { productId: 3, url: '/images/products/product-3-2.jpg', type: 'IMAGE', sortOrder: 1, createdAt: new Date('2024-01-11').toISOString() },
        { productId: 3, url: '/images/products/product-3-3.jpg', type: 'IMAGE', sortOrder: 2, createdAt: new Date('2024-01-11').toISOString() },
        { productId: 3, url: '/images/products/product-3-4.jpg', type: 'IMAGE', sortOrder: 3, createdAt: new Date('2024-01-11').toISOString() },

        // Product 4 - Golden Bloom Silk Scarf
        { productId: 4, url: '/images/products/product-4-1.jpg', type: 'IMAGE', sortOrder: 0, createdAt: new Date('2024-01-11').toISOString() },
        { productId: 4, url: '/images/products/product-4-2.jpg', type: 'IMAGE', sortOrder: 1, createdAt: new Date('2024-01-11').toISOString() },
        { productId: 4, url: '/images/products/product-4-3.jpg', type: 'IMAGE', sortOrder: 2, createdAt: new Date('2024-01-11').toISOString() },
        { productId: 4, url: '/images/products/product-4-4.jpg', type: 'IMAGE', sortOrder: 3, createdAt: new Date('2024-01-11').toISOString() },

        // Silk Dresses (Products 5-8) - 4 images each
        // Product 5 - Midnight Elegance Silk Dress
        { productId: 5, url: '/images/products/product-5-1.jpg', type: 'IMAGE', sortOrder: 0, createdAt: new Date('2024-01-12').toISOString() },
        { productId: 5, url: '/images/products/product-5-2.jpg', type: 'IMAGE', sortOrder: 1, createdAt: new Date('2024-01-12').toISOString() },
        { productId: 5, url: '/images/products/product-5-3.jpg', type: 'IMAGE', sortOrder: 2, createdAt: new Date('2024-01-12').toISOString() },
        { productId: 5, url: '/images/products/product-5-4.jpg', type: 'IMAGE', sortOrder: 3, createdAt: new Date('2024-01-12').toISOString() },

        // Product 6 - Rose Garden Maxi Dress
        { productId: 6, url: '/images/products/product-6-1.jpg', type: 'IMAGE', sortOrder: 0, createdAt: new Date('2024-01-12').toISOString() },
        { productId: 6, url: '/images/products/product-6-2.jpg', type: 'IMAGE', sortOrder: 1, createdAt: new Date('2024-01-12').toISOString() },
        { productId: 6, url: '/images/products/product-6-3.jpg', type: 'IMAGE', sortOrder: 2, createdAt: new Date('2024-01-12').toISOString() },
        { productId: 6, url: '/images/products/product-6-4.jpg', type: 'IMAGE', sortOrder: 3, createdAt: new Date('2024-01-12').toISOString() },

        // Product 7 - Sapphire Cocktail Dress
        { productId: 7, url: '/images/products/product-7-1.jpg', type: 'IMAGE', sortOrder: 0, createdAt: new Date('2024-01-13').toISOString() },
        { productId: 7, url: '/images/products/product-7-2.jpg', type: 'IMAGE', sortOrder: 1, createdAt: new Date('2024-01-13').toISOString() },
        { productId: 7, url: '/images/products/product-7-3.jpg', type: 'IMAGE', sortOrder: 2, createdAt: new Date('2024-01-13').toISOString() },
        { productId: 7, url: '/images/products/product-7-4.jpg', type: 'IMAGE', sortOrder: 3, createdAt: new Date('2024-01-13').toISOString() },

        // Product 8 - Pearl White Evening Gown
        { productId: 8, url: '/images/products/product-8-1.jpg', type: 'IMAGE', sortOrder: 0, createdAt: new Date('2024-01-13').toISOString() },
        { productId: 8, url: '/images/products/product-8-2.jpg', type: 'IMAGE', sortOrder: 1, createdAt: new Date('2024-01-13').toISOString() },
        { productId: 8, url: '/images/products/product-8-3.jpg', type: 'IMAGE', sortOrder: 2, createdAt: new Date('2024-01-13').toISOString() },
        { productId: 8, url: '/images/products/product-8-4.jpg', type: 'IMAGE', sortOrder: 3, createdAt: new Date('2024-01-13').toISOString() },

        // Silk Blouses (Products 9-12) - 3 images each
        // Product 9 - Classic White Silk Blouse
        { productId: 9, url: '/images/products/product-9-1.jpg', type: 'IMAGE', sortOrder: 0, createdAt: new Date('2024-01-14').toISOString() },
        { productId: 9, url: '/images/products/product-9-2.jpg', type: 'IMAGE', sortOrder: 1, createdAt: new Date('2024-01-14').toISOString() },
        { productId: 9, url: '/images/products/product-9-3.jpg', type: 'IMAGE', sortOrder: 2, createdAt: new Date('2024-01-14').toISOString() },

        // Product 10 - Champagne Drape Blouse
        { productId: 10, url: '/images/products/product-10-1.jpg', type: 'IMAGE', sortOrder: 0, createdAt: new Date('2024-01-14').toISOString() },
        { productId: 10, url: '/images/products/product-10-2.jpg', type: 'IMAGE', sortOrder: 1, createdAt: new Date('2024-01-14').toISOString() },
        { productId: 10, url: '/images/products/product-10-3.jpg', type: 'IMAGE', sortOrder: 2, createdAt: new Date('2024-01-14').toISOString() },

        // Product 11 - Navy Office Blouse
        { productId: 11, url: '/images/products/product-11-1.jpg', type: 'IMAGE', sortOrder: 0, createdAt: new Date('2024-01-15').toISOString() },
        { productId: 11, url: '/images/products/product-11-2.jpg', type: 'IMAGE', sortOrder: 1, createdAt: new Date('2024-01-15').toISOString() },
        { productId: 11, url: '/images/products/product-11-3.jpg', type: 'IMAGE', sortOrder: 2, createdAt: new Date('2024-01-15').toISOString() },

        // Product 12 - Burgundy Bow Blouse
        { productId: 12, url: '/images/products/product-12-1.jpg', type: 'IMAGE', sortOrder: 0, createdAt: new Date('2024-01-15').toISOString() },
        { productId: 12, url: '/images/products/product-12-2.jpg', type: 'IMAGE', sortOrder: 1, createdAt: new Date('2024-01-15').toISOString() },
        { productId: 12, url: '/images/products/product-12-3.jpg', type: 'IMAGE', sortOrder: 2, createdAt: new Date('2024-01-15').toISOString() },

        // Silk Bedding (Products 13-15) - 3 images each
        // Product 13 - Ivory Silk Sheet Set
        { productId: 13, url: '/images/products/product-13-1.jpg', type: 'IMAGE', sortOrder: 0, createdAt: new Date('2024-01-16').toISOString() },
        { productId: 13, url: '/images/products/product-13-2.jpg', type: 'IMAGE', sortOrder: 1, createdAt: new Date('2024-01-16').toISOString() },
        { productId: 13, url: '/images/products/product-13-3.jpg', type: 'IMAGE', sortOrder: 2, createdAt: new Date('2024-01-16').toISOString() },

        // Product 14 - Silver Silk Pillowcase Set
        { productId: 14, url: '/images/products/product-14-1.jpg', type: 'IMAGE', sortOrder: 0, createdAt: new Date('2024-01-16').toISOString() },
        { productId: 14, url: '/images/products/product-14-2.jpg', type: 'IMAGE', sortOrder: 1, createdAt: new Date('2024-01-16').toISOString() },
        { productId: 14, url: '/images/products/product-14-3.jpg', type: 'IMAGE', sortOrder: 2, createdAt: new Date('2024-01-16').toISOString() },

        // Product 15 - Charcoal Silk Duvet Cover
        { productId: 15, url: '/images/products/product-15-1.jpg', type: 'IMAGE', sortOrder: 0, createdAt: new Date('2024-01-17').toISOString() },
        { productId: 15, url: '/images/products/product-15-2.jpg', type: 'IMAGE', sortOrder: 1, createdAt: new Date('2024-01-17').toISOString() },
        { productId: 15, url: '/images/products/product-15-3.jpg', type: 'IMAGE', sortOrder: 2, createdAt: new Date('2024-01-17').toISOString() },

        // Accessories (Products 16-18) - 3 images each
        // Product 16 - Silk Eye Mask
        { productId: 16, url: '/images/products/product-16-1.jpg', type: 'IMAGE', sortOrder: 0, createdAt: new Date('2024-01-17').toISOString() },
        { productId: 16, url: '/images/products/product-16-2.jpg', type: 'IMAGE', sortOrder: 1, createdAt: new Date('2024-01-17').toISOString() },
        { productId: 16, url: '/images/products/product-16-3.jpg', type: 'IMAGE', sortOrder: 2, createdAt: new Date('2024-01-17').toISOString() },

        // Product 17 - Silk Scrunchie Set
        { productId: 17, url: '/images/products/product-17-1.jpg', type: 'IMAGE', sortOrder: 0, createdAt: new Date('2024-01-18').toISOString() },
        { productId: 17, url: '/images/products/product-17-2.jpg', type: 'IMAGE', sortOrder: 1, createdAt: new Date('2024-01-18').toISOString() },
        { productId: 17, url: '/images/products/product-17-3.jpg', type: 'IMAGE', sortOrder: 2, createdAt: new Date('2024-01-18').toISOString() },

        // Product 18 - Silk Travel Pouch
        { productId: 18, url: '/images/products/product-18-1.jpg', type: 'IMAGE', sortOrder: 0, createdAt: new Date('2024-01-18').toISOString() },
        { productId: 18, url: '/images/products/product-18-2.jpg', type: 'IMAGE', sortOrder: 1, createdAt: new Date('2024-01-18').toISOString() },
        { productId: 18, url: '/images/products/product-18-3.jpg', type: 'IMAGE', sortOrder: 2, createdAt: new Date('2024-01-18').toISOString() },
    ];

    await db.insert(productMedia).values(sampleProductMedia);
    
    console.log('✅ Product media seeder completed successfully - 63 images added for 18 products');
}

main().catch((error) => {
    console.error('❌ Seeder failed:', error);
});