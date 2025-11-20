import { db } from '@/db';
import { orderItems } from '@/db/schema';

async function main() {
    const sampleOrderItems = [
        // ORDER 1 (orderId: 1, total: $547)
        {
            orderId: 1,
            skuId: 1,
            productName: 'Midnight Bloom Silk Scarf',
            variantName: 'Ivory',
            quantity: 2,
            price: 189.00,
            createdAt: new Date('2024-01-15T14:30:00').toISOString(),
        },
        {
            orderId: 1,
            skuId: 13,
            productName: 'Pearl Essence Silk Blouse',
            variantName: 'Medium',
            quantity: 1,
            price: 169.00,
            createdAt: new Date('2024-01-15T14:30:00').toISOString(),
        },
        // ORDER 2 (orderId: 2, total: $897)
        {
            orderId: 2,
            skuId: 17,
            productName: 'Aurora Silk Evening Dress',
            variantName: 'Medium',
            quantity: 1,
            price: 899.00,
            createdAt: new Date('2024-01-18T10:15:00').toISOString(),
        },
        // ORDER 3 (orderId: 3, total: $378)
        {
            orderId: 3,
            skuId: 9,
            productName: 'Ocean Breeze Silk Wrap',
            variantName: 'Navy',
            quantity: 1,
            price: 249.00,
            createdAt: new Date('2024-01-20T16:45:00').toISOString(),
        },
        {
            orderId: 3,
            skuId: 37,
            productName: 'Executive Silk Shirt',
            variantName: 'Large',
            quantity: 1,
            price: 129.00,
            createdAt: new Date('2024-01-20T16:45:00').toISOString(),
        },
        // ORDER 4 (orderId: 4, total: $1247)
        {
            orderId: 4,
            skuId: 21,
            productName: 'Empress Silk Gown',
            variantName: 'Large',
            quantity: 1,
            price: 799.00,
            createdAt: new Date('2024-01-22T11:20:00').toISOString(),
        },
        {
            orderId: 4,
            skuId: 45,
            productName: 'Cloud Nine Silk Sheet Set',
            variantName: 'King Size',
            quantity: 1,
            price: 449.00,
            createdAt: new Date('2024-01-22T11:20:00').toISOString(),
        },
        // ORDER 5 (orderId: 5, total: $627)
        {
            orderId: 5,
            skuId: 25,
            productName: 'Cascade Sleeve Silk Top',
            variantName: 'Small',
            quantity: 1,
            price: 299.00,
            createdAt: new Date('2024-01-25T09:30:00').toISOString(),
        },
        {
            orderId: 5,
            skuId: 41,
            productName: 'Moonlight Silk Pillowcase Set',
            variantName: 'Standard',
            quantity: 2,
            price: 129.00,
            createdAt: new Date('2024-01-25T09:30:00').toISOString(),
        },
        // ORDER 6 (orderId: 6, total: $448)
        {
            orderId: 6,
            skuId: 5,
            productName: 'Golden Sunset Square Scarf',
            variantName: 'Blush',
            quantity: 1,
            price: 349.00,
            createdAt: new Date('2024-01-28T15:10:00').toISOString(),
        },
        {
            orderId: 6,
            skuId: 52,
            productName: 'Executive Silk Pocket Square',
            variantName: 'Navy',
            quantity: 1,
            price: 89.00,
            createdAt: new Date('2024-01-28T15:10:00').toISOString(),
        },
        // ORDER 7 (orderId: 7, total: $278)
        {
            orderId: 7,
            skuId: 43,
            productName: 'Moonlight Silk Pillowcase Set',
            variantName: 'King Size',
            quantity: 1,
            price: 149.00,
            createdAt: new Date('2024-02-01T13:25:00').toISOString(),
        },
        {
            orderId: 7,
            skuId: 54,
            productName: 'Dreamer\'s Silk Sleep Mask',
            variantName: 'Champagne',
            quantity: 1,
            price: 99.00,
            createdAt: new Date('2024-02-01T13:25:00').toISOString(),
        },
        // ORDER 8 (orderId: 8, total: $1096)
        {
            orderId: 8,
            skuId: 18,
            productName: 'Aurora Silk Evening Dress',
            variantName: 'Large',
            quantity: 1,
            price: 899.00,
            createdAt: new Date('2024-02-03T10:40:00').toISOString(),
        },
        {
            orderId: 8,
            skuId: 3,
            productName: 'Midnight Bloom Silk Scarf',
            variantName: 'Navy',
            quantity: 1,
            price: 189.00,
            createdAt: new Date('2024-02-03T10:40:00').toISOString(),
        },
        // ORDER 9 (orderId: 9, total: $189) - CANCELLED
        {
            orderId: 9,
            skuId: 1,
            productName: 'Midnight Bloom Silk Scarf',
            variantName: 'Ivory',
            quantity: 1,
            price: 189.00,
            createdAt: new Date('2024-02-05T14:15:00').toISOString(),
        },
        // ORDER 10 (orderId: 10, total: $349) - Guest order
        {
            orderId: 10,
            skuId: 6,
            productName: 'Golden Sunset Square Scarf',
            variantName: 'Sage',
            quantity: 1,
            price: 349.00,
            createdAt: new Date('2024-02-07T16:50:00').toISOString(),
        },
        // ORDER 11 (orderId: 11, total: $697)
        {
            orderId: 11,
            skuId: 29,
            productName: 'Bohemian Silk Tunic',
            variantName: 'Medium',
            quantity: 1,
            price: 249.00,
            createdAt: new Date('2024-02-10T11:30:00').toISOString(),
        },
        {
            orderId: 11,
            skuId: 47,
            productName: 'Royal Rest Silk Duvet Cover',
            variantName: 'Queen Size',
            quantity: 1,
            price: 399.00,
            createdAt: new Date('2024-02-10T11:30:00').toISOString(),
        },
        // ORDER 12 (orderId: 12, total: $827)
        {
            orderId: 12,
            skuId: 19,
            productName: 'Celestial Night Slip Dress',
            variantName: 'Small',
            quantity: 1,
            price: 449.00,
            createdAt: new Date('2024-02-12T09:20:00').toISOString(),
        },
        {
            orderId: 12,
            skuId: 33,
            productName: 'Executive Silk Shirt',
            variantName: 'Medium',
            quantity: 2,
            price: 189.00,
            createdAt: new Date('2024-02-12T09:20:00').toISOString(),
        },
    ];

    await db.insert(orderItems).values(sampleOrderItems);
    
    console.log('✅ Order items seeder completed successfully');
}

main().catch((error) => {
    console.error('❌ Seeder failed:', error);
});