import Link from "next/link";

const styles = {
  success: "border-leaf/20 bg-leaf-soft text-leaf-dark",
  error: "border-chilli/25 bg-chilli-soft text-chilli",
  info: "border-turmeric/40 bg-turmeric-soft text-ink",
};

// message = { type: "success" | "error" | "info", text: string, link?: { href, label } }
export default function Alert({ message, onClose }) {
  if (!message) return null;

  return (
    <div
      role={message.type === "error" ? "alert" : "status"}
      className={`mb-6 flex items-start justify-between gap-4 rounded-xl border px-4 py-3 text-[15px] ${
        styles[message.type] || styles.info
      }`}
    >
      <p>
        {message.text}
        {message.link && (
          <>
            {" "}
            <Link href={message.link.href} className="font-semibold underline underline-offset-2">
              {message.link.label}
            </Link>
          </>
        )}
      </p>
      {onClose && (
        <button
          type="button"
          onClick={onClose}
          aria-label="Dismiss message"
          className="shrink-0 rounded-full px-1.5 opacity-60 hover:opacity-100"
        >
          ✕
        </button>
      )}
    </div>
  );
}
