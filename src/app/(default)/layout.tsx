import Header from '@/components/layout/Header';

export default function DefaultGroupLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Header />
      <main className="mt-4 flex flex-1 flex-col">{children}</main>
    </>
  );
}
