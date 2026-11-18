import '@/styles/globals.css';

import TrendBar from '@/components/main/TrendBar';
import SearchSection from '@/components/main/SearchSection';

export default function MainPage() {
  return (
    <main className="flex min-h-screen w-full flex-col items-center justify-center gap-6 md:gap-12">
      <TrendBar />
      <SearchSection />
    </main>
  );
}
