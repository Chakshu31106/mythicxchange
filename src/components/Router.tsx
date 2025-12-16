import { MemberProvider } from '@/integrations';
import { createBrowserRouter, RouterProvider, Navigate, Outlet } from 'react-router-dom';
import { ScrollToTop } from '@/lib/scroll-to-top';
import ErrorPage from '@/integrations/errorHandlers/ErrorPage';
import { MemberProtectedRoute } from '@/components/ui/member-protected-route';

// Pages
import HomePage from '@/components/pages/HomePage';
import BrowsePage from '@/components/pages/BrowsePage';
import ItemDetailPage from '@/components/pages/ItemDetailPage';
import ProfilePage from '@/components/pages/ProfilePage';
import MyListingsPage from '@/components/pages/MyListingsPage';
import MessagesPage from '@/components/pages/MessagesPage';
import UserProfilePage from '@/components/pages/UserProfilePage';

// Layout
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';

// Layout component that includes ScrollToTop, Header, and Footer
function Layout() {
  return (
    <div className="flex flex-col min-h-screen">
      <ScrollToTop />
      <Header />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}

const router = createBrowserRouter([
  {
    path: "/",
    element: <Layout />,
    errorElement: <ErrorPage />,
    children: [
      {
        index: true,
        element: <HomePage />,
      },
      {
        path: "browse",
        element: <BrowsePage />,
      },
      {
        path: "item/:id",
        element: <ItemDetailPage />,
      },
      {
        path: "user/:id",
        element: <UserProfilePage />,
      },
      {
        path: "profile",
        element: (
          <MemberProtectedRoute messageToSignIn="Sign in to view your profile">
            <ProfilePage />
          </MemberProtectedRoute>
        ),
      },
      {
        path: "my-listings",
        element: (
          <MemberProtectedRoute messageToSignIn="Sign in to manage your listings">
            <MyListingsPage />
          </MemberProtectedRoute>
        ),
      },
      {
        path: "messages",
        element: (
          <MemberProtectedRoute messageToSignIn="Sign in to access messages">
            <MessagesPage />
          </MemberProtectedRoute>
        ),
      },
      {
        path: "*",
        element: <Navigate to="/" replace />,
      },
    ],
  },
], {
  basename: import.meta.env.BASE_NAME,
});

export default function AppRouter() {
  return (
    <MemberProvider>
      <RouterProvider router={router} />
    </MemberProvider>
  );
}
