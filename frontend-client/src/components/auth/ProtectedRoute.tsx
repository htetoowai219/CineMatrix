import { Navigate, Outlet, useLocation } from "react-router";
import { useUserStore } from "../../stores/user.store";

export default function ProtectedRoute() {
  const { isAuthenticated, accessToken } = useUserStore();
  const location = useLocation();

  if (!isAuthenticated || !accessToken) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: `${location.pathname}${location.search}` }}
      />
    );
  }

  return <Outlet />;
}
