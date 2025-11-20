import { db } from '@/db';
import { storeSettings } from '@/db/schema';

async function main() {
    const settings = {
        bankName: "Your Bank Name",
        accountNumber: "0123456789",
        accountName: "Maison de Silk",
        phone: "+234 XXX XXX XXXX",
        email: "contact@maisondesilk.com",
        updatedAt: new Date().toISOString()
    };

    await db.insert(storeSettings).values(settings);
    
    console.log('✅ Store settings seeder completed successfully');
}

main().catch((error) => {
    console.error('❌ Seeder failed:', error);
});