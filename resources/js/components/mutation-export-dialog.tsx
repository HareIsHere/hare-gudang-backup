import { Form } from '@inertiajs/react';
import { Printer } from 'lucide-react';
import InputError from '@/components/input-error';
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
import { report } from '@/routes/admin/mutations';
import type { Warehouse } from '@/types/inventory';

export default function MutationExportDialog({
    warehouses,
    timezone,
}: {
    warehouses: Warehouse[];
    timezone: string;
}) {
    return (
        <Dialog>
            <DialogTrigger asChild>
                <Button>
                    <Printer />
                    Export PDF
                </Button>
            </DialogTrigger>
            <DialogContent className="max-h-[calc(100dvh-2rem)] min-w-0 overflow-y-auto">
                <DialogHeader>
                    <DialogTitle>Export Inventory Mutation Log</DialogTitle>
                    <DialogDescription>
                        Choose a warehouse and date range ({timezone}). Select
                        Save as PDF in your browser’s print dialog.
                    </DialogDescription>
                </DialogHeader>
                <Form
                    className="grid min-w-0 gap-4"
                    action={report()}
                    options={{ preserveState: 'errors' }}
                >
                    {({ errors, processing }) => (
                        <>
                            <div className="grid min-w-0 gap-2">
                                <Label htmlFor="export-warehouse">
                                    Warehouse
                                </Label>
                                <select
                                    id="export-warehouse"
                                    name="warehouse_id"
                                    className="h-9 w-full min-w-0 rounded-md border border-input bg-background px-3 text-sm focus-visible:ring-2 focus-visible:ring-ring"
                                    required
                                    defaultValue=""
                                    aria-invalid={!!errors.warehouse_id}
                                >
                                    <option value="">Select a warehouse</option>
                                    {warehouses.map((warehouse) => (
                                        <option
                                            key={warehouse.id}
                                            value={warehouse.id}
                                        >
                                            {warehouse.name}
                                        </option>
                                    ))}
                                </select>
                                <InputError message={errors.warehouse_id} />
                            </div>
                            <div className="grid min-w-0 gap-2">
                                <Label htmlFor="export-start-date">
                                    Start date
                                </Label>
                                <Input
                                    id="export-start-date"
                                    name="start_date"
                                    type="date"
                                    required
                                    aria-invalid={!!errors.start_date}
                                />
                                <InputError message={errors.start_date} />
                            </div>
                            <div className="grid min-w-0 gap-2">
                                <Label htmlFor="export-end-date">
                                    End date
                                </Label>
                                <Input
                                    id="export-end-date"
                                    name="end_date"
                                    type="date"
                                    required
                                    aria-invalid={!!errors.end_date}
                                />
                                <InputError message={errors.end_date} />
                            </div>
                            <DialogFooter>
                                <Button type="submit" disabled={processing}>
                                    {processing
                                        ? 'Opening report…'
                                        : 'Open print report'}
                                </Button>
                            </DialogFooter>
                        </>
                    )}
                </Form>
            </DialogContent>
        </Dialog>
    );
}
