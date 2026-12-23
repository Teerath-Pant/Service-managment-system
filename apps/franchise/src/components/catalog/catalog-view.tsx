import { rpc } from "@shared/lib/rpc";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@shared/components/ui/alert-dialog";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ChevronLeft, ChevronRight, LayoutGrid, Plus, Search, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import type { SyntheticEvent } from "react";
import { EmptyState, LoadingState } from "@/components/shared/empty-state";
import { FranchiseModal } from "@/components/shared/franchise-modal";
import { ImageUploadField } from "@/components/shared/image-upload-field";
import { PageHeader } from "@/components/shared/page-header";

type Tab = "categories" | "subCategories" | "packages";

const TABS: { id: Tab; label: string }[] = [
  { id: "categories", label: "Categories" },
  { id: "subCategories", label: "Sub-categories" },
  { id: "packages", label: "Services" },
];

const ALL = { page: 1, pageSize: 100 };

/** A-Z by name (case-insensitive); returns a copy so the query cache is not mutated. */
function byName<T extends { name: string }>(items: readonly T[]): T[] {
  return [...items].sort((a, b) => a.name.localeCompare(b.name, undefined, { sensitivity: "base" }));
}


const PAGE_SIZE = 10;

type ListView<T> = {
  query: string;
  setQuery: (value: string) => void;
  page: number;
  setPage: (page: number) => void;
  totalPages: number;
  /** Items matching the search, before paging. */
  total: number;
  pageItems: T[];
};

/** Search (by the text `textOf` gives) and pages over a list that is already loaded. */
function useListView<T>(items: readonly T[], textOf: (item: T) => string): ListView<T> {
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const needle = query.trim().toLowerCase();
  const matching = needle === "" ? [...items] : items.filter((item) => textOf(item).toLowerCase().includes(needle));
  const totalPages = Math.max(1, Math.ceil(matching.length / PAGE_SIZE));
  // A new search starts at page 1; a shrinking list never leaves you on an empty page.
  useEffect(() => {
    setPage(1);
  }, [needle]);
  const current = Math.min(page, totalPages);
  return {
    query,
    setQuery,
    page: current,
    setPage,
    totalPages,
    total: matching.length,
    pageItems: matching.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE),
  };
}

const inputClass =
  "w-full rounded-xl border border-slate-200 bg-slate-50/60 px-3.5 py-2.5 text-sm text-slate-800 placeholder-slate-400 focus:border-orange-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-orange-500/20";
const labelClass = "mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-500";

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className={labelClass}>{label}</span>
      {children}
    </label>
  );
}

const SubmitButton = ({ busy, label }: { busy: boolean; label: string }) => (
  <button
    type="submit"
    disabled={busy}
    className="w-full rounded-xl bg-[#ff8c00] px-4 py-2.5 text-sm font-bold text-white hover:bg-[#e67300] disabled:opacity-50"
  >
    {busy ? "Saving…" : label}
  </button>
);

// What the franchise created is editable; the platform's own items are shown
// so you can build on them, but only the admin changes those.
const OwnerBadge = ({ own }: { own: boolean }) => (
  <span
    className={`ml-2 rounded-full px-2 py-0.5 text-[10px] font-bold ${
      own ? "bg-orange-50 text-[#e67300]" : "bg-slate-100 text-slate-500"
    }`}
  >
    {own ? "Yours" : "Platform"}
  </span>
);

