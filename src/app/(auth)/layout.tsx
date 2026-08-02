import { AuthPanel } from "./_components/auth-panel";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="grid min-h-dvh lg:grid-cols-2">
      {/* Left panel — branding */}
      <div className="relative hidden lg:block">
        <AuthPanel />
      </div>

      {/* Right panel — forms */}
      <div className="relative z-10 flex items-center justify-center bg-background p-6 sm:p-10">
        <div className="w-full max-w-[400px]">{children}</div>
      </div>
    </div>
  );
}
