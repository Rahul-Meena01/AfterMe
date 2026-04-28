import { describe, expect, it, vi, beforeEach } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import ComposeMessageModal from "./ComposeMessageModal";
import { messageService } from "@/services";

vi.mock("@/services", () => ({
  messageService: {
    compose: vi.fn(),
  },
}));

vi.mock("sonner", () => ({
  toast: {
    error: vi.fn(),
  },
}));

describe("ComposeMessageModal", () => {
  const composeMock = vi.mocked(messageService.compose);

  beforeEach(() => {
    composeMock.mockReset();
    composeMock.mockResolvedValue(undefined);
  });

  it("submits a sealed message and closes modal", async () => {
    const onOpenChange = vi.fn();
    const onSaved = vi.fn();

    render(<ComposeMessageModal open onOpenChange={onOpenChange} onSaved={onSaved} />);
    await screen.findByText(/write a sealed message/i);

    const textboxes = screen.getAllByRole("textbox");
    const [toNameInput, toEmailInput, messageInput] = textboxes;

    expect(toNameInput).toBeDefined();
    expect(toEmailInput).toBeDefined();
    expect(messageInput).toBeDefined();

    fireEvent.change(toNameInput, { target: { value: "Maya" } });
    fireEvent.change(toEmailInput, { target: { value: "maya@example.com" } });
    fireEvent.change(messageInput, { target: { value: "Thank you for everything you've done." } });

    fireEvent.click(screen.getByRole("button", { name: /seal this message/i }));

    await waitFor(() => {
      expect(composeMock).toHaveBeenCalledWith({
        toName: "Maya",
        toEmail: "maya@example.com",
        body: "Thank you for everything you've done.",
        trigger: "death",
        triggerDate: undefined,
      });
      expect(onOpenChange).toHaveBeenCalledWith(false);
      expect(onSaved).toHaveBeenCalled();
    });
  });
});
