declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => {
      open: () => void;
    };
  }
}

const RAZORPAY_SCRIPT_URL = 'https://checkout.razorpay.com/v1/checkout.js';

let razorpayScriptPromise: Promise<boolean> | null = null;

const loadRazorpayScript = () => {
  if (typeof window === 'undefined') {
    return Promise.resolve(false);
  }

  if (window.Razorpay) {
    return Promise.resolve(true);
  }

  if (razorpayScriptPromise) {
    return razorpayScriptPromise;
  }

  razorpayScriptPromise = new Promise((resolve) => {
    const script = document.createElement('script');
    script.src = RAZORPAY_SCRIPT_URL;
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });

  return razorpayScriptPromise;
};

interface CheckoutArgs {
  eventId: string;
  amount: number;
  title: string;
  onSuccess?: (message?: string) => Promise<void> | void;
}

export const startRazorpayCheckout = async ({
  eventId,
  amount,
  title,
  onSuccess
}: CheckoutArgs) => {
  const token = localStorage.getItem('token');
  if (!token) {
    throw new Error('You need to login to continue with payment');
  }

  const scriptLoaded = await loadRazorpayScript();
  if (!scriptLoaded || !window.Razorpay) {
    throw new Error('Unable to load Razorpay checkout');
  }

  const apiBaseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

  const orderResponse = await fetch(`${apiBaseUrl}/api/payments/create-order`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify({ eventId, amount })
  });

  const orderResult = await orderResponse.json();
  if (!orderResponse.ok) {
    throw new Error(orderResult.error || 'Failed to create Razorpay order');
  }

  const {
    order: { orderId, amount: orderAmount, currency },
    keyId
  } = orderResult.data;

  await new Promise<void>((resolve, reject) => {
    const razorpay = new window.Razorpay!({
      key: keyId,
      amount: orderAmount,
      currency,
      name: 'CampusConnect',
      description: `Registration for ${title}`,
      order_id: orderId,
      theme: {
        color: '#253B5B'
      },
      handler: async (response: {
        razorpay_order_id: string;
        razorpay_payment_id: string;
        razorpay_signature: string;
      }) => {
        try {
          const verifyResponse = await fetch(`${apiBaseUrl}/api/payments/verify`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${token}`
            },
            body: JSON.stringify({
              razorpayOrderId: response.razorpay_order_id,
              razorpayPaymentId: response.razorpay_payment_id,
              razorpaySignature: response.razorpay_signature,
              eventId
            })
          });

          const verifyResult = await verifyResponse.json();
          if (!verifyResponse.ok) {
            throw new Error(verifyResult.error || 'Payment verification failed');
          }

          await onSuccess?.(verifyResult.message);
          resolve();
        } catch (error) {
          reject(error);
        }
      },
      modal: {
        ondismiss: () => reject(new Error('Payment was cancelled'))
      }
    });

    razorpay.open();
  });
};
