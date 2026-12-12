import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@shared/components/ui/alert-dialog";
import { Loader2, Trash2 } from "lucide-react";

type ConfirmDeleteAddressDialogProps = {
  open: boolean;
  label?: string | null;
  description?: string;
  isPending?: boolean;
  errorMessage?: string | null;
  onConfirm: () => void;
  onClose: () => void;
};

/** Custom confirmation dialog replacing native window.confirm() for address deletion. */
const ConfirmDeleteAddressDialog = ({
  open,
  label,
  description = "Your past bookings are not affected.",
  isPending = false,
  errorMessage = null,
  onConfirm,
  onClose,
}: ConfirmDeleteAddressDialogProps) => {
  const displayLabel =
    label !== null && label !== undefined && label !== "" ? label : "Home";

  return (
    <AlertDialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen && !isPending) {
          onClose();
        }
      }}
    >
      <AlertDialogContent className="w-[calc(100%-1.5rem)] max-h-[85dvh] overflow-y-auto bg-white rounded-2xl p-5 sm:p-6 ring-slate-100 shadow-xl sm:max-w-md">
        <AlertDialogHeader className="sm:place-items-start sm:text-left">
          <div className="mb-1 inline-flex size-11 items-center justify-center rounded-xl bg-red-50 text-red-600">
            <Trash2 size={20} />
          </div>
          <AlertDialogTitle className="text-lg font-bold text-slate-900">
            Delete &ldquo;{displayLabel}&rdquo; address?
          </AlertDialogTitle>
          <AlertDialogDescription className="text-sm text-slate-500">
            {description}
          </AlertDialogDescription>
        </AlertDialogHeader>

        {errorMessage !== null && errorMessage !== "" && (
          <p className="rounded-xl bg-red-50 px-3 py-2 text-xs font-semibold text-red-600">
            {errorMessage}
          </p>
        )}

        <AlertDialogFooter className="-mx-6 -mb-6 mt-2 rounded-b-2xl border-slate-100 bg-slate-50/70 px-6 py-4">
          <button
            type="button"
            onClick={onClose}
            disabled={isPending}
            className="rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={isPending}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-red-600 px-5 py-2.5 text-sm font-semibold text-white shadow-md shadow-red-600/15 transition hover:bg-red-700 active:scale-[0.98] disabled:opacity-50"
          >
            {isPending && <Loader2 size={15} className="animate-spin" />}
            {isPending ? "Deleting..." : "Delete Address"}
          </button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};

export default ConfirmDeleteAddressDialog;
