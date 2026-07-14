import { createBrowserRouter, Navigate } from "react-router";
import App from "./App";
import { ProtectedRoute } from "./shared/components/guards/ProtectedRoute";

export const router = createBrowserRouter([
  {
    path: "/",
    element: <App />,
    children: [
      {
        path: "auth",
        lazy: () =>
          import("./pages/auth/AuthLayout").then((module) => ({ Component: module.default })),
        children: [
          { path: "", element: <Navigate to="login" replace /> },
          {
            path: "login",
            lazy: () =>
              import("./pages/auth/RequestOtpPage").then((module) => ({
                Component: module.default,
              })),
          },
          {
            path: "verify",
            lazy: () =>
              import("./pages/auth/VerifyOtpPage").then((module) => ({
                Component: module.default,
              })),
          },
          {
            path: "create-profile",
            lazy: () =>
              import("./pages/auth/CreateProfilePage").then((module) => ({
                Component: module.default,
              })),
          },
        ],
      },

      {
        element: <ProtectedRoute />,
        children: [
          {
            path: "a",
            lazy: () =>
              import("./pages/chat/ChatLayout").then((module) => ({ Component: module.default })),
            children: [
              { path: "", element: <></> },
              {
                path: ":slug",
                lazy: () =>
                  import("./pages/chat/ChatPage").then((module) => ({ Component: module.default })),
              },
            ],
          },
        ],
      },

      {
        path: "",
        element: <Navigate to="/a" replace />,
      },
    ],
  },
]);
