"use client";

import { ConfigProvider, Modal } from "antd";
import { CheckCircleOutlined, ExclamationCircleOutlined } from "@ant-design/icons";

const themeConfig = {
  token: {
    colorPrimary: "#2D5A3F",
    colorText: "#1a1c1a",
    colorTextHeading: "#144229",
    borderRadius: 6,
    fontFamily: "var(--font-manrope), system-ui, sans-serif",
  },
};

type DeleteConfirmationModalProps = {
  open: boolean;
  confirmLoading?: boolean;
  variant?: "danger" | "close";
  errorMessage?: string;
  itemName?: string;
  onCancel: () => void;
  onConfirm: () => void;
  title?: string;
  actionText?: string;
  actionDescription?: string;
};

export default function DeleteConfirmationModal({
  open,
  confirmLoading = false,
  variant = "danger",
  errorMessage,
  itemName = "this appointment",
  onCancel,
  onConfirm,
  title = "Delete appointment?",
  actionText = "Delete",
  actionDescription = "This action cannot be undone.",
}: DeleteConfirmationModalProps) {
  return (
    <ConfigProvider theme={themeConfig}>
      <Modal
        open={open}
        title={
          <span className="flex items-center gap-2 text-lg font-semibold text-[#144229]">
            {variant === "close"
              ? <CheckCircleOutlined className="text-[#45566a]!" />
              : <ExclamationCircleOutlined className="text-[#c9252d]!" />}
            {title}
          </span>
        }
        confirmLoading={confirmLoading}
        closable={!confirmLoading}
        mask={{ closable: !confirmLoading }}
        onCancel={() => { if (!confirmLoading) onCancel(); }}
        onOk={onConfirm}
        okText={actionText}
        cancelText="Cancel"
        okButtonProps={{
          danger: variant === "danger",
          className: variant === "close"
            ? "h-11! border-[#45566a]! bg-[#45566a]! font-semibold! text-white! hover:border-[#344356]! hover:bg-[#344356]!"
            : "h-11! bg-[#c9252d]! font-semibold! text-white! hover:bg-[#a91f26]!",
        }}
        cancelButtonProps={{
          disabled: confirmLoading,
          className: "h-11! border-[#c1c9c0]! text-[#414942]! hover:border-[#2D5A3F]! hover:text-[#2D5A3F]!",
        }}
        centered
      >
        <p className="mb-1 text-[#414942]">
          Are you sure you want to continue with <strong>{itemName}</strong>?
        </p>
        <p className="m-0 text-sm text-[#69746d]">{actionDescription}</p>
        {errorMessage && <p role="alert" className="mt-3 mb-0 text-sm text-[#c9252d]">{errorMessage}</p>}
      </Modal>
    </ConfigProvider>
  );
}