function ActiveSwitch({
  active,
  label,
  disabled,
  onToggle,
}: {
  active: boolean;
  label: string;
  disabled: boolean;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={active}
      aria-label={label}
      disabled={disabled}
      onClick={onToggle}
      className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border-2 border-transparent transition-colors ${
        active ? "bg-emerald-500" : "bg-slate-300"
      }`}
    >
      <span
        className={`inline-block h-5 w-5 rounded-full bg-white shadow-sm transition-transform ${
          active ? "translate-x-5" : "translate-x-0"
        }`}
      />
    </button>
  );
}

function useRefresh() {
  const queryClient = useQueryClient();
  return async () => {
    await queryClient.invalidateQueries({ queryKey: rpc.services.key() });
    await queryClient.invalidateQueries({ queryKey: rpc.franchiseServices.key() });
  };
}

// ---------------- categories ----------------

function CategoryModal({ onClose }: { onClose: () => void }) {
  const refresh = useRefresh();
  const [name, setName] = useState("");
  const [image, setImage] = useState<string | null>(null);
  const create = useMutation({
    ...rpc.services.categories.create.mutationOptions({
      meta: { successMessage: "Category created" },
    }),
    onSuccess: async () => {
      await refresh();
      onClose();
    },
  });
  const submit = (e: SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    create.mutate({
      name: name.trim(),
      icon: null,
      image,
      isActive: true,
      isFeatured: false,
      sortOrder: 0,
    });
  };
  return (
    <FranchiseModal title="New category" subtitle="Visible only in your service areas." onClose={onClose}>
      <form className="space-y-4" onSubmit={submit}>
        <Field label="Name">
          <input required value={name} onChange={(e) => { setName(e.target.value); }} className={inputClass} placeholder="e.g. Water Purifier" />
        </Field>
        <ImageUploadField label="Image" existingUrl={null} onChange={(v) => { setImage(v ?? null); }} />
        <SubmitButton busy={create.isPending || name.trim() === ""} label="Create category" />
      </form>
    </FranchiseModal>
  );
}

function CategoriesTab({ franchiseId }: { franchiseId: string | null }) {
  const refresh = useRefresh();
  const list = useQuery(rpc.services.categories.list.queryOptions({ input: ALL }));
  const update = useMutation({ ...rpc.services.categories.update.mutationOptions(), onSuccess: refresh });
  const remove = useMutation({
    ...rpc.services.categories.delete.mutationOptions({ meta: { successMessage: "Category deleted" } }),
    onSuccess: refresh,
  });
  const [adding, setAdding] = useState(false);
  const items = byName(list.data?.items ?? []);
  const view = useListView(items, (c) => c.name);
  return (
    <Section
      title="Categories"
      headers={["Category", "Owner", "Status", "Actions"]}
      onAdd={() => { setAdding(true); }}
      loading={list.isLoading}
      empty={items.length === 0}
      view={view}
      modal={adding && <CategoryModal onClose={() => { setAdding(false); }} />}
    >
      {view.pageItems.map((c) => {
        const own = c.franchiseId !== null && c.franchiseId === franchiseId;
        return (
          <tr key={c.id} className="hover:bg-slate-50/60">
            <Td><Thumb src={c.image} name={c.name} /></Td>
            <Td><span className="font-bold text-slate-800">{c.name}</span></Td>
            <Td><OwnerBadge own={own} /></Td>
            <Td>
              <StatusCell active={c.isActive} own={own} label={c.name} busy={update.isPending} onToggle={() => { update.mutate({ id: c.id, isActive: !c.isActive }); }} />
            </Td>
            <Td right>
              {own && <DeleteButton name={c.name} busy={remove.isPending} onConfirm={() => { remove.mutate({ id: c.id }); }} />}
            </Td>
          </tr>
        );
      })}
    </Section>
  );
}

function SubCategoryModal({ onClose }: { onClose: () => void }) {
  const refresh = useRefresh();
  const categories = useQuery(rpc.services.categories.list.queryOptions({ input: ALL }));
  const [name, setName] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [description, setDescription] = useState("");
  const [image, setImage] = useState<string | null>(null);
  const create = useMutation({
    ...rpc.services.subCategories.create.mutationOptions({
      meta: { successMessage: "Sub-category created" },
    }),
    onSuccess: async () => {
      await refresh();
      onClose();
    },
  });
  const submit = (e: SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    create.mutate({
      categoryId,
      name: name.trim(),
      description: description.trim() === "" ? null : description.trim(),
      image,
      isActive: true,
    });
  };
  return (
    <FranchiseModal title="New sub-category" onClose={onClose}>
      <form className="space-y-4" onSubmit={submit}>
        <Field label="Category">
          <select required value={categoryId} onChange={(e) => { setCategoryId(e.target.value); }} className={inputClass}>
            <option value="">Select…</option>
            {categories.data?.items.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </Field>
        <Field label="Name">
          <input required value={name} onChange={(e) => { setName(e.target.value); }} className={inputClass} />
        </Field>
        <Field label="Description">
          <textarea rows={2} value={description} onChange={(e) => { setDescription(e.target.value); }} className={inputClass} />
        </Field>
        <ImageUploadField label="Image" existingUrl={null} onChange={(v) => { setImage(v ?? null); }} />
        <SubmitButton busy={create.isPending || name.trim() === "" || categoryId === ""} label="Create sub-category" />
      </form>
    </FranchiseModal>
  );
}

function SubCategoriesTab({ franchiseId }: { franchiseId: string | null }) {
  const refresh = useRefresh();
  const list = useQuery(rpc.services.subCategories.list.queryOptions({ input: ALL }));
  const categories = useQuery(rpc.services.categories.list.queryOptions({ input: ALL }));
  const nameOf = (id: string) => categories.data?.items.find((c) => c.id === id)?.name ?? "-";
  const update = useMutation({ ...rpc.services.subCategories.update.mutationOptions(), onSuccess: refresh });
  const remove = useMutation({
    ...rpc.services.subCategories.delete.mutationOptions({ meta: { successMessage: "Sub-category deleted" } }),
    onSuccess: refresh,
  });
  const [adding, setAdding] = useState(false);
  const items = byName(list.data?.items ?? []);
  const view = useListView(items, (s) => `${s.name} ${nameOf(s.categoryId)}`);
  return (
    <Section
      title="Sub-categories"
      headers={["Sub-category", "Category", "Owner", "Status", "Actions"]}
      onAdd={() => { setAdding(true); }}
      loading={list.isLoading}
      empty={items.length === 0}
      view={view}
      modal={adding && <SubCategoryModal onClose={() => { setAdding(false); }} />}
    >
      {view.pageItems.map((s) => {
        const own = s.franchiseId !== null && s.franchiseId === franchiseId;
        return (
          <tr key={s.id} className="hover:bg-slate-50/60">
            <Td><Thumb src={s.image} name={s.name} /></Td>
            <Td><span className="font-bold text-slate-800">{s.name}</span></Td>
            <Td><span className="text-xs font-semibold text-slate-600">{nameOf(s.categoryId)}</span></Td>
            <Td><OwnerBadge own={own} /></Td>
            <Td>
              <StatusCell active={s.isActive} own={own} label={s.name} busy={update.isPending} onToggle={() => { update.mutate({ id: s.id, isActive: !s.isActive }); }} />
            </Td>
            <Td right>
              {own && <DeleteButton name={s.name} busy={remove.isPending} onConfirm={() => { remove.mutate({ id: s.id }); }} />}
            </Td>
          </tr>
        );
      })}
    </Section>
  );
}

// ---------------- services (packages) ----------------

function PackageModal({ onClose }: { onClose: () => void }) {
  const refresh = useRefresh();
  const subs = useQuery(rpc.services.subCategories.list.queryOptions({ input: ALL }));
  const [form, setForm] = useState({
    subcategoryId: "",
    name: "",
    description: "",
    durationMinutes: "60",
    basePrice: "",
    discountPrice: "",
    taxPercentage: "18",
  });
  const [image, setImage] = useState<string | null>(null);
  const set = (key: keyof typeof form) => (e: { target: { value: string } }) => {
    setForm((f) => ({ ...f, [key]: e.target.value }));
  };
  const create = useMutation({
    ...rpc.services.packages.create.mutationOptions({
      meta: { successMessage: "Service created" },
    }),
    onSuccess: async () => {
      await refresh();
      onClose();
    },
  });
  const submit = (e: SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    create.mutate({
      subcategoryId: form.subcategoryId,
      name: form.name.trim(),
      description: form.description.trim() === "" ? null : form.description.trim(),
      image,
      durationMinutes: Number(form.durationMinutes),
      basePrice: form.basePrice.trim(),
      discountPrice: form.discountPrice.trim() === "" ? null : form.discountPrice.trim(),
      taxPercentage: form.taxPercentage.trim() === "" ? "0" : form.taxPercentage.trim(),
      isActive: true,
      isFeatured: false,
    });
  };
  const ready = form.subcategoryId !== "" && form.name.trim() !== "" && form.basePrice.trim() !== "";
  return (
    <FranchiseModal title="New service" subtitle="Your own service, offered only in your areas." maxWidthClass="max-w-xl" onClose={onClose}>
      <form className="space-y-4" onSubmit={submit}>
        <Field label="Sub-category">
          <select required value={form.subcategoryId} onChange={set("subcategoryId")} className={inputClass}>
            <option value="">Select…</option>
            {subs.data?.items.map((s) => (
              <option key={s.id} value={s.id}>{s.name}</option>
            ))}
          </select>
        </Field>
        <Field label="Name">
          <input required value={form.name} onChange={set("name")} className={inputClass} />
        </Field>
        <Field label="Description">
          <textarea rows={2} value={form.description} onChange={set("description")} className={inputClass} />
        </Field>
        <div className="grid grid-cols-2 gap-4">
          <Field label="Price (₹)">
            <input required inputMode="decimal" value={form.basePrice} onChange={set("basePrice")} className={inputClass} />
          </Field>
          <Field label="Offer price (₹, optional)">
            <input inputMode="decimal" value={form.discountPrice} onChange={set("discountPrice")} className={inputClass} />
          </Field>
          <Field label="Duration (minutes)">
            <input required inputMode="numeric" value={form.durationMinutes} onChange={set("durationMinutes")} className={inputClass} />
          </Field>
          <Field label="Tax %">
            <input inputMode="decimal" value={form.taxPercentage} onChange={set("taxPercentage")} className={inputClass} />
          </Field>
        </div>
        <ImageUploadField label="Image" existingUrl={null} onChange={(v) => { setImage(v ?? null); }} />
        <SubmitButton busy={create.isPending || !ready} label="Create service" />
      </form>
    </FranchiseModal>
  );
}

function PackagesTab({ franchiseId }: { franchiseId: string | null }) {
  const refresh = useRefresh();
  const list = useQuery(rpc.services.packages.list.queryOptions({ input: ALL }));
  const subs = useQuery(rpc.services.subCategories.list.queryOptions({ input: ALL }));
  const subName = (id: string) => subs.data?.items.find((x) => x.id === id)?.name ?? "-";
  const update = useMutation({ ...rpc.services.packages.update.mutationOptions(), onSuccess: refresh });
  const [adding, setAdding] = useState(false);
  const items = byName(list.data?.items ?? []);
  const view = useListView(items, (p) => `${p.name} ${subName(p.subcategoryId)}`);
  return (
    <Section
      title="Services"
      headers={["Service", "Sub-category", "Price", "Duration", "Owner", "Status"]}
      onAdd={() => { setAdding(true); }}
      loading={list.isLoading}
      empty={items.length === 0}
      view={view}
      modal={adding && <PackageModal onClose={() => { setAdding(false); }} />}
    >
      {view.pageItems.map((p) => {
        const own = p.franchiseId !== null && p.franchiseId === franchiseId;
        return (
          <tr key={p.id} className="hover:bg-slate-50/60">
            <Td><Thumb src={p.image} name={p.name} /></Td>
            <Td><span className="font-bold text-slate-800">{p.name}</span></Td>
            <Td><span className="text-xs font-semibold text-slate-600">{subName(p.subcategoryId)}</span></Td>
            <Td>
              <span className="text-xs font-bold text-slate-900">₹{p.discountPrice ?? p.basePrice}</span>
              {p.discountPrice !== null && (
                <span className="ml-1.5 text-xs text-slate-400 line-through">₹{p.basePrice}</span>
              )}
            </Td>
            <Td><span className="text-xs text-slate-600">{p.durationMinutes} min</span></Td>
            <Td><OwnerBadge own={own} /></Td>
            <Td>
              {own ? (
                <StatusCell active={p.isActive} own label={p.name} busy={update.isPending} onToggle={() => { update.mutate({ id: p.id, isActive: !p.isActive }); }} />
              ) : (
                <span className="text-[11px] font-semibold text-slate-400">Set on Services page</span>
              )}
            </Td>
          </tr>
        );
      })}
    </Section>
  );
}

// ---------------- shared bits ----------------

function Section({
  title,
  headers,
  onAdd,
  loading,
  empty,
  view,
  modal,
  children,
}: {
  title: string;
  headers: string[];
  onAdd: () => void;
  loading: boolean;
  empty: boolean;
  /** Search box and pages for the rows. */
  view: ListView<unknown>;
  /** The add form; kept outside the table so the markup stays valid. */
  modal: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
      <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
        <p className="text-sm font-bold text-slate-800">{title}</p>
        <button
          type="button"
          onClick={onAdd}
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#ff8c00] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#e67300]"
        >
          <Plus size={14} /> Add
        </button>
      </div>
      {!loading && !empty && (
        <div className="border-b border-slate-100 px-6 py-3">
          <label className="relative block max-w-sm">
            <Search size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={view.query}
              onChange={(e) => { view.setQuery(e.target.value); }}
              placeholder={`Search ${title.toLowerCase()}…`}
              aria-label={`Search ${title.toLowerCase()}`}
              className="w-full rounded-xl border border-slate-200 bg-slate-50/60 py-2 pl-9 pr-3 text-sm text-slate-800 placeholder-slate-400 focus:border-orange-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-orange-500/20"
            />
          </label>
        </div>
      )}
      {loading && <LoadingState label={`Loading ${title.toLowerCase()}…`} />}
      {!loading && empty && (
        <EmptyState icon={LayoutGrid} title={`No ${title.toLowerCase()} yet`} description="Add your first one." />
      )}
      {!loading && !empty && (
        <div className="overflow-x-auto">
          <table className="w-full border-collapse whitespace-nowrap text-left text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/70 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                {/* The first header sits over the picture and the name together. */}
                <th className="px-6 py-3" colSpan={2}>{headers[0]}</th>
                {headers.slice(1).map((h, i) => (
                  <th key={h} className={`px-4 py-3 ${i === headers.length - 2 && h === "Actions" ? "text-right" : ""}`}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">{children}</tbody>
          </table>
          {view.total === 0 && (
            <p className="px-6 py-8 text-center text-sm font-semibold text-slate-400">
              No {title.toLowerCase()} match &quot;{view.query.trim()}&quot;.
            </p>
          )}
        </div>
      )}
      {!loading && !empty && view.total > PAGE_SIZE && (
        <div className="flex items-center justify-between border-t border-slate-100 px-6 py-3 text-xs font-semibold text-slate-500">
          <span>
            {(view.page - 1) * PAGE_SIZE + 1}–{Math.min(view.page * PAGE_SIZE, view.total)} of {view.total}
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              aria-label="Previous page"
              disabled={view.page <= 1}
              onClick={() => { view.setPage(view.page - 1); }}
              className="rounded-lg border border-slate-200 p-1.5 hover:bg-slate-50 disabled:opacity-40"
            >
              <ChevronLeft size={14} />
            </button>
            <span>
              Page {view.page} of {view.totalPages}
            </span>
            <button
              type="button"
              aria-label="Next page"
              disabled={view.page >= view.totalPages}
              onClick={() => { view.setPage(view.page + 1); }}
              className="rounded-lg border border-slate-200 p-1.5 hover:bg-slate-50 disabled:opacity-40"
            >
              <ChevronRight size={14} />
            </button>
          </div>
        </div>
      )}
      {modal}
    </div>
  );
}

const Td = ({ children, right }: { children?: React.ReactNode; right?: boolean }) => (
  <td className={`px-4 py-3 first:pl-6 ${right ? "text-right" : ""}`}>{children}</td>
);

function Thumb({ src, name }: { src: string | null; name: string }) {
  return src === null ? (
    <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-100 text-xs font-extrabold text-slate-400">
      {name.slice(0, 1).toUpperCase()}
    </span>
  ) : (
    <img src={src} alt="" className="h-9 w-9 rounded-lg object-cover" />
  );
}

// Own items can be switched on and off; the platform's are shown as they are.
function StatusCell({
  active,
  own,
  label,
  busy,
  onToggle,
}: {
  active: boolean;
  own: boolean;
  label: string;
  busy: boolean;
  onToggle: () => void;
}) {
  if (!own) {
    return (
      <span
        className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
          active ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-500"
        }`}
      >
        {active ? "Active" : "Inactive"}
      </span>
    );
  }
  return <ActiveSwitch active={active} label={`Toggle ${label}`} disabled={busy} onToggle={onToggle} />;
}

