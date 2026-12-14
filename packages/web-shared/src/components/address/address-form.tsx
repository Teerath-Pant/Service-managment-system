import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { rpc } from "@shared/lib/rpc";
import { AlertCircle, MapPin } from "lucide-react";
import { z } from "zod";
import LocationPicker from "@shared/components/location-picker";

const addressFormSchema = z.object({
  label: z.string().max(50).optional(),
  fullName: z.string().min(2, "Full name is required").max(100),
  phone: z
    .string()
    .regex(/^[6-9]\d{9}$/u, "Enter a valid 10-digit phone number"),
  addressLine1: z.string().min(3, "Address line 1 is required"),
  addressLine2: z.string().optional(),
  landmark: z.string().optional(),
  city: z.string().min(2, "City is required"),
  state: z.string().min(2, "State is required"),
  country: z.string().min(2, "Country is required"),
  postalCode: z.string().regex(/^\d{4,10}$/u, "Enter a valid postal code"),
  latitude: z
    .string()
    .refine(
      (v) => v.trim() !== "" && Number(v) >= -90 && Number(v) <= 90,
      "Pin the address on the map",
    ),
  longitude: z
    .string()
    .refine(
      (v) => v.trim() !== "" && Number(v) >= -180 && Number(v) <= 180,
      "Pin the address on the map",
    ),
  isDefault: z.boolean(),
});

export interface AddressFormData {
  id: string;
  label: string | null;
  fullName: string;
  phone: string;
  addressLine1: string;
  addressLine2: string | null;
  landmark: string | null;
  city: string;
  state: string;
  country: string;
  postalCode: string;
  latitude: string | null;
  longitude: string | null;
  isDefault: boolean;
}

interface AddressFormProps {
  initialData?: AddressFormData;
  onSuccess: () => void;
  onCancel: () => void;
}

const emptyState = {
  label: "",
  fullName: "",
  phone: "",
  addressLine1: "",
  addressLine2: "",
  landmark: "",
  city: "",
  state: "",
  country: "India",
  postalCode: "",
  latitude: "",
  longitude: "",
  isDefault: false,
};

