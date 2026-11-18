import { FaSearch } from 'react-icons/fa';

interface SearchBarProps {
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  placeHolder: string;
  onClick: () => void;
  onKeyDown?: (e: React.KeyboardEvent<HTMLInputElement>) => void;
  loading?: boolean;
}

/** 주소 입력창 + 분석 버튼. 첫 화면의 어두운 배경 위에 흰 알약 모양으로 놓인다. */
const Search: React.FC<SearchBarProps> = ({
  value,
  onChange,
  placeHolder,
  onKeyDown,
  onClick,
  loading,
}) => {
  return (
    <div className="focus-within:ring-primary-light/60 flex w-full items-center gap-2 rounded-full bg-white p-1.5 pl-5 shadow-[0_8px_30px_rgba(0,0,0,0.35)] ring-4 ring-transparent transition md:p-2 md:pl-7">
      <FaSearch className="shrink-0 text-gray-400" aria-hidden />
      <input
        type="url"
        inputMode="url"
        aria-label="분석할 주소"
        value={value}
        onChange={onChange}
        onKeyDown={onKeyDown}
        placeholder={placeHolder}
        className="text-black-normal min-w-0 flex-1 bg-transparent py-2 text-sm text-ellipsis placeholder:text-gray-400 md:text-lg"
      />
      <button
        type="button"
        onClick={onClick}
        disabled={loading}
        className="bg-primary-normal shrink-0 cursor-pointer rounded-full px-4 py-2.5 text-sm font-bold text-white transition hover:brightness-110 disabled:cursor-wait disabled:opacity-70 md:px-7 md:py-3 md:text-base"
      >
        {loading ? '요청 중…' : '분석하기'}
      </button>
    </div>
  );
};

export default Search;
