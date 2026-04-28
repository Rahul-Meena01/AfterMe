import { describe, expect, it, vi, beforeEach } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import AddPersonModal from "./AddPersonModal";
import { peopleService } from "@/services";

vi.mock("@/services", () => ({
  peopleService: {
    addPerson: vi.fn(),
  },
}));

vi.mock("sonner", () => ({
  toast: {
    error: vi.fn(),
  },
}));

describe("AddPersonModal", () => {
  const addPersonMock = vi.mocked(peopleService.addPerson);

  beforeEach(() => {
    addPersonMock.mockReset();
    addPersonMock.mockResolvedValue(undefined);
  });

  it("submits trusted person and refreshes list", async () => {
    const onOpenChange = vi.fn();
    const onSaved = vi.fn();

    render(<AddPersonModal open onOpenChange={onOpenChange} onSaved={onSaved} />);
    await screen.findByText(/add trusted person/i);

    const textboxes = screen.getAllByRole("textbox");
    const [nameInput, emailInput] = textboxes;

    expect(nameInput).toBeDefined();
    expect(emailInput).toBeDefined();

    fireEvent.change(nameInput, { target: { value: "Alex Doe" } });
    fireEvent.change(emailInput, { target: { value: "alex@example.com" } });

    fireEvent.click(screen.getByRole("button", { name: /^save$/i }));

    await waitFor(() => {
      expect(addPersonMock).toHaveBeenCalledWith({
        name: "Alex Doe",
        email: "alex@example.com",
        relationship: "Executor",
        accessLevel: "Full access",
      });
      expect(onOpenChange).toHaveBeenCalledWith(false);
      expect(onSaved).toHaveBeenCalled();
    });
  });
});
