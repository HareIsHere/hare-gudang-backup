import { Head, useForm } from '@inertiajs/react';
import { Plus, Search } from 'lucide-react';
import { useState } from 'react';
import type { FormEvent } from 'react';
import {
    destroy,
    index,
    store,
    update,
} from '@/actions/App/Http/Controllers/Master/VendorController';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

interface Vendor {
    id: number;
    name: string;
    phone_number: string;
    quoted_price: string;
}

const priceFormatter = new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
});

export default function VendorsIndex({ vendors }: { vendors: Vendor[] }) {
    const [search, setSearch] = useState('');
    const [formOpen, setFormOpen] = useState(false);
    const [editingVendor, setEditingVendor] = useState<Vendor | null>(null);
    const [deletingVendor, setDeletingVendor] = useState<Vendor | null>(null);
    const form = useForm({ name: '', phone_number: '', quoted_price: '' });
    const deleteForm = useForm({});
    const searchQuery = search.trim().toLowerCase();
    const filteredVendors = vendors.filter((vendor) =>
        `${vendor.name} ${vendor.phone_number}`
            .toLowerCase()
            .includes(searchQuery),
    );

    function openForm(vendor: Vendor | null) {
        setEditingVendor(vendor);
        form.clearErrors();
        form.setData({
            name: vendor?.name ?? '',
            phone_number: vendor?.phone_number ?? '',
            quoted_price: vendor?.quoted_price ?? '',
        });
        setFormOpen(true);
    }

    function saveVendor(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        const options = {
            preserveScroll: true,
            onSuccess: () => setFormOpen(false),
        };

        if (editingVendor) {
            form.put(update(editingVendor.id).url, options);
        } else {
            form.post(store().url, options);
        }
    }

    function deleteVendor(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        if (!deletingVendor) {
            return;
        }

        deleteForm.delete(destroy(deletingVendor.id).url, {
            preserveScroll: true,
            onSuccess: () => setDeletingVendor(null),
        });
    }

    return (
        <div className="flex min-w-0 flex-1 flex-col gap-6 p-4 md:p-6">
            <Head title="Vendors" />
            <div className="flex flex-wrap items-center justify-between gap-3">
                <h1 className="text-2xl font-bold tracking-tight">Vendors</h1>
                <Button onClick={() => openForm(null)}>
                    <Plus /> Add Vendor
                </Button>
            </div>

            <div className="min-w-0 overflow-hidden rounded-xl border bg-card text-card-foreground">
                <div className="border-b p-4">
                    <div className="relative max-w-md">
                        <Search className="pointer-events-none absolute top-3 left-3 size-4 text-muted-foreground" />
                        <Input
                            aria-label="Search vendors"
                            placeholder="Search by vendor name or phone..."
                            className="pl-9"
                            value={search}
                            onChange={(event) => setSearch(event.target.value)}
                        />
                    </div>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                        <thead className="border-b bg-muted/50 text-left text-muted-foreground">
                            <tr>
                                <th className="px-4 py-3 font-medium">
                                    Vendor name
                                </th>
                                <th className="px-4 py-3 font-medium">
                                    Phone number
                                </th>
                                <th className="px-4 py-3 text-right font-medium whitespace-nowrap">
                                    Quoted price (IDR)
                                </th>
                                <th className="px-4 py-3 text-right font-medium">
                                    Actions
                                </th>
                            </tr>
                        </thead>
                        <tbody className="divide-y">
                            {filteredVendors.map((vendor) => (
                                <tr key={vendor.id}>
                                    <td className="min-w-40 px-4 py-3 font-medium wrap-anywhere">
                                        {vendor.name}
                                    </td>
                                    <td className="px-4 py-3 whitespace-nowrap">
                                        {vendor.phone_number}
                                    </td>
                                    <td className="px-4 py-3 text-right whitespace-nowrap tabular-nums">
                                        {priceFormatter.format(
                                            Number(vendor.quoted_price),
                                        )}
                                    </td>
                                    <td className="px-4 py-3">
                                        <div className="flex justify-end gap-2">
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                onClick={() => openForm(vendor)}
                                                aria-label={`Edit ${vendor.name}`}
                                            >
                                                Edit
                                            </Button>
                                            <Button
                                                variant="destructive"
                                                size="sm"
                                                onClick={() => {
                                                    deleteForm.clearErrors();
                                                    setDeletingVendor(vendor);
                                                }}
                                                aria-label={`Delete ${vendor.name}`}
                                            >
                                                Delete
                                            </Button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                            {filteredVendors.length === 0 && (
                                <tr>
                                    <td
                                        colSpan={4}
                                        className="p-8 text-center text-muted-foreground"
                                    >
                                        {vendors.length === 0
                                            ? 'No vendors yet. Add a vendor to get started.'
                                            : 'No matching vendors.'}
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            <Dialog
                open={formOpen}
                onOpenChange={(open) => {
                    if (!form.processing) {
                        setFormOpen(open);
                    }
                }}
            >
                <DialogContent className="max-h-[calc(100dvh-2rem)] min-w-0 overflow-y-auto sm:max-w-[440px]">
                    <DialogHeader>
                        <DialogTitle>
                            {editingVendor ? 'Edit Vendor' : 'Add Vendor'}
                        </DialogTitle>
                        <DialogDescription>
                            Store contact details and one quoted price for this
                            vendor.
                        </DialogDescription>
                    </DialogHeader>
                    <form onSubmit={saveVendor} className="grid min-w-0 gap-4">
                        <div className="grid min-w-0 gap-2">
                            <Label htmlFor="vendor-name">Vendor name</Label>
                            <Input
                                id="vendor-name"
                                value={form.data.name}
                                onChange={(event) =>
                                    form.setData('name', event.target.value)
                                }
                                maxLength={255}
                                required
                                autoFocus
                                aria-invalid={!!form.errors.name}
                            />
                            <InputError message={form.errors.name} />
                        </div>
                        <div className="grid min-w-0 gap-2">
                            <Label htmlFor="vendor-phone">Phone number</Label>
                            <Input
                                id="vendor-phone"
                                type="tel"
                                value={form.data.phone_number}
                                onChange={(event) =>
                                    form.setData(
                                        'phone_number',
                                        event.target.value,
                                    )
                                }
                                maxLength={50}
                                required
                                aria-invalid={!!form.errors.phone_number}
                            />
                            <InputError message={form.errors.phone_number} />
                        </div>
                        <div className="grid min-w-0 gap-2">
                            <Label htmlFor="vendor-price">
                                Quoted price (IDR)
                            </Label>
                            <Input
                                id="vendor-price"
                                type="number"
                                inputMode="decimal"
                                min="0"
                                max="9999999999999.99"
                                step="0.01"
                                value={form.data.quoted_price}
                                onChange={(event) =>
                                    form.setData(
                                        'quoted_price',
                                        event.target.value,
                                    )
                                }
                                required
                                aria-invalid={!!form.errors.quoted_price}
                            />
                            <InputError message={form.errors.quoted_price} />
                        </div>
                        <DialogFooter>
                            <Button
                                type="button"
                                variant="outline"
                                disabled={form.processing}
                                onClick={() => setFormOpen(false)}
                            >
                                Cancel
                            </Button>
                            <Button type="submit" disabled={form.processing}>
                                {form.processing ? 'Saving...' : 'Save Vendor'}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            <Dialog
                open={!!deletingVendor}
                onOpenChange={(open) => {
                    if (!open && !deleteForm.processing) {
                        setDeletingVendor(null);
                    }
                }}
            >
                <DialogContent className="max-h-[calc(100dvh-2rem)] min-w-0 overflow-y-auto sm:max-w-[440px]">
                    <DialogHeader>
                        <DialogTitle>Delete Vendor</DialogTitle>
                        <DialogDescription className="wrap-anywhere">
                            Delete {deletingVendor?.name}? This permanently
                            removes this vendor.
                        </DialogDescription>
                    </DialogHeader>
                    <form onSubmit={deleteVendor}>
                        <DialogFooter>
                            <Button
                                type="button"
                                variant="outline"
                                disabled={deleteForm.processing}
                                onClick={() => setDeletingVendor(null)}
                            >
                                Cancel
                            </Button>
                            <Button
                                type="submit"
                                variant="destructive"
                                disabled={deleteForm.processing}
                            >
                                {deleteForm.processing
                                    ? 'Deleting...'
                                    : 'Delete Vendor'}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
        </div>
    );
}

VendorsIndex.layout = {
    breadcrumbs: [{ title: 'Vendors', href: index().url }],
};
