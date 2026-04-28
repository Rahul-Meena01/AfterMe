import { describe, expect, it, vi, beforeEach } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import AddVaultItemModal from "./AddVaultItemModal";
import { vaultService } from "@/services";

vi.mock("@/services", () => ({
  vaultService: {
    createItem: vi.fn(),
  },
}));

vi.mock("sonner", () => ({
  toast: {
    error: vi.fn(),
  },
}));

describe("AddVaultItemModal", () => {
  const createItemMock = vi.mocked(vaultService.createItem);

  beforeEach(() => {
    createItemMock.mockReset();
    createItemMock.mockResolvedValue(undefined);
  });

  it("submits new vault item and closes modal", async () => {
    const onOpenChange = vi.fn();
    const onSaved = vi.fn();

    render(<AddVaultItemModal open onOpenChange={onOpenChange} onSaved={onSaved} />);
    await screen.findByText(/add vault item/i);

    const textboxes = screen.getAllByRole("textbox");
    const [labelInput, usernameInput, notesInput] = textboxes;
    const passwordInput = document.querySelector('input[type="password"]');

    expect(labelInput).toBeDefined();
    expect(usernameInput).toBeDefined();
    expect(passwordInput).not.toBeNull();
    expect(notesInput).toBeDefined();

    fireEvent.change(labelInput, { target: { value: "Gmail" } });
    fireEvent.change(usernameInput, { target: { value: "user@example.com" } });
    fireEvent.change(passwordInput!, { target: { value: "secret123" } });
    fireEvent.change(notesInput, { target: { value: "2FA backup codes in locker" } });

    fireEvent.click(screen.getByRole("button", { name: /save encrypted/i }));

    await waitFor(() => {
      expect(createItemMock).toHaveBeenCalledWith({
        category: "accounts",
        label: "Gmail",
        username: "user@example.com",
        password: "secret123",
        notes: "2FA backup codes in locker",
        value: "",
      });
      expect(onOpenChange).toHaveBeenCalledWith(false);
      expect(onSaved).toHaveBeenCalled();
    });
  });
});
