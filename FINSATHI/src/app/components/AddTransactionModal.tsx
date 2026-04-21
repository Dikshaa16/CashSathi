import { ReceivePaymentModal } from "./ReceivePaymentModal";
import { useUser } from "../Root";

interface Props {
  onClose: () => void;
}

export function AddTransactionModal({ onClose }: Props) {
  const { user } = useUser();

  // Directly open the Receive Payment Modal
  return (
    <ReceivePaymentModal
      user={user}
      onClose={onClose}
    />
  );
}
