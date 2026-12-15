import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { BIKE_ROWS, findById } from '../js/lib/index.js';
import { AppContext } from './context/AppContext.jsx';
import useHashRoute from './hooks/useHashRoute.js';
import useGarage from './hooks/useGarage.js';
import Ambient from './components/Ambient.jsx';
import Nav from './components/Nav.jsx';
import Footer from './components/Footer.jsx';
import Home from './pages/Home.jsx';
import { initialPosts, initialUsers, initialReviews, initialServiceCenters } from './data/demo.js';

// Secondary pages are code-split: the home page paints without waiting for Chart.js.
const Explore = lazy(() => import('./pages/Explore.jsx'));
const Details = lazy(() => import('./pages/Details.jsx'));
const Compare = lazy(() => import('./pages/Compare.jsx'));
const Login = lazy(() => import('./pages/Login.jsx'));
const Garage = lazy(() => import('./pages/Garage.jsx'));
const Trip = lazy(() => import('./pages/Trip.jsx'));
const SmartBike = lazy(() => import('./pages/SmartBike.jsx'));
const Community = lazy(() => import('./pages/Community.jsx'));
const Profile = lazy(() => import('./pages/Profile.jsx'));
const About = lazy(() => import('./pages/About.jsx'));
const Admin = lazy(() => import('./pages/Admin.jsx'));

const PAGES = {
  explore: Explore,
  details: Details,
  compare: Compare,
  login: Login,
  garage: Garage,
  trip: Trip,
  smart: SmartBike,
  community: Community,
  profile: Profile,
  about: About,
  admin: Admin,
};

export default function App() {
  const { page, param, navigate } = useHashRoute();
  const garage = useGarage();

  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [compareIds, setCompareIds] = useState([]);
  const [toastMsg, setToastMsg] = useState(null);
  const [posts, setPosts] = useState(initialPosts);
  const [users, setUsers] = useState(initialUsers);
  const [reviews, setReviews] = useState(initialReviews);
  const [serviceCenters, setServiceCenters] = useState(initialServiceCenters);
  const toastTimer = useRef(null);

  const toast = useCallback((text) => {
    setToastMsg({ id: Date.now(), text });
    window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToastMsg(null), 2400);
  }, []);

  useEffect(() => () => window.clearTimeout(toastTimer.current), []);

  // My Garage needs the demo login (client-only, not real auth).
  useEffect(() => {
    if (page === 'garage' && !isLoggedIn) {
      navigate('login');
      toast('Log in to access My Garage');
    }
  }, [page, isLoggedIn, navigate, toast]);

  const login = useCallback(() => {
    setIsLoggedIn(true);
    toast('Logged in as Rohan Sharma');
    navigate('garage');
  }, [navigate, toast]);

  const toggleCompare = useCallback((id) => {
    if (compareIds.includes(id)) {
      setCompareIds(compareIds.filter((x) => x !== id));
      return;
    }
    if (compareIds.length >= 4) {
      toast('Max 4 bikes for comparison');
      return;
    }
    setCompareIds([...compareIds, id]);
    const row = findById(BIKE_ROWS, id);
    toast('Added to compare — ' + (row ? row.name : 'bike'));
  }, [compareIds, toast]);

  const toggleUser = useCallback((id) => {
    const target = users.find((u) => u.id === id);
    if (!target) return;
    const status = target.status === 'active' ? 'suspended' : 'active';
    setUsers((prev) => prev.map((u) => (u.id === id ? { ...u, status } : u)));
    toast(target.name + ' is now ' + status);
  }, [users, toast]);

  const moderatePost = useCallback((id, status) => {
    const post = posts.find((p) => p.id === id);
    if (!post) return;
    setPosts((prev) => prev.map((p) => (p.id === id ? { ...p, status } : p)));
    toast((status === 'published' ? 'Published: ' : 'Removed: ') + post.title);
  }, [posts, toast]);

  const resolveReview = useCallback((id, decision) => {
    setReviews((prev) => prev.filter((r) => r.id !== id));
    toast('Review ' + decision);
  }, [toast]);

  const addServiceCenter = useCallback((name, city) => {
    setServiceCenters((prev) => [
      ...prev,
      {
        id: prev.length ? Math.max(...prev.map((s) => s.id)) + 1 : 1,
        name,
        city: city || 'New Delhi',
        services: 'General service',
        partnered: false,
      },
    ]);
    toast('Added ' + name);
  }, [toast]);

  const removeServiceCenter = useCallback((id) => {
    setServiceCenters((prev) => prev.filter((s) => s.id !== id));
    toast('Service center removed');
  }, [toast]);

  const value = useMemo(() => ({
    page,
    param,
    navigate,
    toast,
    isLoggedIn,
    login,
    compareIds,
    toggleCompare,
    garage,
    posts,
    users,
    reviews,
    serviceCenters,
    toggleUser,
    moderatePost,
    resolveReview,
    addServiceCenter,
    removeServiceCenter,
  }), [
    page, param, navigate, toast, isLoggedIn, login, compareIds, toggleCompare, garage,
    posts, users, reviews, serviceCenters, toggleUser, moderatePost, resolveReview,
    addServiceCenter, removeServiceCenter,
  ]);

  const effectivePage = page === 'garage' && !isLoggedIn ? 'login' : page;
  const PageComponent = PAGES[effectivePage];

  return (
    <AppContext.Provider value={value}>
      <Ambient />
      <Nav />
      <main id="mainContent" tabIndex={-1}>
        <Suspense fallback={<div className="container"><div className="skeleton page-loading" /></div>}>
          {effectivePage === 'home' || !PageComponent ? <Home /> : <PageComponent />}
        </Suspense>
      </main>
      <Footer />
      {toastMsg && (
        <div className="toast" role="status" key={toastMsg.id}>
          {toastMsg.text}
        </div>
      )}
    </AppContext.Provider>
  );
}