function DeleteButton({ name, busy, onConfirm }: { name: string; busy: boolean; onConfirm: () => void }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        aria-label={`Delete ${name}`}
        disabled={busy}
        onClick={() => {
          setOpen(true);
        }}
        className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 disabled:opacity-50"
      >
        <Trash2 size={15} />
      </button>
      <AlertDialog open={open} onOpenChange={setOpen}>
        <AlertDialogContent className="rounded-2xl bg-white p-5 sm:max-w-sm">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-base font-bold text-slate-900 wrap-anywhere">
              Delete &quot;{name}&quot;?
            </AlertDialogTitle>
            <AlertDialogDescription className="text-sm text-slate-500">
              This also removes what is inside it.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <button
              type="button"
              onClick={() => {
                setOpen(false);
              }}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-600 transition hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                onConfirm();
              }}
              className="rounded-xl bg-rose-600 px-4 py-2 text-xs font-bold text-white transition hover:bg-rose-700"
            >
              Delete
            </button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

// The franchise owner's own catalog: its own categories, sub-categories and
// services, next to the platform's. Staff do not manage the catalog.
export function CatalogView() {
  const [tab, setTab] = useState<Tab>("categories");
  const franchise = useQuery(rpc.franchises.getMy.queryOptions());
  const franchiseId = franchise.data?.id ?? null;

  return (
    <div className="space-y-6">
      <PageHeader
        icon={LayoutGrid}
        title="My Catalog"
        description="Add your own categories, sub-categories and services. They show only in your service areas. Platform items can be used but not changed."
      />
      <div className="flex gap-2">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => {
              setTab(t.id);
            }}
            className={`rounded-xl px-4 py-2 text-sm font-bold transition-colors ${
              tab === t.id
                ? "bg-orange-50 text-[#e67300] ring-1 ring-orange-200/70"
                : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>
      {tab === "categories" && <CategoriesTab franchiseId={franchiseId} />}
      {tab === "subCategories" && <SubCategoriesTab franchiseId={franchiseId} />}
      {tab === "packages" && <PackagesTab franchiseId={franchiseId} />}
    </div>
  );
}
