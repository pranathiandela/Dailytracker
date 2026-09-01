export function Toast({ message, color }: { message: string; color: string }) {
  if (!message) return null;
  return (
    <div
      className="fixed bottom-4 left-1/2 -translate-x-1/2 px-4 py-2 rounded-md text-sm font-medium no-print"
      style={{ background: color, color: "#fff", zIndex: 60 }}
    >
      {message}
    </div>
  );
}
