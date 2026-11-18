import Link from 'next/link';
import LogoStar from '@/components/ui/logo/LogoStar';

interface LogoProps {
  type?: 'main' | 'hero';
}

/** main: 첫 화면 가운데의 큰 흰 로고(별 위, 글자 아래). 그 밖: 머리글 왼쪽의 작은 가로 로고. */
const Logo = ({ type }: LogoProps) => {
  if (type === 'main') {
    return (
      <Link href="/" className="flex flex-col items-center">
        <LogoStar className="-mb-1 h-8 w-8 md:h-11 md:w-11" />
        <h1 className="text-center text-2xl font-extrabold tracking-tight text-white md:text-4xl">
          Fact Seeker
        </h1>
      </Link>
    );
  }
  return (
    <Link href="/" className="flex items-center gap-1.5">
      <LogoStar className="h-6 w-6 md:h-7 md:w-7" />
      <span className="text-primary-normal text-lg font-extrabold tracking-tight md:text-xl">
        Fact Seeker
      </span>
    </Link>
  );
};

export default Logo;
