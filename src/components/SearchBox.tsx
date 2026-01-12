import { useState, useRef, useEffect } from 'react';
import { useTheme } from '../contexts/ThemeContext';

interface SearchBoxProps {
  onSearch: (query: string) => Promise<void>;
}

export const SearchBox: React.FC<SearchBoxProps> = ({ onSearch }) => {
  const [query, setQuery] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [history, setHistory] = useState<string[]>([]);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const { isDarkMode } = useTheme();

  const HISTORY_KEY = 'pansou_search_history';
  const MAX_HISTORY = 10;

  useEffect(() => {
    try {
      const raw = localStorage.getItem(HISTORY_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        setHistory(parsed.filter((x) => typeof x === 'string') as string[]);
      }
    } catch {
      setHistory([]);
    }
  }, []);

  useEffect(() => {
    const onPointerDown = (e: MouseEvent) => {
      if (!wrapperRef.current) return;
      if (!wrapperRef.current.contains(e.target as Node)) {
        setIsDropdownOpen(false);
      }
    };

    document.addEventListener('mousedown', onPointerDown);
    return () => document.removeEventListener('mousedown', onPointerDown);
  }, []);

  const persistHistory = (items: string[]) => {
    setHistory(items);
    try {
      localStorage.setItem(HISTORY_KEY, JSON.stringify(items));
    } catch {
      // ignore
    }
  };

  const addToHistory = (q: string) => {
    const next = [q, ...history.filter((item) => item !== q)].slice(0, MAX_HISTORY);
    persistHistory(next);
  };

  const clearHistory = () => {
    persistHistory([]);
  };

  const removeHistoryItem = (item: string) => {
    persistHistory(history.filter((x) => x !== item));
  };

  const filteredHistory = (() => {
    const q = query.trim().toLowerCase();
    if (!q) return history;
    return history.filter((item) => item.toLowerCase().includes(q));
  })();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim() || isLoading) return;
    
    setIsLoading(true);
    try {
      await onSearch(query.trim());
      addToHistory(query.trim());
      setIsDropdownOpen(false);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    // 自动聚焦到搜索框
    if (inputRef.current) {
      inputRef.current.focus();
    }
  }, []);

  return (
    <form
      onSubmit={handleSubmit}
      className="w-full"
    >
      <div ref={wrapperRef} className="relative w-full z-40">
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => setIsDropdownOpen(true)}
          placeholder="请输入搜索关键词"
          className={`w-full pl-5 pr-14 py-4 rounded-2xl border outline-none transition-all duration-200 input-focus ${
            isDarkMode
              ? 'border-border-color bg-surface-2 text-text-primary placeholder:text-gray-500'
              : 'border-gray-200 bg-white text-gray-900 placeholder:text-gray-400 shadow-sm shadow-black/5 focus:ring-2 focus:ring-blue-500/10'
          }`}
          disabled={isLoading}
        />

        <button
          type="submit"
          disabled={isLoading || !query.trim()}
          className={`absolute right-4 top-1/2 -translate-y-1/2 h-9 w-9 inline-flex items-center justify-center rounded-full transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed ${
            isDarkMode
              ? 'text-text-secondary hover:bg-surface-3'
              : 'text-blue-600 hover:bg-blue-50'
          }`}
          title="搜索"
        >
          {isLoading ? (
            <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
          ) : (
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          )}
        </button>

        {isDropdownOpen && filteredHistory.length > 0 && (
          <div
            className={`absolute left-0 right-0 mt-2 rounded-2xl border overflow-hidden z-50 ${
              isDarkMode
                ? 'border-border-color bg-surface-2/95'
                : 'border-gray-200 bg-white shadow-lg shadow-black/10'
            }`}
          >
            <div className={`flex items-center justify-between px-4 py-2 text-xs ${
              isDarkMode ? 'text-text-secondary' : 'text-gray-500'
            }`}>
              <span>搜索历史</span>
              <button
                type="button"
                onClick={clearHistory}
                className={`${isDarkMode ? 'text-text-secondary hover:text-text-primary' : 'text-gray-500 hover:text-gray-900'}`}
              >
                清空
              </button>
            </div>

            <div className="max-h-56 overflow-y-auto">
              {filteredHistory.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={async () => {
                    if (isLoading) return;
                    setQuery(item);
                    setIsLoading(true);
                    try {
                      await onSearch(item);
                      addToHistory(item);
                      setIsDropdownOpen(false);
                    } finally {
                      setIsLoading(false);
                    }
                  }}
                  className={`w-full text-left px-4 py-2.5 text-sm transition-colors flex items-center justify-between gap-3 ${
                    isDarkMode
                      ? 'text-text-primary hover:bg-surface-3'
                      : 'text-gray-900 hover:bg-gray-50'
                  }`}
                >
                  <span className="block truncate">{item}</span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      removeHistoryItem(item);
                    }}
                    className={`shrink-0 h-8 w-8 rounded-xl inline-flex items-center justify-center transition-colors ${
                      isDarkMode
                        ? 'text-text-secondary hover:text-text-primary hover:bg-surface-3'
                        : 'text-gray-500 hover:text-gray-900 hover:bg-gray-100'
                    }`}
                    title="删除"
                    aria-label="删除"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </form>
  );
};
 