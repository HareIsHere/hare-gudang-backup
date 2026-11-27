import { Head, usePage, useForm, router } from '@inertiajs/react';
import {
    Users,
    Plus,
    Warehouse as WarehouseIcon,
    Trash2,
    X,
    Search,
} from 'lucide-react';
import { useState } from 'react';
import * as ItemController from '@/actions/App/Http/Controllers/ItemController';
import * as WarehouseController from '@/actions/App/Http/Controllers/WarehouseController';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import WarehouseFilter from '@/components/warehouse-filter';
import { index as inventoryIndex } from '@/routes/inventory';
import type { Item, Warehouse, User } from '@/types/inventory';
import type { Product, Worksite } from '@/types/master';

export default function InventoryIndex({
    items,
    warehouses,
    users,
    categories = [],
    masterProducts = [],
    masterWorksites = [],
    filters,
}: {
    items: Item[];
    warehouses: Warehouse[];
    users: User[];
    categories?: string[];
    masterProducts?: Product[];
    masterWorksites?: Worksite[];
    filters: { warehouse_id: number | null };
}) {
    const { auth } = usePage().props as any;
    const user = auth.user;
    const isAdmin = user.role === 'admin' || user.role === 'super_admin';

    const [searchQuery, setSearchQuery] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('all');

    const filteredItems = items.filter((item) => {
        const matchesSearch =
            item.item_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            (item.category &&
                item.category
                    .toLowerCase()
                    .includes(searchQuery.toLowerCase()));

        const matchesCategory =
            selectedCategory === 'all' ||
            (item.category &&
                item.category.toLowerCase() === selectedCategory.toLowerCase());

        return matchesSearch && matchesCategory;
    });

    return (
        <>
            <Head title="Inventory" />
            <div className="p-6">
                <div className="mb-8 flex flex-col items-start justify-between gap-4 md:flex-row md:flex-wrap md:items-center">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight">
                            Inventory Management
                        </h1>
                    </div>
                    {isAdmin && (
                        <div className="flex max-w-full flex-wrap gap-2">
                            {user.role === 'super_admin' && (
                                <>
                                    <ManageWarehousesDialog
                                        warehouses={warehouses}
                                        worksites={masterWorksites}
                                    />
                                    <ManageAccessDialog
                                        warehouses={warehouses}
                                        users={users}
                                    />
                                </>
                            )}
                            <AddItemDialog
                                warehouses={warehouses}
                                categories={categories}
                                masterProducts={masterProducts}
                            />
                        </div>
                    )}
                </div>

                <div className="overflow-hidden rounded-xl border border-neutral-200 bg-white shadow-sm dark:border-neutral-800 dark:bg-neutral-900">
                    <div className="flex flex-wrap items-end justify-between gap-3 border-b border-neutral-200 bg-neutral-50/50 p-4 dark:border-neutral-800 dark:bg-neutral-900/50">
                        <div className="relative w-full sm:max-w-xs">
                            <Search className="absolute top-2.5 left-2.5 h-4 w-4 text-neutral-400" />
                            <Input
                                placeholder="Search by name or category..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="h-9 w-full bg-white pr-8 pl-9 text-sm dark:bg-neutral-950"
                            />
                            {searchQuery && (
                                <button
                                    onClick={() => setSearchQuery('')}
                                    className="absolute top-2.5 right-2.5 text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-200"
                                >
                                    <X className="h-4 w-4" />
                                </button>
                            )}
                        </div>
                        <WarehouseFilter
                            warehouses={warehouses}
                            value={filters.warehouse_id}
                            href={inventoryIndex().url}
                        />
                        <div className="flex w-full items-center gap-2 sm:w-auto">
                            <Label className="shrink-0 text-xs font-semibold tracking-wider text-neutral-500 uppercase dark:text-neutral-400">
                                Category Filter:
                            </Label>
                            <Select
                                value={selectedCategory}
                                onValueChange={setSelectedCategory}
                            >
                                <SelectTrigger className="h-9 w-full bg-white text-sm sm:w-[180px] dark:bg-neutral-950">
                                    <SelectValue placeholder="All Categories" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">
                                        All Categories
                                    </SelectItem>
                                    {categories.map((cat) => (
                                        <SelectItem key={cat} value={cat}>
                                            {cat}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-neutral-200 dark:divide-neutral-800">
                            <thead className="bg-neutral-55 dark:bg-neutral-800/50">
                                <tr>
                                    <th className="px-6 py-4 text-left text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                                        Item Details
                                    </th>
                                    <th className="px-6 py-4 text-left text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                                        Stock by Warehouse
                                    </th>
                                    <th className="px-6 py-4 text-left text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                                        Total Quantity
                                    </th>
                                    {isAdmin && (
                                        <th className="px-6 py-4 text-center text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                                            Actions
                                        </th>
                                    )}
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-neutral-200 bg-white dark:divide-neutral-800 dark:bg-neutral-900">
                                {filteredItems.length === 0 && (
                                    <tr>
                                        <td
                                            colSpan={isAdmin ? 4 : 3}
                                            className="px-6 py-12 text-center text-sm text-muted-foreground italic"
                                        >
                                            No items found matching the
                                            criteria.
                                        </td>
                                    </tr>
                                )}
                                {filteredItems.map((item) => {
                                    const totalQty =
                                        item.inventories?.reduce(
                                            (sum, inv) => sum + inv.quantity,
                                            0,
                                        ) || 0;

                                    return (
                                        <tr
                                            key={item.item_id}
                                            className="transition-colors hover:bg-neutral-50 dark:hover:bg-neutral-800/50"
                                        >
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="text-sm font-semibold text-neutral-900 dark:text-neutral-100">
                                                    {item.item_name}
                                                </div>
                                                <div className="mt-1.5 flex flex-wrap items-center gap-2">
                                                    <span className="text-neutral-450 text-[10px] font-medium">
                                                        REF: #{item.item_id}
                                                    </span>
                                                    {item.specification && (
                                                        <Badge
                                                            variant="outline"
                                                            className="h-5 rounded border-blue-200 bg-blue-50 px-1.5 py-0 text-[10px] font-normal text-blue-700 dark:border-blue-900 dark:bg-blue-950/40 dark:text-blue-300"
                                                        >
                                                            Spec:{' '}
                                                            {
                                                                item
                                                                    .specification
                                                                    .name
                                                            }
                                                        </Badge>
                                                    )}
                                                    {isAdmin ? (
                                                        <EditCategoryDialog
                                                            item={item}
                                                            categories={
                                                                categories
                                                            }
                                                        />
                                                    ) : (
                                                        item.category && (
                                                            <Badge
                                                                variant="secondary"
                                                                className="h-5 rounded px-1.5 py-0 text-[10px] font-normal"
                                                            >
                                                                {item.category}
                                                            </Badge>
                                                        )
                                                    )}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="flex flex-wrap gap-2">
                                                    {item.inventories &&
                                                    item.inventories.length >
                                                        0 ? (
                                                        item.inventories.map(
                                                            (inv) => (
                                                                <Badge
                                                                    key={inv.id}
                                                                    variant="secondary"
                                                                    className="flex items-center gap-1.5 border-none px-2 py-0.5"
                                                                >
                                                                    <WarehouseIcon className="h-3 w-3 text-muted-foreground" />
                                                                    <span className="font-medium">
                                                                        {
                                                                            inv
                                                                                .warehouse
                                                                                ?.name
                                                                        }
                                                                        :
                                                                    </span>
                                                                    <span className="font-bold">
                                                                        {
                                                                            inv.quantity
                                                                        }
                                                                    </span>
                                                                </Badge>
                                                            ),
                                                        )
                                                    ) : (
                                                        <span className="text-xs text-neutral-400 italic">
                                                            No stock recorded
                                                        </span>
                                                    )}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="flex items-center gap-2">
                                                    <span
                                                        className={`text-sm font-black ${totalQty > 0 ? 'text-neutral-900 dark:text-neutral-100' : 'text-red-500'}`}
                                                    >
                                                        {totalQty}
                                                    </span>
                                                    {totalQty === 0 && (
                                                        <Badge
                                                            variant="destructive"
                                                            className="h-4 px-1 text-[8px] leading-none uppercase"
                                                        >
                                                            Out of Stock
                                                        </Badge>
                                                    )}
                                                </div>
                                            </td>
                                            {isAdmin && (
                                                <td className="px-6 py-4 text-right text-sm font-medium whitespace-nowrap">
                                                    <div className="flex justify-end gap-2">
                                                        <EditItemDialog
                                                            item={item}
                                                            warehouses={
                                                                warehouses
                                                            }
                                                            categories={
                                                                categories
                                                            }
                                                            masterProducts={
                                                                masterProducts
                                                            }
                                                        />
                                                        <DeleteItemButton
                                                            item={item}
                                                        />
                                                    </div>
                                                </td>
                                            )}
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            <datalist id="categories-list">
                {categories.map((cat) => (
                    <option key={cat} value={cat} />
                ))}
            </datalist>
        </>
    );
}

function MasterProductSelector({
    products,
    value,
    onSelect,
    error,
}: {
    products: Product[];
    value: string;
    onSelect: (prod: Product | null) => void;
    error?: string;
}) {
    const [isOpen, setIsOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [activeIndex, setActiveIndex] = useState(-1);

    const selectedProduct = products.find((p) => p.id.toString() === value);
    const displayValue = isOpen
        ? searchQuery
        : selectedProduct
          ? `${selectedProduct.name}${selectedProduct.category ? ` (${selectedProduct.category})` : ''}`
          : '';

    const filtered =
        searchQuery === '' || searchQuery === (selectedProduct?.name || '')
            ? products
            : products.filter(
                  (p) =>
                      p.name
                          .toLowerCase()
                          .includes(searchQuery.toLowerCase()) ||
                      (p.category &&
                          p.category
                              .toLowerCase()
                              .includes(searchQuery.toLowerCase())),
              );

    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'ArrowDown') {
            e.preventDefault();
            setActiveIndex((prev) => {
                if (!filtered.length) {
                    return -1;
                }

                return (prev + 1) % filtered.length;
            });
        } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            setActiveIndex((prev) => {
                if (!filtered.length) {
                    return -1;
                }

                if (prev <= 0) {
                    return filtered.length - 1;
                }

                return prev - 1;
            });
        } else if (e.key === 'Tab') {
            if (isOpen && filtered.length > 0) {
                e.preventDefault();
                setActiveIndex((prev) => {
                    if (e.shiftKey) {
                        if (prev <= 0) {
                            return filtered.length - 1;
                        }

                        return prev - 1;
                    }

                    return (prev + 1) % filtered.length;
                });
            }
        } else if (e.key === 'Enter') {
            if (
                isOpen &&
                filtered.length > 0 &&
                activeIndex >= 0 &&
                activeIndex < filtered.length
            ) {
                e.preventDefault();
                onSelect(filtered[activeIndex]);
                setIsOpen(false);
            }
        } else if (e.key === 'Escape') {
            setIsOpen(false);
        }
    };

    return (
        <div className="relative">
            <div className="relative flex items-center">
                <Search className="pointer-events-none absolute left-3 h-4 w-4 text-neutral-400" />
                <Input
                    id="master_product_select"
                    placeholder="Search master product by name or category..."
                    value={displayValue}
                    onChange={(e) => {
                        setSearchQuery(e.target.value);
                        setIsOpen(true);
                        setActiveIndex(-1);
                    }}
                    onFocus={() => {
                        setSearchQuery('');
                        setIsOpen(true);
                        setActiveIndex(-1);
                    }}
                    onBlur={() => {
                        setTimeout(() => setIsOpen(false), 200);
                    }}
                    onKeyDown={handleKeyDown}
                    autoComplete="off"
                    className="bg-white pr-8 pl-9 dark:bg-neutral-900"
                />
                {selectedProduct && !isOpen && (
                    <button
                        type="button"
                        onClick={(e) => {
                            e.stopPropagation();
                            onSelect(null);
                            setSearchQuery('');
                        }}
                        className="absolute right-2.5 text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-200"
                        title="Clear selection"
                    >
                        <X className="h-4 w-4" />
                    </button>
                )}
            </div>
            {isOpen && (
                <div className="absolute z-50 mt-1 max-h-60 w-full overflow-auto rounded-md border border-neutral-200 bg-white p-1 shadow-lg dark:border-neutral-800 dark:bg-neutral-900">
                    {filtered.length > 0 ? (
                        filtered.map((p, idx) => (
                            <div
                                key={p.id}
                                className={`flex cursor-pointer items-center justify-between rounded-sm px-2.5 py-1.5 text-sm transition-colors ${
                                    idx === activeIndex
                                        ? 'bg-neutral-100 text-neutral-900 dark:bg-neutral-800 dark:text-neutral-50'
                                        : 'text-neutral-700 hover:bg-neutral-50 dark:text-neutral-300 dark:hover:bg-neutral-800/50'
                                }`}
                                onMouseDown={(e) => {
                                    e.preventDefault();
                                    onSelect(p);
                                    setIsOpen(false);
                                }}
                            >
                                <span className="font-medium text-neutral-900 dark:text-neutral-100">
                                    {p.name}
                                </span>
                                {p.category && (
                                    <span className="text-xs text-neutral-400 dark:text-neutral-500">
                                        {p.category}
                                    </span>
                                )}
                            </div>
                        ))
                    ) : (
                        <div className="p-3 text-center text-xs text-neutral-500 dark:text-neutral-400">
                            No matching products found
                        </div>
                    )}
                </div>
            )}
            {error && (
                <p className="mt-1.5 text-xs font-medium text-red-500">
                    {error}
                </p>
            )}
        </div>
    );
}

function AddItemDialog({
    warehouses,
    categories,
    masterProducts = [],
}: {
    warehouses: Warehouse[];
    categories: string[];
    masterProducts?: Product[];
}) {
    const [open, setOpen] = useState(false);
    const [mode, setMode] = useState<'new' | 'master'>('new');
    const [masterError, setMasterError] = useState<string | null>(null);
    const { data, setData, post, processing, errors, reset, clearErrors } =
        useForm({
            product_id: '',
            product_specification_id: '',
            item_name: '',
            category: '',
            warehouse_id: '',
            initial_quantity: 0,
        });

    const selectedMasterProduct = masterProducts.find(
        (p) => p.id.toString() === data.product_id,
    );
    const availableSpecs = selectedMasterProduct?.specifications || [];

    const handleModeChange = (newMode: 'new' | 'master') => {
        setMode(newMode);
        setMasterError(null);
        clearErrors();

        if (newMode === 'new') {
            setData((prev) => ({
                ...prev,
                product_id: '',
                product_specification_id: '',
                item_name: '',
                category: '',
            }));
        } else {
            setData((prev) => ({
                ...prev,
                product_id: '',
                product_specification_id: '',
                item_name: '',
                category: '',
            }));
        }
    };

    const handleMasterProductSelect = (prod: Product | null) => {
        setMasterError(null);

        if (prod) {
            setData((prev) => ({
                ...prev,
                product_id: prod.id.toString(),
                product_specification_id: '',
                item_name: prod.name,
                category: prod.category,
            }));
        } else {
            setData((prev) => ({
                ...prev,
                product_id: '',
                product_specification_id: '',
                item_name: '',
                category: '',
            }));
        }
    };

    const submit = (e: React.FormEvent) => {
        e.preventDefault();

        if (mode === 'master' && !data.product_id) {
            setMasterError('Please select a master product.');

            return;
        }

        setMasterError(null);
        post(ItemController.store().url, {
            onSuccess: () => {
                setOpen(false);
                reset();
                setMode('new');
                setMasterError(null);
            },
        });
    };

    return (
        <Dialog
            open={open}
            onOpenChange={(isOpen) => {
                setOpen(isOpen);

                if (!isOpen) {
                    reset();
                    setMode('new');
                    setMasterError(null);
                    clearErrors();
                }
            }}
        >
            <DialogTrigger asChild>
                <Button className="gap-2 rounded-lg shadow-sm">
                    <Plus className="h-4 w-4" />
                    Add Product
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[440px]">
                <DialogHeader>
                    <DialogTitle>Add New Product</DialogTitle>
                    <DialogDescription>
                        Select a product from Feature Master or create custom
                        stock.
                    </DialogDescription>
                </DialogHeader>

                <div className="grid grid-cols-2 gap-1 rounded-lg bg-neutral-100 p-1 dark:bg-neutral-800">
                    <button
                        type="button"
                        onClick={() => handleModeChange('new')}
                        className={`flex items-center justify-center rounded-md py-1.5 text-xs font-medium transition-all sm:text-sm ${
                            mode === 'new'
                                ? 'bg-white font-semibold text-neutral-900 shadow-xs dark:bg-neutral-900 dark:text-neutral-100'
                                : 'text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-neutral-100'
                        }`}
                    >
                        New Product
                    </button>
                    <button
                        type="button"
                        onClick={() => handleModeChange('master')}
                        className={`flex items-center justify-center rounded-md py-1.5 text-xs font-medium transition-all sm:text-sm ${
                            mode === 'master'
                                ? 'bg-white font-semibold text-neutral-900 shadow-xs dark:bg-neutral-900 dark:text-neutral-100'
                                : 'text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-neutral-100'
                        }`}
                    >
                        Select from Master
                    </button>
                </div>

                <form onSubmit={submit} className="mt-2 space-y-4">
                    {mode === 'new' ? (
                        <>
                            <div className="space-y-1.5">
                                <Label htmlFor="item_name">Product Name</Label>
                                <Input
                                    id="item_name"
                                    placeholder="e.g. MacBook Pro M3"
                                    value={data.item_name}
                                    onChange={(e) =>
                                        setData('item_name', e.target.value)
                                    }
                                    className="bg-white dark:bg-neutral-900"
                                />
                                {errors.item_name && (
                                    <p className="text-xs font-medium text-red-500">
                                        {errors.item_name}
                                    </p>
                                )}
                            </div>

                            <div className="space-y-1.5">
                                <Label htmlFor="category">Category</Label>
                                <CategoryInput
                                    id="category"
                                    value={data.category}
                                    onChange={(val) => setData('category', val)}
                                    categories={categories}
                                    error={errors.category}
                                />
                            </div>
                        </>
                    ) : (
                        <>
                            <div className="space-y-1.5">
                                <Label htmlFor="master_product_select">
                                    Master Product
                                </Label>
                                {masterProducts.length > 0 ? (
                                    <MasterProductSelector
                                        products={masterProducts}
                                        value={data.product_id}
                                        onSelect={handleMasterProductSelect}
                                        error={
                                            masterError ||
                                            errors.product_id ||
                                            (mode === 'master' &&
                                            errors.item_name
                                                ? 'Please select a master product.'
                                                : undefined)
                                        }
                                    />
                                ) : (
                                    <div className="rounded-md border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800 dark:border-amber-900/50 dark:bg-amber-950/40 dark:text-amber-300">
                                        No products available in Feature Master.
                                        You can switch to &quot;New
                                        Product&quot; to create one.
                                    </div>
                                )}
                            </div>

                            {selectedMasterProduct && (
                                <div className="rounded-md border border-neutral-200/80 bg-neutral-50/70 p-2.5 text-xs text-neutral-600 dark:border-neutral-800 dark:bg-neutral-900/40 dark:text-neutral-400">
                                    <div className="flex items-center justify-between">
                                        <span className="font-medium text-neutral-500 dark:text-neutral-400">
                                            Category
                                        </span>
                                        <Badge
                                            variant="secondary"
                                            className="h-5 rounded px-1.5 py-0 text-[10px] font-normal"
                                        >
                                            {selectedMasterProduct.category ||
                                                'General'}
                                        </Badge>
                                    </div>
                                </div>
                            )}

                            {selectedMasterProduct &&
                                availableSpecs.length > 0 && (
                                    <div className="space-y-1.5">
                                        <Label htmlFor="product_spec">
                                            Specification (Optional)
                                        </Label>
                                        <Select
                                            value={
                                                data.product_specification_id
                                            }
                                            onValueChange={(val) =>
                                                setData(
                                                    'product_specification_id',
                                                    val === '__none__'
                                                        ? ''
                                                        : val,
                                                )
                                            }
                                        >
                                            <SelectTrigger
                                                id="product_spec"
                                                className="bg-white dark:bg-neutral-900"
                                            >
                                                <SelectValue placeholder="Select specification..." />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="__none__">
                                                    None / Standard
                                                </SelectItem>
                                                {availableSpecs.map((s) => (
                                                    <SelectItem
                                                        key={s.id}
                                                        value={s.id.toString()}
                                                    >
                                                        {s.name}{' '}
                                                        {s.part_number
                                                            ? `(${s.part_number})`
                                                            : ''}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    </div>
                                )}
                        </>
                    )}

                    <div className="space-y-4 rounded-lg border border-neutral-100 bg-neutral-50 p-4 dark:border-neutral-800 dark:bg-neutral-800/50">
                        <div className="text-xs font-bold tracking-wider text-neutral-400 uppercase">
                            Initial Stock (Optional)
                        </div>
                        <div className="space-y-1.5">
                            <Label htmlFor="warehouse_id">Warehouse</Label>
                            <WarehouseInput
                                id="warehouse_id"
                                value={data.warehouse_id}
                                onChange={(val) => setData('warehouse_id', val)}
                                warehouses={warehouses}
                                error={errors.warehouse_id}
                            />
                        </div>
                        <div className="space-y-1.5">
                            <Label htmlFor="initial_quantity">Quantity</Label>
                            <Input
                                id="initial_quantity"
                                type="number"
                                className="bg-white dark:bg-neutral-900"
                                value={data.initial_quantity.toString()}
                                onChange={(e) =>
                                    setData(
                                        'initial_quantity',
                                        parseInt(e.target.value) || 0,
                                    )
                                }
                            />
                        </div>
                    </div>

                    <DialogFooter>
                        <Button
                            type="submit"
                            disabled={processing}
                            className="w-full"
                        >
                            Save Product
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}

function ManageAccessDialog({
    warehouses,
    users,
}: {
    warehouses: Warehouse[];
    users: User[];
}) {
    const [open, setOpen] = useState(false);
    const { data, setData, post, processing, reset } = useForm({
        user_id: '',
        warehouse_id: '',
    });

    const assignUser = (e: React.FormEvent) => {
        e.preventDefault();
        post(WarehouseController.assignUser().url, {
            onSuccess: () => reset('user_id'),
        });
    };

    const removeUser = (userId: number, warehouseId: number) => {
        router.post(WarehouseController.removeUser().url, {
            user_id: userId,
            warehouse_id: warehouseId,
        });
    };

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button variant="outline" className="gap-2">
                    <Users className="h-4 w-4" />
                    Manage Access
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[500px]">
                <DialogHeader>
                    <DialogTitle>Warehouse User Access</DialogTitle>
                    <DialogDescription>
                        Assign or remove user access to specific warehouses.
                    </DialogDescription>
                </DialogHeader>

                <form
                    onSubmit={assignUser}
                    className="mt-4 flex items-end gap-2 rounded-lg border border-neutral-100 bg-neutral-50 p-4 dark:border-neutral-800 dark:bg-neutral-800/50"
                >
                    <div className="flex-1 space-y-1.5">
                        <Label>User</Label>
                        <Select
                            value={data.user_id}
                            onValueChange={(val) => setData('user_id', val)}
                        >
                            <SelectTrigger className="bg-white dark:bg-neutral-900">
                                <SelectValue placeholder="Select user" />
                            </SelectTrigger>
                            <SelectContent>
                                {users.map((u) => (
                                    <SelectItem
                                        key={u.id}
                                        value={u.id.toString()}
                                    >
                                        {u.name} ({u.email})
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="flex-1 space-y-1.5">
                        <Label>To Warehouse</Label>
                        <Select
                            value={data.warehouse_id}
                            onValueChange={(val) =>
                                setData('warehouse_id', val)
                            }
                        >
                            <SelectTrigger className="bg-white dark:bg-neutral-900">
                                <SelectValue placeholder="Warehouse" />
                            </SelectTrigger>
                            <SelectContent>
                                {warehouses.map((w) => (
                                    <SelectItem
                                        key={w.id}
                                        value={w.id.toString()}
                                    >
                                        {w.name}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                    <Button
                        type="submit"
                        disabled={
                            processing || !data.user_id || !data.warehouse_id
                        }
                        size="icon"
                    >
                        <Plus className="h-4 w-4" />
                    </Button>
                </form>

                <div className="mt-6 max-h-[300px] space-y-4 overflow-y-auto pr-2">
                    <div className="text-xs font-bold tracking-wider text-neutral-400 uppercase">
                        Current Assignments
                    </div>
                    {warehouses.map((warehouse) => (
                        <div key={warehouse.id} className="space-y-2">
                            <div className="flex items-center gap-1.5 text-sm font-semibold text-neutral-600 dark:text-neutral-400">
                                <WarehouseIcon className="h-3.5 w-3.5" />
                                {warehouse.name}
                            </div>
                            <div className="flex flex-wrap gap-2">
                                {warehouse.users &&
                                warehouse.users.length > 0 ? (
                                    warehouse.users.map((u) => (
                                        <Badge
                                            key={u.id}
                                            variant="secondary"
                                            className="group flex items-center gap-1 py-0.5 pr-1 pl-2"
                                        >
                                            <span className="text-[10px]">
                                                {u.name}
                                            </span>
                                            <button
                                                onClick={() =>
                                                    removeUser(
                                                        u.id,
                                                        warehouse.id,
                                                    )
                                                }
                                                className="rounded-full p-0.5 transition-colors hover:text-red-500"
                                            >
                                                <X className="h-3 w-3" />
                                            </button>
                                        </Badge>
                                    ))
                                ) : (
                                    <span className="ml-5 text-[10px] text-neutral-400 italic">
                                        No users assigned
                                    </span>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            </DialogContent>
        </Dialog>
    );
}

function EditItemDialog({
    item,
    warehouses,
    categories,
    masterProducts = [],
}: {
    item: Item;
    warehouses: Warehouse[];
    categories: string[];
    masterProducts?: Product[];
}) {
    const [open, setOpen] = useState(false);
    const { data, setData, patch, processing, errors, reset } = useForm({
        product_id: item.product_id ? item.product_id.toString() : '',
        product_specification_id: item.product_specification_id
            ? item.product_specification_id.toString()
            : '',
        item_name: item.item_name,
        category: item.category || '',
        warehouse_id: '',
        quantity_adjustment: 0,
    });

    const selectedMasterProduct = masterProducts.find(
        (p) => p.id.toString() === data.product_id,
    );
    const availableSpecs = selectedMasterProduct?.specifications || [];

    const handleMasterProductSelect = (productId: string) => {
        if (productId === '__custom__') {
            setData({
                ...data,
                product_id: '',
                product_specification_id: '',
            });

            return;
        }

        const prod = masterProducts.find((p) => p.id.toString() === productId);

        if (prod) {
            setData({
                ...data,
                product_id: prod.id.toString(),
                product_specification_id: '',
                item_name: prod.name,
                category: prod.category,
            });
        }
    };

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        patch(ItemController.update({ item: item.item_id }).url, {
            onSuccess: () => {
                setOpen(false);
                reset('warehouse_id', 'quantity_adjustment');
            },
        });
    };

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button variant="outline" size="sm" className="h-8">
                    Edit
                </Button>
            </DialogTrigger>
            <DialogContent className="max-h-[calc(100dvh-2rem)] min-w-0 overflow-y-auto sm:max-w-[440px]">
                <DialogHeader>
                    <DialogTitle>Edit Product</DialogTitle>
                    <DialogDescription>
                        Update product details, master reference, or adjust
                        stock.
                    </DialogDescription>
                </DialogHeader>
                <form onSubmit={submit} className="mt-4 min-w-0 space-y-5">
                    {masterProducts.length > 0 && (
                        <div className="space-y-1.5">
                            <Label htmlFor="edit_master_product">
                                Master Product Link
                            </Label>
                            <Select
                                value={data.product_id || '__custom__'}
                                onValueChange={handleMasterProductSelect}
                            >
                                <SelectTrigger
                                    id="edit_master_product"
                                    className="w-full min-w-0 bg-white *:data-[slot=select-value]:min-w-0 *:data-[slot=select-value]:truncate dark:bg-neutral-900"
                                >
                                    <SelectValue placeholder="Select Master Product..." />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="__custom__">
                                        Custom (Unlinked)
                                    </SelectItem>
                                    {masterProducts.map((p) => (
                                        <SelectItem
                                            key={p.id}
                                            value={p.id.toString()}
                                        >
                                            {p.name} ({p.category})
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                    )}

                    {selectedMasterProduct && availableSpecs.length > 0 && (
                        <div className="space-y-1.5">
                            <Label htmlFor="edit_product_spec">
                                Specification (Optional)
                            </Label>
                            <Select
                                value={data.product_specification_id}
                                onValueChange={(val) =>
                                    setData(
                                        'product_specification_id',
                                        val === '__none__' ? '' : val,
                                    )
                                }
                            >
                                <SelectTrigger
                                    id="edit_product_spec"
                                    className="w-full min-w-0 bg-white *:data-[slot=select-value]:min-w-0 *:data-[slot=select-value]:truncate dark:bg-neutral-900"
                                >
                                    <SelectValue placeholder="Select specification..." />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="__none__">
                                        None / Standard
                                    </SelectItem>
                                    {availableSpecs.map((s) => (
                                        <SelectItem
                                            key={s.id}
                                            value={s.id.toString()}
                                        >
                                            {s.name}{' '}
                                            {s.part_number
                                                ? `(${s.part_number})`
                                                : ''}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                    )}

                    <div className="space-y-1.5">
                        <Label htmlFor="edit_item_name">Product Name</Label>
                        <Input
                            id="edit_item_name"
                            value={data.item_name}
                            onChange={(e) =>
                                setData('item_name', e.target.value)
                            }
                        />
                        {errors.item_name && (
                            <p className="text-xs font-medium text-red-500">
                                {errors.item_name}
                            </p>
                        )}
                    </div>

                    <div className="space-y-1.5">
                        <Label htmlFor="edit_category">Category</Label>
                        <CategoryInput
                            id="edit_category"
                            value={data.category}
                            onChange={(val) => setData('category', val)}
                            categories={categories}
                            error={errors.category}
                        />
                    </div>

                    <div className="space-y-4 rounded-lg border border-neutral-100 bg-neutral-50 p-4 dark:border-neutral-800 dark:bg-neutral-800/50">
                        <div className="text-xs font-bold tracking-wider text-neutral-400 uppercase">
                            Adjust Stock (Optional)
                        </div>
                        <div className="space-y-1.5">
                            <Label htmlFor="edit_warehouse_id">
                                Target Warehouse
                            </Label>
                            <Select
                                value={data.warehouse_id}
                                onValueChange={(val) =>
                                    setData('warehouse_id', val)
                                }
                            >
                                <SelectTrigger className="w-full min-w-0 bg-white *:data-[slot=select-value]:min-w-0 *:data-[slot=select-value]:truncate dark:bg-neutral-900">
                                    <SelectValue placeholder="Select warehouse" />
                                </SelectTrigger>
                                <SelectContent>
                                    {warehouses.map((w) => (
                                        <SelectItem
                                            key={w.id}
                                            value={w.id.toString()}
                                        >
                                            {w.name}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-1.5">
                            <Label htmlFor="edit_quantity_adjustment">
                                Quantity Adjustment
                            </Label>
                            <Input
                                id="edit_quantity_adjustment"
                                type="number"
                                className="bg-white dark:bg-neutral-900"
                                value={data.quantity_adjustment.toString()}
                                onChange={(e) =>
                                    setData(
                                        'quantity_adjustment',
                                        parseInt(e.target.value) || 0,
                                    )
                                }
                                placeholder="e.g. 10 or -5"
                            />
                            <p className="text-[10px] text-muted-foreground">
                                Enter a positive value to add stock, or a
                                negative value to reduce stock.
                            </p>
                            {errors.quantity_adjustment && (
                                <p className="text-xs font-medium text-red-500">
                                    {errors.quantity_adjustment}
                                </p>
                            )}
                        </div>
                    </div>

                    <div className="flex flex-col-reverse justify-end gap-2 pt-4 sm:flex-row">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => {
                                setOpen(false);
                                reset();
                            }}
                            className="w-full sm:w-auto"
                        >
                            Cancel
                        </Button>
                        <Button
                            type="submit"
                            disabled={processing}
                            className="w-full sm:w-auto"
                        >
                            Update Product
                        </Button>
                    </div>
                </form>
            </DialogContent>
        </Dialog>
    );
}

function ManageWarehousesDialog({
    warehouses,
    worksites = [],
}: {
    warehouses: Warehouse[];
    worksites?: Worksite[];
}) {
    const [open, setOpen] = useState(false);
    const { data, setData, post, processing, errors, reset } = useForm({
        worksite_id: '',
        name: '',
        location: '',
    });

    const handleWorksiteSelect = (worksiteId: string) => {
        if (worksiteId === '__none__') {
            setData({ ...data, worksite_id: '' });

            return;
        }

        const ws = worksites.find((w) => w.id.toString() === worksiteId);

        if (ws) {
            setData({
                ...data,
                worksite_id: ws.id.toString(),
                name: data.name || ws.name,
                location: data.location || ws.address || ws.name,
            });
        }
    };

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        post(WarehouseController.store().url, {
            onSuccess: () => {
                reset();
            },
        });
    };

    const handleDelete = (id: number, name: string) => {
        if (
            confirm(
                `Are you sure you want to permanently delete the warehouse "${name}"? This will also remove all associated inventory records.`,
            )
        ) {
            router.delete(WarehouseController.destroy({ warehouse: id }).url, {
                preserveScroll: true,
                onSuccess: () => {
                    // Props are automatically refreshed and toast is triggered
                },
            });
        }
    };

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button variant="outline" className="gap-2">
                    <WarehouseIcon className="h-4 w-4" />
                    Manage Warehouses
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[500px]">
                <DialogHeader>
                    <DialogTitle>Manage Warehouses</DialogTitle>
                    <DialogDescription>
                        Add new warehouses linked to Feature Master Worksites or
                        manage existing ones.
                    </DialogDescription>
                </DialogHeader>

                <form
                    onSubmit={submit}
                    className="mt-4 space-y-4 rounded-lg border border-neutral-100 bg-neutral-50 p-4 dark:border-neutral-800 dark:bg-neutral-800/50"
                >
                    <div className="text-neutral-450 dark:text-neutral-450 mb-2 text-xs font-bold tracking-wider uppercase">
                        Create New Warehouse
                    </div>

                    {worksites.length > 0 && (
                        <div className="space-y-1.5">
                            <Label htmlFor="master_worksite">
                                Master Worksite (Optional)
                            </Label>
                            <Select
                                value={data.worksite_id}
                                onValueChange={handleWorksiteSelect}
                            >
                                <SelectTrigger
                                    id="master_worksite"
                                    className="bg-white dark:bg-neutral-900"
                                >
                                    <SelectValue placeholder="Select Worksite from Feature Master" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="__none__">
                                        None / Standalone
                                    </SelectItem>
                                    {worksites.map((ws) => (
                                        <SelectItem
                                            key={ws.id}
                                            value={ws.id.toString()}
                                        >
                                            {ws.name} ({ws.group})
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                    )}

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <div className="space-y-1.5">
                            <Label htmlFor="warehouse_name">Name</Label>
                            <Input
                                id="warehouse_name"
                                placeholder="e.g. Jakarta Hub"
                                className="bg-white dark:bg-neutral-900"
                                value={data.name}
                                onChange={(e) =>
                                    setData('name', e.target.value)
                                }
                            />
                            {errors.name && (
                                <p className="text-xs font-medium text-red-500">
                                    {errors.name}
                                </p>
                            )}
                        </div>
                        <div className="space-y-1.5">
                            <Label htmlFor="warehouse_location">Location</Label>
                            <Input
                                id="warehouse_location"
                                placeholder="e.g. West Jakarta"
                                className="bg-white dark:bg-neutral-900"
                                value={data.location}
                                onChange={(e) =>
                                    setData('location', e.target.value)
                                }
                            />
                            {errors.location && (
                                <p className="text-xs font-medium text-red-500">
                                    {errors.location}
                                </p>
                            )}
                        </div>
                    </div>
                    <Button
                        type="submit"
                        disabled={processing || !data.name}
                        className="mt-2 w-full"
                    >
                        Add Warehouse
                    </Button>
                </form>

                <div className="mt-6 max-h-[300px] space-y-4 overflow-y-auto pr-2">
                    <div className="text-xs font-bold tracking-wider text-neutral-400 uppercase">
                        Current Warehouses ({warehouses.length})
                    </div>
                    {warehouses.length === 0 ? (
                        <div className="text-neutral-550 py-4 text-center text-sm italic">
                            No warehouses registered.
                        </div>
                    ) : (
                        <div className="divide-neutral-150 divide-y dark:divide-neutral-800">
                            {warehouses.map((warehouse) => (
                                <div
                                    key={warehouse.id}
                                    className="group flex items-center justify-between py-2.5"
                                >
                                    <div className="flex items-start gap-2.5">
                                        <WarehouseIcon className="mt-1 h-4 w-4 shrink-0 text-neutral-400" />
                                        <div>
                                            <div className="text-neutral-850 flex items-center gap-1.5 text-sm font-semibold dark:text-neutral-100">
                                                <span>{warehouse.name}</span>
                                                {warehouse.worksite && (
                                                    <Badge
                                                        variant="outline"
                                                        className="h-4 border-indigo-200 bg-indigo-50 px-1 text-[9px] font-normal text-indigo-700 dark:border-indigo-900 dark:bg-indigo-950/40 dark:text-indigo-300"
                                                    >
                                                        {
                                                            warehouse.worksite
                                                                .name
                                                        }
                                                    </Badge>
                                                )}
                                            </div>
                                            {warehouse.location && (
                                                <div className="text-neutral-450 text-xs dark:text-neutral-400">
                                                    {warehouse.location}
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        size="icon"
                                        className="h-8 w-8 text-neutral-400 transition-colors hover:bg-red-50 hover:text-red-500 dark:hover:bg-red-950/30"
                                        onClick={() =>
                                            handleDelete(
                                                warehouse.id,
                                                warehouse.name,
                                            )
                                        }
                                    >
                                        <Trash2 className="h-4 w-4" />
                                    </Button>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </DialogContent>
        </Dialog>
    );
}

function DeleteItemButton({ item }: { item: Item }) {
    const { delete: destroy, processing } = useForm();

    const submit = () => {
        if (
            confirm(
                'Are you sure you want to delete this product? This will also remove all associated inventory records across warehouses.',
            )
        ) {
            destroy(ItemController.destroy({ item: item.item_id }).url);
        }
    };

    return (
        <Button
            variant="destructive"
            size="sm"
            className="h-8"
            onClick={submit}
            disabled={processing}
        >
            <Trash2 className="h-3.5 w-3.5" />
        </Button>
    );
}

function EditCategoryDialog({
    item,
    categories,
}: {
    item: Item;
    categories: string[];
}) {
    const [open, setOpen] = useState(false);
    const { data, setData, patch, processing } = useForm({
        category: item.category || '',
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        patch(ItemController.updateCategory({ item: item.item_id }).url, {
            onSuccess: () => {
                setOpen(false);
            },
        });
    };

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <button type="button" className="inline-flex items-center">
                    {item.category ? (
                        <Badge
                            variant="secondary"
                            className="h-5 cursor-pointer rounded px-1.5 py-0 text-[10px] font-normal hover:bg-neutral-200 dark:hover:bg-neutral-800"
                        >
                            {item.category}
                        </Badge>
                    ) : (
                        <span className="cursor-pointer text-[10px] text-neutral-400 italic hover:text-neutral-900 hover:underline dark:text-neutral-500 dark:hover:text-neutral-100">
                            + Add Category
                        </span>
                    )}
                </button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[420px]">
                <DialogHeader>
                    <DialogTitle>Update Category</DialogTitle>
                    <DialogDescription>
                        Set or change the category for {item.item_name}.
                    </DialogDescription>
                </DialogHeader>
                <form onSubmit={submit} className="mt-4 space-y-4">
                    <div className="space-y-1.5">
                        <Label htmlFor={`cat-input-${item.item_id}`}>
                            Category Name
                        </Label>
                        <CategoryInput
                            id={`cat-input-${item.item_id}`}
                            value={data.category}
                            onChange={(val) => setData('category', val)}
                            categories={categories}
                        />
                    </div>
                    <DialogFooter>
                        <Button
                            type="submit"
                            disabled={processing}
                            className="w-full"
                        >
                            Save Category
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}

function CategoryInput({
    id,
    value,
    onChange,
    categories,
    error,
}: {
    id: string;
    value: string;
    onChange: (val: string) => void;
    categories: string[];
    error?: string;
}) {
    const [isOpen, setIsOpen] = useState(false);
    const [activeIndex, setActiveIndex] = useState(-1);

    const filtered = categories.filter((cat) =>
        cat.toLowerCase().includes(value.toLowerCase()),
    );

    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'ArrowDown') {
            e.preventDefault();
            setActiveIndex((prev) => {
                if (!filtered.length) {
                    return -1;
                }

                return (prev + 1) % filtered.length;
            });
        } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            setActiveIndex((prev) => {
                if (!filtered.length) {
                    return -1;
                }

                if (prev <= 0) {
                    return filtered.length - 1;
                }

                return prev - 1;
            });
        } else if (e.key === 'Tab') {
            if (isOpen && filtered.length > 0) {
                e.preventDefault();
                setActiveIndex((prev) => {
                    if (e.shiftKey) {
                        if (prev <= 0) {
                            return filtered.length - 1;
                        }

                        return prev - 1;
                    } else {
                        return (prev + 1) % filtered.length;
                    }
                });
            }
        } else if (e.key === 'Enter') {
            if (
                isOpen &&
                filtered.length > 0 &&
                activeIndex >= 0 &&
                activeIndex < filtered.length
            ) {
                e.preventDefault();
                onChange(filtered[activeIndex]);
                setIsOpen(false);
            }
        } else if (e.key === 'Escape') {
            setIsOpen(false);
        }
    };

    return (
        <div className="relative">
            <Input
                id={id}
                placeholder="e.g. Electronics, Furniture"
                value={value}
                onChange={(e) => {
                    onChange(e.target.value);
                    setIsOpen(true);
                    setActiveIndex(-1);
                }}
                onFocus={() => {
                    setIsOpen(true);
                    setActiveIndex(-1);
                }}
                onBlur={() => {
                    setTimeout(() => setIsOpen(false), 150);
                }}
                onKeyDown={handleKeyDown}
                autoComplete="off"
            />
            {isOpen && filtered.length > 0 && (
                <div className="absolute z-50 mt-1 max-h-60 w-full overflow-auto rounded-md border border-neutral-200 bg-white p-1 shadow-md dark:border-neutral-800 dark:bg-neutral-900">
                    {filtered.map((cat, idx) => (
                        <div
                            key={cat}
                            className={`cursor-pointer rounded-sm px-2.5 py-1.5 text-sm transition-colors ${
                                idx === activeIndex
                                    ? 'bg-neutral-100 text-neutral-900 dark:bg-neutral-800 dark:text-neutral-50'
                                    : 'text-neutral-700 hover:bg-neutral-50 dark:text-neutral-300 dark:hover:bg-neutral-800/50'
                            }`}
                            onMouseDown={(e) => {
                                e.preventDefault();
                                onChange(cat);
                                setIsOpen(false);
                            }}
                        >
                            {cat}
                        </div>
                    ))}
                </div>
            )}
            {error && (
                <p className="mt-1.5 text-xs font-medium text-red-500">
                    {error}
                </p>
            )}
        </div>
    );
}

function WarehouseInput({
    id,
    value,
    onChange,
    warehouses,
    error,
}: {
    id: string;
    value: string;
    onChange: (val: string) => void;
    warehouses: Warehouse[];
    error?: string;
}) {
    const [isOpen, setIsOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [activeIndex, setActiveIndex] = useState(-1);

    const selectedWarehouse = warehouses.find((w) => w.id.toString() === value);
    const displayValue = isOpen ? searchQuery : selectedWarehouse?.name || '';

    const filtered =
        searchQuery === (selectedWarehouse?.name || '')
            ? warehouses
            : warehouses.filter((w) =>
                  w.name.toLowerCase().includes(searchQuery.toLowerCase()),
              );

    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'ArrowDown') {
            e.preventDefault();
            setActiveIndex((prev) => {
                if (!filtered.length) {
                    return -1;
                }

                return (prev + 1) % filtered.length;
            });
        } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            setActiveIndex((prev) => {
                if (!filtered.length) {
                    return -1;
                }

                if (prev <= 0) {
                    return filtered.length - 1;
                }

                return prev - 1;
            });
        } else if (e.key === 'Tab') {
            if (isOpen && filtered.length > 0) {
                e.preventDefault();
                setActiveIndex((prev) => {
                    if (e.shiftKey) {
                        if (prev <= 0) {
                            return filtered.length - 1;
                        }

                        return prev - 1;
                    } else {
                        return (prev + 1) % filtered.length;
                    }
                });
            }
        } else if (e.key === 'Enter') {
            if (
                isOpen &&
                filtered.length > 0 &&
                activeIndex >= 0 &&
                activeIndex < filtered.length
            ) {
                e.preventDefault();
                onChange(filtered[activeIndex].id.toString());
                setIsOpen(false);
            }
        } else if (e.key === 'Escape') {
            setIsOpen(false);
        }
    };

    return (
        <div className="relative">
            <Input
                id={id}
                placeholder="Select warehouse"
                value={displayValue}
                onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setIsOpen(true);
                    setActiveIndex(-1);
                }}
                onFocus={() => {
                    setSearchQuery(selectedWarehouse?.name || '');
                    setIsOpen(true);
                    setActiveIndex(-1);
                }}
                onBlur={() => {
                    setTimeout(() => setIsOpen(false), 150);
                }}
                onKeyDown={handleKeyDown}
                autoComplete="off"
                className="bg-white dark:bg-neutral-900"
            />
            {isOpen && filtered.length > 0 && (
                <div className="absolute z-50 mt-1 max-h-60 w-full overflow-auto rounded-md border border-neutral-200 bg-white p-1 shadow-md dark:border-neutral-800 dark:bg-neutral-900">
                    {filtered.map((w, idx) => (
                        <div
                            key={w.id}
                            className={`cursor-pointer rounded-sm px-2.5 py-1.5 text-sm transition-colors ${
                                idx === activeIndex
                                    ? 'bg-neutral-100 text-neutral-900 dark:bg-neutral-800 dark:text-neutral-50'
                                    : 'text-neutral-700 hover:bg-neutral-50 dark:text-neutral-300 dark:hover:bg-neutral-800/50'
                            }`}
                            onMouseDown={(e) => {
                                e.preventDefault();
                                onChange(w.id.toString());
                                setIsOpen(false);
                            }}
                        >
                            {w.name}
                        </div>
                    ))}
                </div>
            )}
            {error && (
                <p className="mt-1.5 text-xs font-medium text-red-500">
                    {error}
                </p>
            )}
        </div>
    );
}

InventoryIndex.layout = {
    breadcrumbs: [{ title: 'Inventory', href: inventoryIndex().url }],
};
