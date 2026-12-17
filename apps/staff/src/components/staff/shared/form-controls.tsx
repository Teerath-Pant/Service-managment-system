export const inputClass =
  "w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm font-medium text-slate-800 focus:outline-none focus:border-[#ff8c00] focus:ring-2 focus:ring-orange-500/15 transition-all";

export function ErrorText({ message }: { message?: string }) {
  if (message === undefined || message === "") {
    return null;
  }
  return <p className="mt-1 text-xs font-medium text-red-500">{message}</p>;
}
