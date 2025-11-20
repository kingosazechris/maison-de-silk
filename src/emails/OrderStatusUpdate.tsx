import {
  Body,
  Container,
  Head,
  Heading,
  Hr,
  Html,
  Img,
  Link,
  Preview,
  Section,
  Text,
} from '@react-email/components';

interface OrderStatusUpdateEmailProps {
  orderNumber: string;
  customerName: string;
  status: string;
  trackingUrl: string;
  estimatedDelivery?: string;
}

const getStatusInfo = (status: string) => {
  const statusMap: Record<string, { title: string; message: string; emoji: string }> = {
    PENDING: {
      title: 'Order Received',
      message: 'We have received your order and are waiting for payment confirmation.',
      emoji: '📦',
    },
    PAYMENT_SUBMITTED: {
      title: 'Payment Received',
      message: 'Your payment receipt has been uploaded. Our team is verifying it now.',
      emoji: '💳',
    },
    PAYMENT_VERIFIED: {
      title: 'Payment Confirmed',
      message: 'Your payment has been verified! We are now preparing your order.',
      emoji: '✅',
    },
    PROCESSING: {
      title: 'Order Being Prepared',
      message: 'Your luxurious silk items are being carefully prepared for shipment.',
      emoji: '📦',
    },
    SHIPPED: {
      title: 'Order Shipped',
      message: 'Great news! Your order has been shipped and is on its way to you.',
      emoji: '🚚',
    },
    DELIVERED: {
      title: 'Order Delivered',
      message: 'Your order has been delivered! We hope you love your new silk items.',
      emoji: '🎉',
    },
    CANCELLED: {
      title: 'Order Cancelled',
      message: 'Your order has been cancelled. If you have any questions, please contact us.',
      emoji: '❌',
    },
  };

  return statusMap[status] || {
    title: 'Order Update',
    message: 'There has been an update to your order.',
    emoji: '📬',
  };
};

export const OrderStatusUpdateEmail = ({
  orderNumber,
  customerName,
  status,
  trackingUrl,
  estimatedDelivery,
}: OrderStatusUpdateEmailProps) => {
  const statusInfo = getStatusInfo(status);

  return (
    <Html>
      <Head />
      <Preview>{statusInfo.emoji} {statusInfo.title} - Order {orderNumber}</Preview>
      <Body style={main}>
        <Container style={container}>
          {/* Logo */}
          <Section style={logoSection}>
            <Img
              src="https://slelguoygbfzlpylpxfs.supabase.co/storage/v1/render/image/public/document-uploads/IMG-20250724-WA0022-1762359966927.jpg"
              width="180"
              height="72"
              alt="Maison de Silk"
              style={logo}
            />
          </Section>

          {/* Header with Emoji */}
          <Section style={header}>
            <Text style={emojiText}>{statusInfo.emoji}</Text>
            <Heading style={heading}>{statusInfo.title}</Heading>
            <Text style={paragraph}>
              Hi {customerName},
            </Text>
            <Text style={paragraph}>
              {statusInfo.message}
            </Text>
          </Section>

          <Hr style={hr} />

          {/* Order Number */}
          <Section style={section}>
            <Text style={orderNumberText}>
              Order Number: <strong>{orderNumber}</strong>
            </Text>
            <Text style={statusBadge}>
              Status: <span style={statusText}>{status.replace(/_/g, ' ')}</span>
            </Text>
            {estimatedDelivery && (
              <Text style={deliveryText}>
                Estimated Delivery: {estimatedDelivery}
              </Text>
            )}
          </Section>

          <Hr style={hr} />

          {/* Progress Indicator */}
          <Section style={section}>
            <Text style={sectionTitle}>Order Progress</Text>
            <div style={progressContainer}>
              {['PENDING', 'PAYMENT_VERIFIED', 'PROCESSING', 'SHIPPED', 'DELIVERED'].map((step, index) => {
                const currentIndex = ['PENDING', 'PAYMENT_SUBMITTED', 'PAYMENT_VERIFIED', 'PROCESSING', 'SHIPPED', 'DELIVERED'].indexOf(status);
                const stepIndex = ['PENDING', 'PAYMENT_SUBMITTED', 'PAYMENT_VERIFIED', 'PROCESSING', 'SHIPPED', 'DELIVERED'].indexOf(step);
                const isActive = stepIndex <= currentIndex;
                
                return (
                  <div key={step} style={progressStep}>
                    <div style={isActive ? progressDotActive : progressDot}></div>
                    <Text style={isActive ? progressLabelActive : progressLabel}>
                      {step === 'PENDING' && 'Order Created'}
                      {step === 'PAYMENT_VERIFIED' && 'Payment Confirmed'}
                      {step === 'PROCESSING' && 'Being Prepared'}
                      {step === 'SHIPPED' && 'Shipped'}
                      {step === 'DELIVERED' && 'Delivered'}
                    </Text>
                  </div>
                );
              })}
            </div>
          </Section>

          {/* Track Order Button */}
          <Section style={buttonSection}>
            <Link href={trackingUrl} style={button}>
              Track Your Order
            </Link>
          </Section>

          <Hr style={hr} />

          {/* Footer */}
          <Section style={footer}>
            <Text style={footerText}>
              Questions? Contact us at contactmaisondesilk@gmail.com or +234 704 117 1777
            </Text>
            <Text style={footerText}>
              Where Comfort Meets Couture
            </Text>
          </Section>
        </Container>
      </Body>
    </Html>
  );
};

