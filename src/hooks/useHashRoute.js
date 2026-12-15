import { useCallback, useEffect, useState } from 'react';

const DEFAULT_ROUTE = { page: 'home', param: null };

/** Hash routes: #/explore, #/details/201, #/garage ... */
function parseHash(hash) {
  if (!hash || !hash.startsWith('#/')) return DEFAULT_ROUTE;
  const raw = hash.slice(2);
  if (!raw) return DEFAULT_ROUTE;
  const [page, ...rest] = raw.split('/');
  const param = rest.length ? decodeURIComponent(rest.join('/')) : null;
  return { page: page || 'home', param: param || null };
}

export default function useHashRoute() {
  const [route, setRoute] = useState(() => parseHash(window.location.hash));

  useEffect(() => {
    const onHashChange = () => {
      // Ignore plain in-page anchors such as the skip link (#mainContent).
      if (!window.location.hash.startsWith('#/')) return;
      setRoute(parseHash(window.location.hash));
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigate = useCallback((page, param) => {
    const hasParam = param != null && param !== '';
    const target = '#/' + page + (hasParam ? '/' + encodeURIComponent(String(param)) : '');
    if (window.location.hash !== target) window.location.hash = target;
    setRoute({ page, param: hasParam ? String(param) : null });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  return { page: route.page, param: route.param, navigate };
}
