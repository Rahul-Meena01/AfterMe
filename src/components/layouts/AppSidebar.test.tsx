import { describe, expect, it, vi, beforeEach } from "vitest";
import { MemoryRouter } from "react-router-dom";
import { render, screen } from "@testing-library/react";
import AppSidebar from "./AppSidebar";

const signOutMock = vi.fn();

vi.mock("@/contexts/AuthContext", () => ({
  useAuth: () => ({
    signOut: signOutMock,
  }),
}));

describe("AppSidebar", () => {
  beforeEach(() => {
    signOutMock.mockReset();
  });

  it("renders links for core app navigation", () => {
    render(
      <MemoryRouter initialEntries={["/dashboard"]}>
        <AppSidebar />
      </MemoryRouter>,
    );

    expect(screen.getByRole("link", { name: /overview/i })).toHaveAttribute("href", "/dashboard");
    expect(screen.getByRole("link", { name: /vault/i })).toHaveAttribute("href", "/vault");
    expect(screen.getByRole("link", { name: /messages/i })).toHaveAttribute("href", "/messages");
    expect(screen.getByRole("link", { name: /trusted people/i })).toHaveAttribute("href", "/people");
    expect(screen.getByRole("link", { name: /security/i })).toHaveAttribute("href", "/settings/security");
  });
});
