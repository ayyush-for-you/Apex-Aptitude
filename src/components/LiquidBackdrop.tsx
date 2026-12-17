const BG_IMAGE_URL =
  'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20260704_143500_a76b8e64-2c69-4683-80e7-2bb060a921d6.png&w=1280&q=85';

export function LiquidBackdrop() {
  return (
    <div
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-[#8a9aaa]"
      aria-hidden="true"
    >
      <img
        src={BG_IMAGE_URL}
        alt=""
        className="h-full w-full object-cover"
        style={{ filter: 'blur(12px)', transform: 'scale(1.1)' }}
      />
      <div className="absolute inset-0 bg-[#8a9aaa]/30" />
      <div className="absolute inset-0 bg-slate-950/35" />
    </div>
  );
}
