import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter, Routes, Route } from "react-router-dom";
import ProtectedRoute from "./ProtectedRoute";
import * as AuthCtx from "@/context/AuthContext";

const renderAt = (path: string) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route element={<ProtectedRoute />}>
          <Route path="/dashboard/*" element={<div>Secret</div>} />
        </Route>
        <Route path="/login" element={<LoginProbe />} />
      </Routes>
    </MemoryRouter>
  );

const LoginProbe = () => {
  const search = window.location.search || "";
  // useLocation would be cleaner, but MemoryRouter doesn't update window.location
  return <div data-testid="login">login{search}</div>;
};

const LoginWithLocation = () => {
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  const { useLocation } = require("react-router-dom");
  const loc = useLocation();
  return <div data-testid="login">login{loc.search}</div>;
};

const renderAtWithLocation = (path: string) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route element={<ProtectedRoute />}>
          <Route path="/dashboard/*" element={<div>Secret</div>} />
        </Route>
        <Route path="/login" element={<LoginWithLocation />} />
      </Routes>
    </MemoryRouter>
  );

describe("ProtectedRoute", () => {
  it("redirects unauthenticated users to /login with redirect query", () => {
    vi.spyOn(AuthCtx, "useAuth").mockReturnValue({
      user: null,
      isAuthenticated: false,
      login: async () => {},
      register: async () => {},
      logout: async () => {}, session: null, loading: false,
    });

    renderAtWithLocation("/dashboard/home?tab=cases");

    const login = screen.getByTestId("login");
    expect(login).toBeInTheDocument();
    expect(login.textContent).toContain(
      `redirect=${encodeURIComponent("/dashboard/home?tab=cases")}`
    );
    expect(screen.queryByText("Secret")).not.toBeInTheDocument();
  });

  it("renders the protected child when authenticated", () => {
    vi.spyOn(AuthCtx, "useAuth").mockReturnValue({
      user: { id: "1", email: "a@b.com", name: "A" },
      isAuthenticated: true,
      login: async () => {},
      register: async () => {},
      logout: async () => {}, session: null, loading: false,
    });

    renderAt("/dashboard/home");
    expect(screen.getByText("Secret")).toBeInTheDocument();
  });

  it("blocks unauthenticated access to nested tool routes", () => {
    vi.spyOn(AuthCtx, "useAuth").mockReturnValue({
      user: null,
      isAuthenticated: false,
      login: async () => {},
      register: async () => {},
      logout: async () => {}, session: null, loading: false,
    });

    renderAtWithLocation("/dashboard/tool/image-risk");

    const login = screen.getByTestId("login");
    expect(login).toBeInTheDocument();
    expect(login.textContent).toContain(
      `redirect=${encodeURIComponent("/dashboard/tool/image-risk")}`
    );
    expect(screen.queryByText("Secret")).not.toBeInTheDocument();
  });
});