const AddressForm = ({
  initialData,
  onSuccess,
  onCancel,
}: AddressFormProps) => {
  const queryClient = useQueryClient();
  const isEditMode = !!initialData;

  const [form, setForm] = useState(
    initialData
      ? {
          label: initialData.label ?? "",
          fullName: initialData.fullName,
          phone: initialData.phone,
          addressLine1: initialData.addressLine1,
          addressLine2: initialData.addressLine2 ?? "",
          landmark: initialData.landmark ?? "",
          city: initialData.city,
          state: initialData.state,
          country: initialData.country,
          postalCode: initialData.postalCode,
          latitude: initialData.latitude ?? "",
          longitude: initialData.longitude ?? "",
          isDefault: initialData.isDefault,
        }
      : emptyState,
  );
  const [errors, setErrors] = useState<Record<string, string>>({});
  const invalidateAll = async () => {
    await queryClient.invalidateQueries({
      queryKey: rpc.addresses.list.queryKey({ input: {} }),
    });
    if (initialData) {
      await queryClient.invalidateQueries({
        queryKey: rpc.addresses.get.queryKey({ input: { id: initialData.id } }),
      });
    }
  };

  const createMutation = useMutation(
    rpc.addresses.create.mutationOptions({
      meta: { successMessage: "Address added!" },
      onSuccess: async () => {
        await invalidateAll();
        onSuccess();
      },
    }),
  );

  const updateMutation = useMutation(
    rpc.addresses.update.mutationOptions({
      meta: { successMessage: "Address updated!" },
      onSuccess: async () => {
        await invalidateAll();
        onSuccess();
      },
    }),
  );

  const isPending = createMutation.isPending || updateMutation.isPending;

  const setField = (key: keyof typeof form, value: string | boolean) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };
  // eslint-disable-next-line typescript/no-deprecated
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});

    const result = addressFormSchema.safeParse(form);
    if (!result.success) {
      const errObj: Record<string, string> = {};
      for (const issue of result.error.issues) {
        errObj[String(issue.path[0])] = issue.message;
      }
      setErrors(errObj);
      return;
    }

    const payload = {
      label: result.data.label?.trim() ?? null,
      fullName: result.data.fullName.trim(),
      phone: result.data.phone.trim(),
      addressLine1: result.data.addressLine1.trim(),
      addressLine2: result.data.addressLine2?.trim() ?? null,
      landmark: result.data.landmark?.trim() ?? null,
      city: result.data.city.trim(),
      state: result.data.state.trim(),
      country: result.data.country.trim(),
      postalCode: result.data.postalCode.trim(),
      latitude: result.data.latitude.trim(),
      longitude: result.data.longitude.trim(),
      isDefault: result.data.isDefault,
    };

    if (isEditMode) {
      updateMutation.mutate({ id: initialData.id, ...payload });
    } else {
      createMutation.mutate(payload);
    }
  };

  let buttonLabel = "Add Address";
  if (isPending) {
    buttonLabel = "Saving...";
  } else if (isEditMode) {
    buttonLabel = "Update Address";
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3.5">
      <div className="flex items-center justify-between">
        <h3 className="text-base sm:text-lg font-extrabold text-slate-900">
          {isEditMode ? "Edit Address" : "Add New Address"}
        </h3>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <Field label="Label (e.g. Home, Work)" error={errors.label}>
          <input
            value={form.label}
            onChange={(e) => {
              setField("label", e.target.value);
            }}
            className={inputClass(!!errors.label)}
          />
        </Field>
        <Field label="Full Name" error={errors.fullName}>
          <input
            value={form.fullName}
            onChange={(e) => {
              setField("fullName", e.target.value);
            }}
            className={inputClass(!!errors.fullName)}
          />
        </Field>
        <Field label="Phone" error={errors.phone}>
          <input
            value={form.phone}
            onChange={(e) => {
              setField("phone", e.target.value);
            }}
            className={inputClass(!!errors.phone)}
          />
        </Field>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        <Field label="Address Line 1" error={errors.addressLine1}>
          <input
            value={form.addressLine1}
            onChange={(e) => {
              setField("addressLine1", e.target.value);
            }}
            className={inputClass(!!errors.addressLine1)}
          />
        </Field>

        <Field label="Address Line 2 (optional)" error={errors.addressLine2}>
          <input
            value={form.addressLine2}
            onChange={(e) => {
              setField("addressLine2", e.target.value);
            }}
            className={inputClass(false)}
          />
        </Field>

        <Field
          label="Landmark (optional)"
          error={errors.landmark}
          className="sm:col-span-2 lg:col-span-1"
        >
          <input
            value={form.landmark}
            onChange={(e) => {
              setField("landmark", e.target.value);
            }}
            className={inputClass(false)}
          />
        </Field>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Field label="Postal Code" error={errors.postalCode}>
          <input
            value={form.postalCode}
            onChange={(e) => {
              setField("postalCode", e.target.value);
            }}
            className={inputClass(!!errors.postalCode)}
          />
        </Field>
        <Field label="City" error={errors.city}>
          <input
            value={form.city}
            onChange={(e) => {
              setField("city", e.target.value);
            }}
            className={inputClass(!!errors.city)}
          />
        </Field>
        <Field label="State" error={errors.state}>
          <input
            value={form.state}
            onChange={(e) => {
              setField("state", e.target.value);
            }}
            className={inputClass(!!errors.state)}
          />
        </Field>
        <Field label="Country" error={errors.country}>
          <input
            value={form.country}
            onChange={(e) => {
              setField("country", e.target.value);
            }}
            className={inputClass(!!errors.country)}
          />
        </Field>
      </div>

      <div>
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
          <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-800">
            <MapPin size={13} className="text-orange-500" /> Pin location on map
          </p>
          <span className="text-[11px] font-medium text-slate-600">
            Needed to show you partners near this address.
          </span>
        </div>
        <LocationPicker
          className="h-44 sm:h-48"
          value={{ latitude: form.latitude, longitude: form.longitude }}
          onChange={({ latitude, longitude }) => {
            setField("latitude", latitude);
            setField("longitude", longitude);
          }}
        />
        {(errors.latitude || errors.longitude) && (
          <ErrorText>{errors.latitude || errors.longitude}</ErrorText>
        )}
      </div>

      {(createMutation.isError || updateMutation.isError) && (
        <p className="text-red-600 text-xs font-medium flex items-center gap-1">
          <AlertCircle size={12} />{" "}
          {(createMutation.error ?? updateMutation.error)?.message}
        </p>
      )}

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pt-2 border-t border-slate-100">
        <label className="flex items-center gap-2 text-sm font-semibold text-slate-700 cursor-pointer">
          <input
            type="checkbox"
            checked={form.isDefault}
            onChange={(e) => {
              setField("isDefault", e.target.checked);
            }}
            className="h-4 w-4 accent-[#ff8f00]"
          />
          Set as default address
        </label>

        <div className="flex gap-2 sm:w-64">
          <button
            type="button"
            onClick={onCancel}
            className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold py-2.5 rounded-xl text-sm transition cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isPending}
            className="flex-1 bg-[#ff8f00] hover:bg-[#e68000] text-white font-bold py-2.5 rounded-xl text-sm transition disabled:opacity-50 cursor-pointer"
          >
            {buttonLabel}
          </button>
        </div>
      </div>
    </form>
  );
};

const inputClass = (hasError: boolean) =>
  `w-full text-sm font-medium text-slate-900 bg-white placeholder:text-slate-400 px-3 py-2 rounded-xl border focus:outline-none transition-all ${
    hasError
      ? "border-red-300 focus:border-red-500"
      : "border-slate-300 focus:border-[#ff8f00]"
  }`;

const ErrorText = ({ children }: { children: React.ReactNode }) => (
  <p className="text-red-500 text-xs font-medium flex items-center gap-1 mt-1">
    <AlertCircle size={12} /> {children}
  </p>
);

const Field = ({
  label,
  error,
  className = "",
  children,
}: {
  label: string;
  error?: string;
  className?: string;
  children: React.ReactNode;
}) => (
  <div className={`space-y-1 ${className}`}>
    <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider">
      {label}
    </label>
    {children}
    {error !== undefined && error !== "" && (
      <ErrorText>{error}</ErrorText>
    )}
  </div>
);

export default AddressForm;
