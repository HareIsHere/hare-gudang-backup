import { Head } from '@inertiajs/react';
import MutationExportDialog from '@/components/mutation-export-dialog';
import { Badge } from '@/components/ui/badge';
import WarehouseFilter from '@/components/warehouse-filter';
import { index as mutationsIndex } from '@/routes/admin/mutations';
import type { InventoryMutation, Warehouse } from '@/types/inventory';

export default function MutationsIndex({
    mutations,
    warehouses,
    filters,
    timezone,
}: {
    mutations: InventoryMutation[];
    warehouses: Warehouse[];
    filters: { warehouse_id: number | null };
    timezone: string;
}) {
    return (
        <>
            <Head title="Inventory Mutation Log" />
            <div className="p-6">
                <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight">
                            Inventory Mutation Log
                        </h1>
                        <p className="text-neutral-500 dark:text-neutral-400">
                            A comprehensive history of all inventory movements
                            including stock-ins, fulfillments, and transfers.
                        </p>
                    </div>
                    <MutationExportDialog
                        warehouses={warehouses}
                        timezone={timezone}
                    />
                </div>

                <div className="overflow-hidden rounded-xl border border-neutral-200 bg-white shadow-sm dark:border-neutral-800 dark:bg-neutral-900">
                    <div className="border-b p-4">
                        <WarehouseFilter
                            warehouses={warehouses}
                            value={filters.warehouse_id}
                            href={mutationsIndex().url}
                        />
                    </div>
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-neutral-200 dark:divide-neutral-800">
                            <thead className="bg-neutral-50 dark:bg-neutral-800/50">
                                <tr>
                                    <th className="px-6 py-4 text-left text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                                        Timestamp
                                    </th>
                                    <th className="px-6 py-4 text-left text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                                        Type
                                    </th>
                                    <th className="px-6 py-4 text-left text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                                        Product
                                    </th>
                                    <th className="px-6 py-4 text-left text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                                        Movement
                                    </th>
                                    <th className="px-6 py-4 text-left text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                                        Qty
                                    </th>
                                    <th className="px-6 py-4 text-left text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                                        User
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-neutral-200 bg-white dark:divide-neutral-800 dark:bg-neutral-900">
                                {mutations.length === 0 && (
                                    <tr>
                                        <td
                                            colSpan={6}
                                            className="px-6 py-8 text-center text-sm text-muted-foreground italic"
                                        >
                                            No mutations logged yet.
                                        </td>
                                    </tr>
                                )}
                                {mutations.map((mutation) => (
                                    <tr
                                        key={mutation.id}
                                        className="transition-colors hover:bg-neutral-50 dark:hover:bg-neutral-800/50"
                                    >
                                        <td className="px-6 py-4 text-xs whitespace-nowrap text-muted-foreground">
                                            {new Date(
                                                mutation.created_at,
                                            ).toLocaleString()}
                                        </td>
                                        <td className="px-6 py-4 text-sm whitespace-nowrap">
                                            <MutationTypeBadge
                                                type={mutation.type}
                                            />
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="text-sm font-medium text-neutral-900 dark:text-neutral-100">
                                                {mutation.item?.item_name}
                                            </div>
                                            <div className="text-[10px] text-neutral-400">
                                                ID: {mutation.item_id}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 text-sm whitespace-nowrap">
                                            <div className="flex items-center gap-2">
                                                {mutation.from_warehouse && (
                                                    <div className="flex flex-col">
                                                        <span className="text-[10px] font-semibold text-neutral-400 uppercase">
                                                            From
                                                        </span>
                                                        <span className="text-sm text-neutral-700 dark:text-neutral-300">
                                                            {
                                                                mutation
                                                                    .from_warehouse
                                                                    .name
                                                            }
                                                        </span>
                                                    </div>
                                                )}
                                                {mutation.from_warehouse &&
                                                    mutation.to_warehouse && (
                                                        <span className="text-neutral-400">
                                                            →
                                                        </span>
                                                    )}
                                                {mutation.to_warehouse && (
                                                    <div className="flex flex-col">
                                                        <span className="text-[10px] font-semibold text-neutral-400 uppercase">
                                                            To
                                                        </span>
                                                        <span className="text-sm text-neutral-700 dark:text-neutral-300">
                                                            {
                                                                mutation
                                                                    .to_warehouse
                                                                    .name
                                                            }
                                                        </span>
                                                    </div>
                                                )}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <span
                                                className={`text-sm font-bold ${
                                                    mutation.type === 'IN'
                                                        ? 'text-green-600 dark:text-green-400'
                                                        : mutation.type ===
                                                            'OUT'
                                                          ? 'text-red-600 dark:text-red-400'
                                                          : mutation.type ===
                                                              'REQUEST'
                                                            ? mutation.from_warehouse_id
                                                                ? 'text-red-600 dark:text-red-400'
                                                                : 'text-green-600 dark:text-green-400'
                                                            : 'text-blue-600 dark:text-blue-400'
                                                }`}
                                            >
                                                {mutation.type === 'OUT' ||
                                                (mutation.type === 'REQUEST' &&
                                                    mutation.from_warehouse_id)
                                                    ? '-'
                                                    : '+'}
                                                {mutation.quantity}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="flex flex-col">
                                                <span className="text-sm text-neutral-900 dark:text-neutral-100">
                                                    {mutation.user?.name}
                                                </span>
                                                <span className="text-[10px] text-neutral-400 italic">
                                                    {mutation.reference_type ||
                                                        'Manual'}
                                                </span>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </>
    );
}

function MutationTypeBadge({ type }: { type: string }) {
    const colors: Record<string, string> = {
        IN: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400 border-green-200 dark:border-green-800',
        OUT: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400 border-red-200 dark:border-red-800',
        TRANSFER:
            'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400 border-blue-200 dark:border-blue-800',
        REQUEST:
            'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400 border-purple-200 dark:border-purple-800',
    };

    return (
        <Badge
            variant="outline"
            className={`${colors[type] || ''} border px-2 py-0.5 text-[10px] font-bold tracking-wider`}
        >
            {type}
        </Badge>
    );
}
