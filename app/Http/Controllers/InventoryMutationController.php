<?php

namespace App\Http\Controllers;

use App\Http\Requests\FilterWarehouseRequest;
use App\Models\InventoryMutation;
use App\Models\Warehouse;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class InventoryMutationController extends Controller
{
    /**
     * Display a listing of inventory mutations (Admin only).
     */
    public function index(FilterWarehouseRequest $request): Response
    {
        return Inertia::render('admin/mutations/index', [
            'mutations' => $this->mutationQuery($request->warehouseId())
                ->when(! auth()->user()->isSuperAdmin(), fn ($query) => $query
                    ->where(fn ($warehouses) => $warehouses->whereNull('from_warehouse_id')->orWhereIn('from_warehouse_id', auth()->user()->warehouses()->select('warehouses.id')))
                    ->where(fn ($warehouses) => $warehouses->whereNull('to_warehouse_id')->orWhereIn('to_warehouse_id', auth()->user()->warehouses()->select('warehouses.id')))
                    ->where(fn ($warehouses) => $warehouses->whereNotNull('from_warehouse_id')->orWhereNotNull('to_warehouse_id')))
                ->latest()
                ->get(),
            'warehouses' => Warehouse::orderBy('name')->get(),
            'filters' => ['warehouse_id' => $request->warehouseId()],
            'timezone' => config('app.timezone'),
        ]);
    }

    public function report(Request $request): Response
    {
        $validated = $request->validate([
            'warehouse_id' => ['required', 'integer', 'exists:warehouses,id'],
            'start_date' => ['required', 'date_format:Y-m-d'],
            'end_date' => ['required', 'date_format:Y-m-d', 'after_or_equal:start_date'],
        ]);

        $timezone = config('app.timezone');
        $start = $request->date('start_date', '!Y-m-d', $timezone);
        $end = $request->date('end_date', '!Y-m-d', $timezone)->addDay();

        return Inertia::render('admin/mutations/report', [
            'warehouse' => Warehouse::query()->findOrFail($validated['warehouse_id'], ['id', 'name']),
            'startDate' => $validated['start_date'],
            'endDate' => $validated['end_date'],
            'timezone' => $timezone,
            'mutations' => $this->mutationQuery((int) $validated['warehouse_id'])
                ->where('created_at', '>=', $start)
                ->where('created_at', '<', $end)
                ->latest()
                ->orderByDesc('id')
                ->get(),
        ]);
    }

    /** @return Builder<InventoryMutation> */
    private function mutationQuery(?int $warehouseId): Builder
    {
        return InventoryMutation::with(['item', 'fromWarehouse', 'toWarehouse', 'user'])
            ->when($warehouseId !== null, fn ($query) => $query->where(fn ($query) => $query
                ->where('from_warehouse_id', $warehouseId)
                ->orWhere('to_warehouse_id', $warehouseId)));
    }
}
