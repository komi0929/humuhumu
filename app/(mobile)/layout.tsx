export default function MobileLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center p-0 bg-gray-50">
      <div className="w-full max-w-[480px] h-dvh flex flex-col bg-[#f0f4f8] relative shadow-xl">
        {children}
      </div>
    </div>
  );
}
