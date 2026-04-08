'use client';

import { Suspense, useMemo, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { CreditCardIcon } from '@heroicons/react/24/outline';

const generateReference = () => `RUPAY-${Math.random().toString(36).slice(2, 8).toUpperCase()}-${Date.now().toString().slice(-4)}`;

function MockPaymentContent() {
  const searchParams = useSearchParams();
  const [reference, setReference] = useState(() => generateReference());
  const [copied, setCopied] = useState(false);

  const details = useMemo(() => ({
    title: searchParams.get('title') || 'Campus Event',
    amount: searchParams.get('amount') || '0',
    eventId: searchParams.get('eventId') || ''
  }), [searchParams]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(reference);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch (error) {
      setCopied(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F5F7FB] flex items-center justify-center p-6">
      <div className="w-full max-w-xl rounded-3xl bg-white p-8 shadow-xl">
        <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#253B5B] text-white">
          <CreditCardIcon className="h-8 w-8" />
        </div>

        <div className="text-center mb-8">
          <div className="text-sm font-semibold uppercase tracking-wide text-[#3A5BA0]">Mock RuPay Gateway</div>
          <h1 className="mt-2 text-3xl font-bold text-gray-900">Complete Demo Payment</h1>
          <p className="mt-3 text-gray-600">
            This is a local mock payment page for development. Use the generated reference below to confirm the event registration back in CampusConnect.
          </p>
        </div>

        <div className="rounded-2xl border border-gray-200 bg-gray-50 p-5 mb-6">
          <div className="flex items-center justify-between py-2">
            <span className="text-gray-600">Event</span>
            <span className="font-semibold text-gray-900">{details.title}</span>
          </div>
          <div className="flex items-center justify-between py-2">
            <span className="text-gray-600">Amount</span>
            <span className="font-semibold text-gray-900">₹{details.amount}</span>
          </div>
          {details.eventId && (
            <div className="flex items-center justify-between py-2">
              <span className="text-gray-600">Event ID</span>
              <span className="font-mono text-sm text-gray-800">{details.eventId}</span>
            </div>
          )}
        </div>

        <div className="rounded-2xl bg-[#253B5B] p-5 text-white mb-6">
          <div className="text-sm text-blue-100 mb-2">Transaction Reference</div>
          <div className="text-2xl font-bold tracking-wide break-all">{reference}</div>
          <button
            onClick={handleCopy}
            className="mt-4 rounded-lg bg-white px-4 py-2 text-sm font-medium text-[#253B5B] hover:bg-blue-50"
          >
            {copied ? 'Copied' : 'Copy Reference'}
          </button>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <button
            onClick={() => setReference(generateReference())}
            className="rounded-xl border border-[#253B5B] px-4 py-3 font-medium text-[#253B5B] hover:bg-gray-50"
          >
            Generate New Reference
          </button>
          <Link
            href="/events"
            className="rounded-xl bg-[#253B5B] px-4 py-3 text-center font-medium text-white hover:bg-[#3A5BA0]"
          >
            Back to Events
          </Link>
        </div>

        <p className="mt-6 text-sm text-gray-500">
          After payment, return to the event page and paste the transaction reference when CampusConnect asks for it.
        </p>
      </div>
    </div>
  );
}

export default function MockPaymentPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#F5F7FB]" />}>
      <MockPaymentContent />
    </Suspense>
  );
}
