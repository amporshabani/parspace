import { Logo } from "@/shared/components/graphics/Logo";
import { Outlet, useLocation } from "react-router";

const AuthLayout = () => {
  const location = useLocation();

  const isLoginPage = location.pathname === "/auth/login";
  return (
    <div className="w-full min-h-screen flex items-center justify-center bg-background px-4 py-10">
      <div className="w-full max-w-sm sm:max-w-lg">
        <div className="mb-6 flex items-center justify-center space-y-1">
          {isLoginPage && <Logo />}
        </div>

        <div className="bg-background p-6 sm:p-8 shadow-sm text-center">
          <Outlet />
        </div>
      </div>
    </div>
  );
};

export default AuthLayout;
