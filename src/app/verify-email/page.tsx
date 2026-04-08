'use client';

import { Suspense, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';

function VerifyEmailRedirectContent() {
  const router = useRouter();
  const params = useSearchParams();

  useEffect(() => {
    const email = params.get('email');
    const verificationToken = params.get('verificationToken');

    const nextUrl = verificationToken
      ? `/verify-otp?email=${encodeURIComponent(email || '')}&token=${encodeURIComponent(verificationToken)}`
      : `/verify-otp${email ? `?email=${encodeURIComponent(email)}` : ''}`;

    router.replace(nextUrl);
  }, [params, router]);

  return <div className="p-10">Redirecting to verification...</div>;
}

export default function VerifyEmailRedirectPage() {
  return (
    <Suspense fallback={<div className="p-10">Redirecting to verification...</div>}>
      <VerifyEmailRedirectContent />
    </Suspense>
  );
}
