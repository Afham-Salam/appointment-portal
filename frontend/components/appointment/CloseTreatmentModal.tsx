"use client";

import { useRef, useState } from "react";
import { closeTreatment } from "@/lib/actions/appointments";
import DeleteConfirmationModal from "@/components/ui/DeleteConfirmationModal";

type Target = { appointmentId: string } | { clientId: string };

export default function CloseTreatmentModal({ target, name, onCancel, onClosed }: {
  target: Target | null;
  name?: string;
  onCancel: () => void;
  onClosed: () => void;
}) {
  const [saving, setSaving] = useState(false);
  const pending = useRef(false);
  const [error, setError] = useState<string>();

  const confirm = async () => {
    if (!target || pending.current) return;
    pending.current = true;
    setSaving(true);
    setError(undefined);
    try {
      const result = await closeTreatment(target);
      if (result.error) {
        setError(result.error);
        return;
      }
      onClosed();
      onCancel();
    } catch {
      setError("Could not close treatment. Please try again.");
    } finally {
      pending.current = false;
      setSaving(false);
    }
  };

  return (
    <DeleteConfirmationModal
      open={target !== null}
      itemName={name}
      title="Close treatment?"
      actionText="Close"
      actionDescription={target && "clientId" in target
        ? "All accepted appointments for this person will be marked Closed because treatment has ended."
        : "This accepted appointment will be marked Closed because treatment has ended."}
      confirmLoading={saving}
      variant="close"
      errorMessage={error}
      onCancel={() => {
        setError(undefined);
        onCancel();
      }}
      onConfirm={confirm}
    />
  );
}
