import { describe, expect, it, vi, beforeEach } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import SignUp from "./SignUp";

const signUpMock = vi.fn();
const navigateMock = vi.fn();

vi.mock("@/contexts/AuthContext", () => ({
  useAuth: () => ({
    signUp: signUpMock,
  }),
}));

vi.mock("sonner", () => ({
  toast: {
    error: vi.fn(),
    success: vi.fn(),
  },
}));

vi.mock("react-router-dom", async () => {
  const actual = await vi.importActual<typeof import("react-router-dom")>("react-router-dom");
  return {
    ...actual,
    useNavigate: () => navigateMock,
  };
});

describe("SignUp", () => {
  beforeEach(() => {
    signUpMock.mockReset();
    signUpMock.mockResolvedValue({ error: null });
    navigateMock.mockReset();
  });

  it("completes account creation flow and navigates to dashboard", async () => {
    const { container } = render(
      <MemoryRouter>
        <SignUp />
      </MemoryRouter>,
    );

    const emailInput = container.querySelector('input[type="email"]');
    const accountPasswordInput = container.querySelector('input[type="password"]');

    expect(emailInput).not.toBeNull();
    expect(accountPasswordInput).not.toBeNull();

    fireEvent.change(emailInput!, { target: { value: "user@example.com" } });
    fireEvent.change(accountPasswordInput!, { target: { value: "password123" } });
    fireEvent.click(screen.getByRole("button", { name: /continue/i }));

    const passwordInputs = Array.from(container.querySelectorAll('input[type="password"]'));
    expect(passwordInputs.length).toBeGreaterThanOrEqual(2);

    fireEvent.change(passwordInputs[0], { target: { value: "masterpass123" } });
    fireEvent.change(passwordInputs[1], { target: { value: "masterpass123" } });
    fireEvent.click(screen.getByRole("checkbox"));

    fireEvent.click(screen.getByRole("button", { name: /create account/i }));

    await waitFor(() => {
      expect(signUpMock).toHaveBeenCalledWith("user@example.com", "password123");
      expect(navigateMock).toHaveBeenCalledWith("/dashboard");
    });
  });
});