// Styles
const main = {
  backgroundColor: '#f6f5f3',
  fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
};

const container = {
  margin: '0 auto',
  padding: '20px 0 48px',
  maxWidth: '600px',
  backgroundColor: '#ffffff',
};

const logoSection = {
  padding: '20px 0',
  textAlign: 'center' as const,
};

const logo = {
  margin: '0 auto',
};

const header = {
  padding: '20px 24px',
  textAlign: 'center' as const,
};

const emojiText = {
  fontSize: '48px',
  margin: '0 0 16px',
};

const heading = {
  fontSize: '28px',
  fontWeight: 'bold',
  color: '#8b7355',
  textAlign: 'center' as const,
  margin: '0 0 20px',
};

const paragraph = {
  fontSize: '16px',
  lineHeight: '24px',
  color: '#4a4238',
  margin: '0 0 10px',
  textAlign: 'center' as const,
};

const section = {
  padding: '16px 24px',
};

const sectionTitle = {
  fontSize: '18px',
  fontWeight: 'bold',
  color: '#4a4238',
  margin: '0 0 16px',
};

const orderNumberText = {
  fontSize: '16px',
  color: '#4a4238',
  margin: '0 0 8px',
  textAlign: 'center' as const,
};

const statusBadge = {
  fontSize: '16px',
  color: '#4a4238',
  margin: '0 0 8px',
  textAlign: 'center' as const,
};

const statusText = {
  color: '#8b7355',
  fontWeight: 'bold' as const,
  textTransform: 'uppercase' as const,
};

const deliveryText = {
  fontSize: '14px',
  color: '#6b6256',
  margin: '0',
  textAlign: 'center' as const,
};

const progressContainer = {
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'flex-start',
  gap: '8px',
};

const progressStep = {
  flex: '1',
  textAlign: 'center' as const,
};

const progressDot = {
  width: '16px',
  height: '16px',
  borderRadius: '50%',
  backgroundColor: '#d4cfc6',
  margin: '0 auto 8px',
};

const progressDotActive = {
  width: '16px',
  height: '16px',
  borderRadius: '50%',
  backgroundColor: '#8b7355',
  margin: '0 auto 8px',
};

const progressLabel = {
  fontSize: '11px',
  color: '#6b6256',
  margin: '0',
  lineHeight: '14px',
};

const progressLabelActive = {
  fontSize: '11px',
  color: '#8b7355',
  fontWeight: 'bold' as const,
  margin: '0',
  lineHeight: '14px',
};

const buttonSection = {
  padding: '24px',
  textAlign: 'center' as const,
};

const button = {
  backgroundColor: '#8b7355',
  borderRadius: '8px',
  color: '#ffffff',
  fontSize: '16px',
  fontWeight: 'bold',
  textDecoration: 'none',
  textAlign: 'center' as const,
  display: 'inline-block',
  padding: '14px 32px',
};

const hr = {
  borderColor: '#d4cfc6',
  margin: '0',
};

const footer = {
  padding: '24px',
  textAlign: 'center' as const,
};

const footerText = {
  fontSize: '14px',
  color: '#6b6256',
  margin: '0 0 8px',
};

export default OrderStatusUpdateEmail;
