import Header from '@/components/layout/Header';

export default function MainLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="bg-main-gradient-mobile md:bg-main-gradient-desktop">
      <Header variant="main" />
      <main>{children}</main>
    </div>
  );
}
