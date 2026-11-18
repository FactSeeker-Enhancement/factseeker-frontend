import { FaRegEnvelope } from 'react-icons/fa';

const Footer = () => {
  return (
    <footer className="border-gray-normal/70 text-gray-strong w-full border-t bg-white text-xs">
      <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-2 px-4 py-4 md:px-8">
        <p>© 2025 Fact Seeker</p>
        <a
          href="mailto:factseeker60@gmail.com"
          className="hover:text-black-normal flex items-center gap-2 transition"
        >
          <FaRegEnvelope />
          factseeker60@gmail.com
        </a>
      </div>
    </footer>
  );
};

export default Footer;
