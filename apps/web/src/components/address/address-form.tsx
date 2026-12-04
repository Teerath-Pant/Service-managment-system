import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { rpc } from "@/lib/rpc";
import { AlertCircle, ChevronDown, ChevronUp, MapPin } from "lucide-react";
import { z } from "zod";
import LocationPicker from "@/components/location-picker";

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
      (v) =>
        v === "" ||
        (!Number.isNaN(Number(v)) && Number(v) >= -90 && Number(v) <= 90),
      "Invalid latitude (-90 to 90)",
    )
    .optional(),
  longitude: z
    .string()
    .refine(
      (v) =>
        v === "" ||
        (!Number.isNaN(Number(v)) && Number(v) >= -180 && Number(v) <= 180),
      "Invalid longitude (-180 to 180)",
    )
    .optional(),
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
  // toggle — hidden by default, shows LocationPicker when opened
  // const [showLocationPicker, setShowLocationPicker] = useState(
  //   !!(initialData?.latitude && initialData?.longitude),
  // );
  const [showLocationPicker, setShowLocationPicker] = useState(
    initialData?.latitude !== null && initialData?.longitude !== null,
  );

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
      // const errObj: Record<string, string> = {};
      // result.error.issues.forEach((issue) => {
      //   errObj[String(issue.path[0])] = issue.message;
      // });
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
      latitude: result.data.latitude?.trim() ?? null,
      longitude: result.data.longitude?.trim() ?? null,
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
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-base font-bold text-slate-800">
          {isEditMode ? "Edit Address" : "Add New Address"}
        </h3>
      </div>

      <div className="grid sm:grid-cols-2 gap-3">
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
      </div>

      <div className="grid sm:grid-cols-2 gap-3">
        <Field label="Phone" error={errors.phone}>
          <input
            value={form.phone}
            onChange={(e) => {
              setField("phone", e.target.value);
            }}
            className={inputClass(!!errors.phone)}
          />
        </Field>
        <Field label="Postal Code" error={errors.postalCode}>
          <input
            value={form.postalCode}
            onChange={(e) => {
              setField("postalCode", e.target.value);
            }}
            className={inputClass(!!errors.postalCode)}
          />
        </Field>
      </div>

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

      <Field label="Landmark (optional)" error={errors.landmark}>
        <input
          value={form.landmark}
          onChange={(e) => {
            setField("landmark", e.target.value);
          }}
          className={inputClass(false)}
        />
      </Field>

      <div className="grid sm:grid-cols-3 gap-3">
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

      {/* Location toggle — hidden by default */}
      <div className="border border-slate-100 rounded-xl overflow-hidden">
        <button
          type="button"
          onClick={() => {
            setShowLocationPicker((s) => !s);
          }}
          className="w-full flex items-center justify-between px-3 py-2.5 bg-slate-50/60 hover:bg-slate-100/60 transition"
        >
          <span className="flex items-center gap-1.5 text-xs font-semibold text-slate-600">
            <MapPin size={13} className="text-orange-500" /> Pin exact location
            (optional)
          </span>
          {showLocationPicker ? (
            <ChevronUp size={14} className="text-slate-400" />
          ) : (
            <ChevronDown size={14} className="text-slate-400" />
          )}
        </button>

        {showLocationPicker && (
          <div className="p-3">
            <LocationPicker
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
        )}
      </div>

      <label className="flex items-center gap-2 text-sm font-semibold text-slate-600">
        <input
          type="checkbox"
          checked={form.isDefault}
          onChange={(e) => {
            setField("isDefault", e.target.checked);
          }}
        />
        Set as default address
      </label>

      {(createMutation.isError || updateMutation.isError) && (
        <p className="text-red-600 text-xs font-medium flex items-center gap-1">
          <AlertCircle size={12} />{" "}
          {(createMutation.error ?? updateMutation.error)?.message}
        </p>
      )}

      <div className="flex gap-2 pt-2">
        <button
          type="button"
          onClick={onCancel}
          className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold py-2.5 rounded-xl text-sm transition"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={isPending}
          className="flex-1 bg-[#ff8f00] hover:bg-[#e68000] text-white font-bold py-2.5 rounded-xl text-sm transition disabled:opacity-50"
        >
          {/* {isPending
            ? "Saving..."
            : isEditMode
              ? "Update Address"
              : "Add Address"} */}
          {buttonLabel}
        </button>
      </div>
    </form>
  );
};

const inputClass = (hasError: boolean) =>
  `w-full text-sm font-medium text-slate-800 bg-slate-50/50 px-3 py-2.5 rounded-xl border focus:outline-none transition-all ${
    hasError
      ? "border-red-300 focus:border-red-500"
      : "border-slate-200 focus:border-[#ff8f00]"
  }`;

const ErrorText = ({ children }: { children: React.ReactNode }) => (
  <p className="text-red-500 text-xs font-medium flex items-center gap-1 mt-1">
    <AlertCircle size={12} /> {children}
  </p>
);

const Field = ({
  label,
  error,
  children,
}: {
  label: string;
  error?: string;
  children: React.ReactNode;
}) => (
  <div className="space-y-1.5">
    <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
      {label}
    </label>
    {children}
    {error !== undefined && error !== "" && (
      <ErrorText>{error}</ErrorText>
    )}
  </div>
);

export default AddressForm;
