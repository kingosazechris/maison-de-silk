import { Resend } from 'resend';

// Lazy initialization to avoid build-time errors
let resendInstance: Resend | null = null;

function getResendClient() {
  if (!resendInstance) {
    const apiKey = process.env.RESEND_API_KEY;
    if (!apiKey) {
      throw new Error('RESEND_API_KEY is not configured. Please add it to your environment variables.');
    }
    resendInstance = new Resend(apiKey);
  }
  return resendInstance;
}

// Export a proxy object that lazily initializes the client
const resend = {
  get emails() {
    return getResendClient().emails;
  }
};

export default resend;