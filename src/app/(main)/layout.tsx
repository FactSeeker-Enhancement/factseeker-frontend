import Header from '@/components/layout/Header';

export default function MainLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex flex-1 flex-col bg-[var(--hero-top)]">
      <Header variant="main" />
      <main className="flex flex-1 flex-col">{children}</main>
    </div>
  );
}
