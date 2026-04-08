'use client';

import { useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';

export default function VerifyEmailRedirectPage() {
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
