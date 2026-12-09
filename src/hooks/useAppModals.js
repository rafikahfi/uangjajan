import { useState } from "react";

export default function useAppModals(setOperationError) {
  // State modal transaksi
  const [transactionModalState, setTransactionModalState] = useState({
    isOpen: false,
    mode: "create",
    transaction: null,
  });

  // State modal target
  const [targetModalState, setTargetModalState] = useState({
    isOpen: false,
    mode: "create",
    target: null,
  });

  // Membuka modal tambah transaksi
  function handleOpenTransactionModal() {
    setOperationError("");

    setTransactionModalState({
      isOpen: true,
      mode: "create",
      transaction: null,
    });
  }

  // Membuka modal edit transaksi
  function handleOpenEditTransactionModal(targetTransaction) {
    if (!targetTransaction) return;

    setOperationError("");

    setTransactionModalState({
      isOpen: true,
      mode: "edit",
      transaction: targetTransaction,
    });
  }

  // Menutup modal transaksi
  function handleCloseTransactionModal() {
    setTransactionModalState((prev) => ({
      ...prev,
      isOpen: false,
    }));
  }

  // Membuka modal tambah target
  function handleOpenCreateTargetModal() {
    setOperationError("");

    setTargetModalState({
      isOpen: true,
      mode: "create",
      target: null,
    });
  }

  // Membuka modal edit target
  function handleOpenEditTargetModal(targetItem) {
    if (!targetItem) return;

    setOperationError("");

    setTargetModalState({
      isOpen: true,
      mode: "edit",
      target: targetItem,
    });
  }

  // Membuka modal deposit target
  function handleOpenDepositModal(targetItem) {
    if (!targetItem) return;

    setOperationError("");

    setTargetModalState({
      isOpen: true,
      mode: "deposit",
      target: targetItem,
    });
  }

  // Menutup modal target
  function handleCloseTargetModal() {
    setTargetModalState((prev) => ({
      ...prev,
      isOpen: false,
    }));
  }

  return {
    transactionModalState,
    targetModalState,
    handleOpenTransactionModal,
    handleOpenEditTransactionModal,
    handleCloseTransactionModal,
    handleOpenCreateTargetModal,
    handleOpenEditTargetModal,
    handleOpenDepositModal,
    handleCloseTargetModal,
  };
}
