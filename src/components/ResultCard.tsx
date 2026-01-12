import { useTheme } from '../contexts/ThemeContext';
import { getPanTypeName, getPanTypeColor, cleanUrl, copyToClipboard } from '../utils/helpers';
import { toast } from 'sonner';
import * as Tooltip from '@radix-ui/react-tooltip';
import type { SearchResult } from '../types/api';

interface ResultCardProps {
  result: SearchResult;
}

export const ResultCard = ({ result }: ResultCardProps) => {
  const { isDarkMode } = useTheme();

  const handleCopy = async (url: string) => {
    try {
      const cleanUrlStr = cleanUrl(url);
      const ok = await copyToClipboard(cleanUrlStr);
      if (ok) {
        toast.success('已复制链接');
      } else {
        toast.error('复制失败');
      }
    } catch (error) {
      console.error('Failed to copy URL:', error);
      toast.error('复制失败');
    }
  };

  const handleOpen = (url: string) => {
    const cleanUrlStr = cleanUrl(url);
    const win = window.open(cleanUrlStr, '_blank');
    if (win) {
      toast.success('已打开链接');
    } else {
      toast.error('打开失败，可能被浏览器拦截');
    }
  };

  const formatDate = (dateString: string) => {
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('zh-CN', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch {
      return dateString;
    }
  };

  const allLinks = result.links.filter(link => Boolean(link?.url));

  if (allLinks.length === 0) {
    return null;
  }

  const primaryLink = allLinks[0];

  return (
    <div className="px-5 py-3">
      <div className="min-w-0">
          <div className="min-h-[116px]">
            <div className="flex items-start justify-between gap-3">
              <Tooltip.Provider delayDuration={150}>
                <Tooltip.Root>
                  <Tooltip.Trigger asChild>
                    <h3
                      className={`min-w-0 text-[15px] font-medium leading-6 line-clamp-1 cursor-default ${
                        isDarkMode ? 'text-text-primary' : 'text-gray-900'
                      }`}
                    >
                      {result.title}
                    </h3>
                  </Tooltip.Trigger>
                  <Tooltip.Portal>
                    <Tooltip.Content
                      side="top"
                      align="start"
                      sideOffset={8}
                      className={`z-50 max-w-[420px] rounded-xl px-3 py-2 text-sm border shadow-lg ${
                        isDarkMode
                          ? 'bg-gray-900 text-gray-100 border-gray-800'
                          : 'bg-white text-gray-900 border-gray-200'
                      }`}
                    >
                      {result.title}
                      <Tooltip.Arrow
                        className={isDarkMode ? 'fill-gray-900' : 'fill-white'}
                        width={10}
                        height={6}
                      />
                    </Tooltip.Content>
                  </Tooltip.Portal>
                </Tooltip.Root>
              </Tooltip.Provider>

              <div className="shrink-0 flex flex-col items-end gap-1">
                <span
                  className={`px-2 py-0.5 rounded-full text-xs ${getPanTypeColor(primaryLink.type)} opacity-95`}
                  title={getPanTypeName(primaryLink.type)}
                >
                  {getPanTypeName(primaryLink.type)}
                </span>
                {primaryLink.password && (
                  <span
                    className={`px-2 py-0.5 rounded-md text-xs ${
                      isDarkMode
                        ? 'bg-yellow-900/30 text-yellow-300'
                        : 'bg-yellow-100 text-yellow-700'
                    }`}
                  >
                    有提取码
                  </span>
                )}
              </div>
            </div>

            <div className={`mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs ${isDarkMode ? 'text-text-secondary' : 'text-gray-500'}`}>
              <span className="inline-flex items-center gap-1.5">
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                {formatDate(result.datetime)}
              </span>
              <span className="opacity-60">•</span>
              <span className="truncate max-w-[180px]">{result.channel}</span>
              <span className="opacity-60">•</span>
              <span>{allLinks.length} 链接</span>
            </div>

            <p className={`mt-1.5 text-sm leading-5 ${isDarkMode ? 'text-gray-400' : 'text-gray-600'} line-clamp-1`}>
              {result.content}
            </p>

            <div
              className={`mt-2 h-6 flex items-center gap-2 overflow-x-auto scrollbar-hide whitespace-nowrap ${
                isDarkMode ? 'text-text-secondary' : 'text-gray-600'
              }`}
            >
              {result.tags && result.tags.length > 0
                ? Array.from(new Set(result.tags)).slice(0, 12).map((tag, tagIndex) => (
                    <span
                      key={tagIndex}
                      className={`inline-flex px-2 py-0.5 rounded-full text-xs ${
                        isDarkMode
                          ? 'bg-surface-2 text-text-secondary border border-border-color'
                          : 'bg-gray-100 text-gray-600 border border-gray-200'
                      }`}
                    >
                      {tag}
                    </span>
                  ))
                : null}
            </div>
          </div>

          <div className="mt-2.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
              <Tooltip.Provider delayDuration={150}>
                <Tooltip.Root>
                  <Tooltip.Trigger asChild>
                    <button
                      onClick={() => handleCopy(primaryLink.url)}
                      className={`inline-flex items-center gap-2 text-[13px] font-medium ${
                        isDarkMode ? 'text-text-secondary hover:text-text-primary' : 'text-gray-600 hover:text-gray-900'
                      }`}
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                      </svg>
                      复制链接
                    </button>
                  </Tooltip.Trigger>
                  <Tooltip.Portal>
                    <Tooltip.Content
                      side="top"
                      align="start"
                      sideOffset={8}
                      className={`z-50 max-w-[420px] rounded-xl px-3 py-2 text-sm border shadow-lg break-all ${
                        isDarkMode
                          ? 'bg-gray-900 text-gray-100 border-gray-800'
                          : 'bg-white text-gray-900 border-gray-200'
                      }`}
                    >
                      {cleanUrl(primaryLink.url)}
                      <Tooltip.Arrow
                        className={isDarkMode ? 'fill-gray-900' : 'fill-white'}
                        width={10}
                        height={6}
                      />
                    </Tooltip.Content>
                  </Tooltip.Portal>
                </Tooltip.Root>
              </Tooltip.Provider>

              <button
                onClick={() => handleOpen(primaryLink.url)}
                className={`inline-flex items-center gap-2 text-[13px] font-medium ${
                  isDarkMode ? 'text-text-secondary hover:text-text-primary' : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                </svg>
                打开链接
              </button>
            </div>

            <button
              onClick={() => handleOpen(primaryLink.url)}
              className={`w-full sm:w-auto h-9 sm:h-8 px-3.5 rounded-full inline-flex items-center justify-center text-[13px] font-medium transition-colors ${
                isDarkMode
                  ? 'bg-accent-color hover:bg-accent-hover text-white'
                  : 'bg-gray-900 hover:bg-gray-800 text-white shadow-sm shadow-black/20'
              }`}
              title="立即获取"
            >
              立即获取
            </button>
          </div>
      </div>
    </div>
  );
};
 