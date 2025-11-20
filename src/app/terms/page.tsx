import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function TermsPage() {
  return (
    <div className="container max-w-4xl py-12">
      <div className="space-y-8">
        <div className="space-y-2">
          <h1 className="text-3xl font-bold tracking-tight">Terms and Conditions</h1>
          <p className="text-sm text-muted-foreground">
            Last updated: {new Date().toLocaleDateString()}
          </p>
        </div>

        <div className="prose prose-sm max-w-none space-y-6">
          <section>
            <h2 className="text-xl font-semibold mb-3">1. Acceptance of Terms</h2>
            <p className="text-muted-foreground leading-relaxed">
              By accessing and using Maison de Silk&apos;s website and services, you accept and agree to be bound by the terms and provisions of this agreement. If you do not agree to these terms, please do not use our services.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-3">2. Use of Services</h2>
            <p className="text-muted-foreground leading-relaxed mb-3">
              You may use our services only as permitted by law. You agree not to:
            </p>
            <ul className="list-disc pl-6 space-y-2 text-muted-foreground">
              <li>Use our services for any illegal or unauthorized purpose</li>
              <li>Attempt to gain unauthorized access to our systems or networks</li>
              <li>Interfere with or disrupt the integrity or performance of our services</li>
              <li>Create multiple accounts for fraudulent purposes</li>
              <li>Share your account credentials with third parties</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-3">3. Account Registration</h2>
            <p className="text-muted-foreground leading-relaxed">
              When creating an account, you must provide accurate and complete information. You are responsible for maintaining the confidentiality of your account credentials and for all activities that occur under your account. You must notify us immediately of any unauthorized use of your account.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-3">4. Orders and Payments</h2>
            <p className="text-muted-foreground leading-relaxed mb-3">
              By placing an order through our website, you agree that:
            </p>
            <ul className="list-disc pl-6 space-y-2 text-muted-foreground">
              <li>All product information is accurate at the time of ordering</li>
              <li>You will provide valid payment information</li>
              <li>You authorize us to charge the payment method for the total order amount</li>
              <li>Orders are subject to availability and acceptance</li>
              <li>We reserve the right to refuse or cancel orders at our discretion</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-3">5. Bank Transfer Payments</h2>
            <p className="text-muted-foreground leading-relaxed">
              For bank transfer payments, you must upload a valid payment receipt. We will verify the payment before processing your order. Orders will not be shipped until payment is confirmed. Processing time may take 1-3 business days.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-3">6. Shipping and Delivery</h2>
            <p className="text-muted-foreground leading-relaxed">
              We aim to process and ship orders within 2-5 business days after payment confirmation. Delivery times vary based on location. We are not responsible for delays caused by shipping carriers or customs. Risk of loss passes to you upon delivery to the carrier.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-3">7. Returns and Refunds</h2>
            <p className="text-muted-foreground leading-relaxed">
              Returns are accepted within 14 days of delivery for unused items in original packaging. Custom or personalized items cannot be returned. Refunds will be processed within 7-10 business days after receiving the returned item. Shipping costs are non-refundable unless the item is defective.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-3">8. Intellectual Property</h2>
            <p className="text-muted-foreground leading-relaxed">
              All content on this website, including text, images, logos, and designs, is the property of Maison de Silk and is protected by copyright and trademark laws. You may not use, reproduce, or distribute any content without our written permission.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-3">9. Privacy and Data Protection</h2>
            <p className="text-muted-foreground leading-relaxed">
              We collect and process personal information in accordance with our Privacy Policy. By using our services, you consent to our data collection and processing practices. We implement appropriate security measures to protect your information but cannot guarantee absolute security.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-3">10. Limitation of Liability</h2>
            <p className="text-muted-foreground leading-relaxed">
              To the fullest extent permitted by law, Maison de Silk shall not be liable for any indirect, incidental, special, consequential, or punitive damages arising from your use of our services. Our total liability shall not exceed the amount you paid for the products or services in question.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-3">11. Modifications to Terms</h2>
            <p className="text-muted-foreground leading-relaxed">
              We reserve the right to modify these terms at any time. Changes will be effective immediately upon posting on our website. Your continued use of our services after changes are posted constitutes acceptance of the modified terms.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-3">12. Governing Law</h2>
            <p className="text-muted-foreground leading-relaxed">
              These terms shall be governed by and construed in accordance with the laws of Nigeria. Any disputes arising from these terms shall be subject to the exclusive jurisdiction of the courts of Nigeria.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-3">13. Contact Information</h2>
            <p className="text-muted-foreground leading-relaxed">
              If you have any questions about these Terms and Conditions, please contact us at:
            </p>
            <p className="text-muted-foreground leading-relaxed mt-3">
              Email: contactmaisondesilk@gmail.com<br />
              Website: Maison de Silk
            </p>
          </section>
        </div>

        <div className="pt-6 border-t">
          <Button asChild>
            <Link href="/register">Back to Registration</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
