import Link from "next/link";

const styles = {
  success: "border-emerald-200 bg-emerald-50 text-emerald-800",
  error: "border-red-200 bg-red-50 text-red-800",
  info: "border-blue-200 bg-blue-50 text-blue-800",
};

// message = { type: "success" | "error" | "info", text: string, link?: { href, label } }
export default function Alert({ message, onClose }) {
  if (!message) return null;

  return (
    <div
      role="alert"
      className={`mb-4 flex items-start justify-between gap-4 rounded-lg border px-4 py-3 text-sm ${
        styles[message.type] || styles.info
      }`}
    >
      <span>
        {message.text}
        {message.link && (
          <>
            {" "}
            <Link href={message.link.href} className="font-semibold underline">
              {message.link.label}
            </Link>
          </>
        )}
      </span>
      {onClose && (
        <button type="button" onClick={onClose} aria-label="Dismiss message" className="opacity-60 hover:opacity-100">
          ✕
        </button>
      )}
    </div>
  );
}
