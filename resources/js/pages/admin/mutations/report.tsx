import { Head, Link } from '@inertiajs/react';
import { useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { index } from '@/routes/admin/mutations';
import type { InventoryMutation, Warehouse } from '@/types/inventory';

const columns = [
    { label: 'Timestamp', printWidth: 'print:w-[16%]' },
    { label: 'Type', printWidth: 'print:w-[10%]' },
    { label: 'Product', printWidth: 'print:w-[25%]' },
    { label: 'Movement', printWidth: 'print:w-[20%]' },
    { label: 'Qty', printWidth: 'print:w-[10%]' },
    { label: 'User', printWidth: 'print:w-[19%]' },
];

export default function MutationReport({
    warehouse,
    startDate,
    endDate,
    timezone,
    mutations,
}: {
    warehouse: Pick<Warehouse, 'name'>;
    startDate: string;
    endDate: string;
    timezone: string;
    mutations: InventoryMutation[];
}) {
    const hasMutations = mutations.length > 0;
    const timestamp = new Intl.DateTimeFormat('en-GB', {
        dateStyle: 'medium',
        timeStyle: 'medium',
        timeZone: timezone,
    });

    useEffect(() => {
        if (hasMutations) {
            let printFrame: number;
            const renderFrame = window.requestAnimationFrame(() => {
                printFrame = window.requestAnimationFrame(() => window.print());
            });

            return () => {
                window.cancelAnimationFrame(renderFrame);
                window.cancelAnimationFrame(printFrame);
            };
        }
    }, [hasMutations, warehouse.name, startDate, endDate]);

    return (
        <main className="mx-auto max-w-6xl p-4 sm:p-8 print:max-w-none print:bg-white print:p-0 print:text-black">
            <Head
                title={`Inventory Mutation Log - ${warehouse.name} - ${startDate} to ${endDate}`}
            />
            <style>
                {
                    '@page inventory-mutation-report { size: A4 landscape; margin: 0 12mm; }'
                }
            </style>
            <div className="mb-6 flex flex-wrap gap-2 print:hidden">
                <Button variant="outline" asChild>
                    <Link href={index().url}>Back to Mutation Log</Link>
                </Button>
                {hasMutations && (
                    <Button onClick={() => window.print()}>
                        Print / Save as PDF
                    </Button>
                )}
            </div>
            <section className="print:box-decoration-clone print:py-[12mm] print:[page:inventory-mutation-report]">
                <header className="mb-5 wrap-anywhere">
                    <h1 className="text-2xl font-bold">
                        Inventory Mutation Log
                    </h1>
                    <p>Warehouse: {warehouse.name}</p>
                    <p>
                        Date range: {startDate} to {endDate} ({timezone})
                    </p>
                </header>
                <div className="overflow-x-auto print:overflow-visible">
                    <table className="w-full min-w-[40rem] border-collapse text-sm print:min-w-0 print:table-fixed print:text-[10pt]">
                        <thead className="bg-muted text-left print:table-header-group print:bg-white">
                            <tr>
                                {columns.map((column) => (
                                    <th
                                        key={column.label}
                                        scope="col"
                                        className={`border border-neutral-400 p-2 ${column.printWidth}`}
                                    >
                                        {column.label}
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody className="wrap-anywhere">
                            {!hasMutations && (
                                <tr>
                                    <td
                                        colSpan={6}
                                        className="border border-neutral-400 p-4"
                                    >
                                        No mutations found for this warehouse
                                        and date range.
                                    </td>
                                </tr>
                            )}
                            {mutations.map((mutation) => {
                                const isOutgoing =
                                    mutation.type === 'OUT' ||
                                    (mutation.type === 'REQUEST' &&
                                        mutation.from_warehouse_id);

                                return (
                                    <tr
                                        key={mutation.id}
                                        className="align-top print:break-inside-avoid [&>td]:border [&>td]:border-neutral-400 [&>td]:p-2"
                                    >
                                        <td>
                                            {timestamp.format(
                                                new Date(mutation.created_at),
                                            )}
                                        </td>
                                        <td>{mutation.type}</td>
                                        <td>
                                            <div>
                                                {mutation.item?.item_name}
                                            </div>
                                            <div>ID: {mutation.item_id}</div>
                                        </td>
                                        <td>
                                            {mutation.from_warehouse && (
                                                <div>
                                                    From{' '}
                                                    {
                                                        mutation.from_warehouse
                                                            .name
                                                    }
                                                </div>
                                            )}
                                            {mutation.to_warehouse && (
                                                <div>
                                                    To{' '}
                                                    {mutation.to_warehouse.name}
                                                </div>
                                            )}
                                        </td>
                                        <td className="whitespace-nowrap tabular-nums">
                                            {isOutgoing ? '-' : '+'}
                                            {mutation.quantity}
                                        </td>
                                        <td>
                                            <div>{mutation.user?.name}</div>
                                            <div>
                                                {mutation.reference_type ||
                                                    'Manual'}
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            </section>
        </main>
    );
}
