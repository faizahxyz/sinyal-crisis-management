import React, { useEffect, useRef, useState } from 'react';
import { Monitor, Moon, Sun } from 'lucide-react';
import { ThemePreference } from '../types';

interface ThemeSwitcherProps {
  preference: ThemePreference;
  resolvedTheme: 'light' | 'dark';
  onChange: (pref: ThemePreference) => void;
  variant?: 'dropdown' | 'segmented';
}

export const ThemeSwitcher: React.FC<ThemeSwitcherProps> = ({
  preference,
  resolvedTheme,
  onChange,
  variant = 'dropdown',
}) => {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  if (variant === 'segmented') {
    const options: { value: ThemePreference; label: string; icon: React.ReactNode }[] = [
      { value: 'light', label: 'Terang', icon: <Sun className="w-3.5 h-3.5" /> },
      { value: 'dark', label: 'Gelap', icon: <Moon className="w-3.5 h-3.5" /> },
      { value: 'system', label: 'Sistem', icon: <Monitor className="w-3.5 h-3.5" /> },
    ];
    return (
      <div
        className="inline-flex items-center p-1 rounded-[8px] border border-[#DCE2D9] dark:border-[#34483E] bg-[#F6F5EF] dark:bg-[#101D19] w-full"
        role="group"
        aria-label="Pengaturan tema tampilan"
      >
        {options.map((opt) => {
          const active = preference === opt.value;
          return (
            <button
              key={opt.value}
              type="button"
              onClick={() => onChange(opt.value)}
              className={`flex-1 inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-[6px] transition-colors whitespace-nowrap ${
                active
                  ? 'bg-[#FFFFFF] dark:bg-[#192C25] text-[#193F38] dark:text-[#D8E99B] border border-[#DCE2D9] dark:border-[#34483E]'
                  : 'text-[#536059] dark:text-[#A9B9AF] hover:text-[#202824] dark:hover:text-[#F6F5EF]'
              }`}
            >
              {opt.icon}
              <span>{opt.label}</span>
            </button>
          );
        })}
      </div>
    );
  }

  return (
    <div className="relative" ref={containerRef}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-label="Pengaturan tema"
        title="Pengaturan tema (Terang / Gelap / Sistem)"
        className="inline-flex items-center justify-center gap-1.5 h-9 px-2.5 rounded-[8px] border border-[#DCE2D9] dark:border-[#34483E] bg-[#FFFFFF] dark:bg-[#192C25] text-[#202824] dark:text-[#F6F5EF] hover:border-[#193F38] dark:hover:border-[#D8E99B] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
      >
        {resolvedTheme === 'dark' ? (
          <Moon className="w-4 h-4 text-[#D8E99B]" />
        ) : (
          <Sun className="w-4 h-4 text-[#193F38]" />
        )}
        <span className="sr-only sm:not-sr-only sm:text-xs sm:font-medium">
          {preference === 'light'
            ? 'Light'
            : preference === 'dark'
              ? 'Dark'
              : 'Sistem'}
        </span>
      </button>

      {open && (
        <div
          className="absolute right-0 mt-2 w-44 rounded-[8px] border border-[#DCE2D9] dark:border-[#34483E] bg-[#FFFFFF] dark:bg-[#192C25] p-1 z-50"
          role="menu"
        >
          <button
            type="button"
            onClick={() => {
              onChange('light');
              setOpen(false);
            }}
            className={`w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium rounded-[6px] text-left transition-colors ${
              preference === 'light'
                ? 'bg-[#E1E9DF] dark:bg-[#22382F] text-[#193F38] dark:text-[#D8E99B]'
                : 'text-[#202824] dark:text-[#F6F5EF] hover:bg-[#F6F5EF] dark:hover:bg-[#101D19]'
            }`}
          >
            <Sun className="w-3.5 h-3.5 shrink-0" />
            <span>Light Mode</span>
          </button>
          <button
            type="button"
            onClick={() => {
              onChange('dark');
              setOpen(false);
            }}
            className={`w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium rounded-[6px] text-left transition-colors ${
              preference === 'dark'
                ? 'bg-[#E1E9DF] dark:bg-[#22382F] text-[#193F38] dark:text-[#D8E99B]'
                : 'text-[#202824] dark:text-[#F6F5EF] hover:bg-[#F6F5EF] dark:hover:bg-[#101D19]'
            }`}
          >
            <Moon className="w-3.5 h-3.5 shrink-0" />
            <span>Dark Mode</span>
          </button>
          <button
            type="button"
            onClick={() => {
              onChange('system');
              setOpen(false);
            }}
            className={`w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium rounded-[6px] text-left transition-colors ${
              preference === 'system'
                ? 'bg-[#E1E9DF] dark:bg-[#22382F] text-[#193F38] dark:text-[#D8E99B]'
                : 'text-[#202824] dark:text-[#F6F5EF] hover:bg-[#F6F5EF] dark:hover:bg-[#101D19]'
            }`}
          >
            <Monitor className="w-3.5 h-3.5 shrink-0" />
            <span>System Default</span>
          </button>
        </div>
      )}
    </div>
  );
};
