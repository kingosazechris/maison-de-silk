import { db } from '@/db';
import { users } from '@/db/schema';

async function main() {
    const sampleUsers = [
        {
            email: 'admin@maisondesilk.com',
            password: null,
            name: 'Admin User',
            phone: '+1-555-0100',
            address: '123 Admin Street, New York, NY 10001',
            role: 'ADMIN',
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
        },
        {
            email: 'sarah.chen@maisondesilk.com',
            password: null,
            name: 'Sarah Chen',
            phone: '+1-555-0101',
            address: '456 Management Ave, New York, NY 10002',
            role: 'ADMIN',
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
        },
        {
            email: 'emily.rodriguez@example.com',
            password: null,
            name: 'Emily Rodriguez',
            phone: '+1-555-0201',
            address: '789 Elm Street, Los Angeles, CA 90001',
            role: 'CUSTOMER',
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
        },
        {
            email: 'michael.t@example.com',
            password: null,
            name: 'Michael Thompson',
            phone: '+1-555-0202',
            address: '321 Oak Avenue, San Francisco, CA 94102',
            role: 'CUSTOMER',
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
        },
        {
            email: 'jessica.liu@example.com',
            password: null,
            name: 'Jessica Liu',
            phone: '+1-555-0203',
            address: '654 Pine Road, Seattle, WA 98101',
            role: 'CUSTOMER',
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
        },
        {
            email: 'david.park@example.com',
            password: null,
            name: 'David Park',
            phone: '+1-555-0204',
            address: '987 Maple Drive, Austin, TX 78701',
            role: 'CUSTOMER',
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
        },
        {
            email: 'sophia.m@example.com',
            password: null,
            name: 'Sophia Martinez',
            phone: '+1-555-0205',
            address: '147 Cedar Lane, Miami, FL 33101',
            role: 'CUSTOMER',
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
        },
        {
            email: 'james.wilson@example.com',
            password: null,
            name: 'James Wilson',
            phone: '+1-555-0206',
            address: '258 Birch Boulevard, Boston, MA 02101',
            role: 'CUSTOMER',
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
        },
    ];

    await db.insert(users).values(sampleUsers);
    
    console.log('✅ Users seeder completed successfully');
}

main().catch((error) => {
    console.error('❌ Seeder failed:', error);
});