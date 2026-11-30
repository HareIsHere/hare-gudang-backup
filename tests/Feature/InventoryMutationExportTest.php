<?php

use App\Models\InventoryMutation;
use App\Models\Item;
use App\Models\User;
use App\Models\Warehouse;
use Inertia\Testing\AssertableInertia as Assert;

test('mutation report includes both movement directions and inclusive dates in newest first order', function () {
    $superadmin = User::factory()->create(['role' => 'super_admin']);
    $selectedWarehouse = Warehouse::factory()->create();
    $otherWarehouse = Warehouse::factory()->create();
    $thirdWarehouse = Warehouse::factory()->create();
    $factory = InventoryMutation::factory()->state([
        'item_id' => Item::factory()->create()->item_id,
        'user_id' => $superadmin->id,
        'quantity' => 2,
        'type' => 'TRANSFER',
        'from_warehouse_id' => $selectedWarehouse->id,
        'to_warehouse_id' => $otherWarehouse->id,
    ]);

    $outgoing = $factory->create(['created_at' => '2026-11-01 00:00:00']);
    $incoming = $factory->create([
        'from_warehouse_id' => $otherWarehouse->id,
        'to_warehouse_id' => $selectedWarehouse->id,
        'created_at' => '2026-11-30 23:59:59',
    ]);
    $factory->create(['created_at' => '2026-10-31 23:59:59']);
    $factory->create(['created_at' => '2026-12-01 00:00:00']);
    $factory->create(['from_warehouse_id' => $thirdWarehouse->id, 'created_at' => '2026-11-15 12:00:00']);

    $this->actingAs($superadmin)
        ->from(route('admin.mutations.index', ['warehouse_id' => $thirdWarehouse->id]))
        ->get(route('admin.mutations.report', [
            'warehouse_id' => $selectedWarehouse->id,
            'start_date' => '2026-11-01',
            'end_date' => '2026-11-30',
        ]))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('admin/mutations/report')
            ->where('warehouse.name', $selectedWarehouse->name)
            ->where('startDate', '2026-11-01')
            ->where('endDate', '2026-11-30')
            ->where('timezone', config('app.timezone'))
            ->has('mutations', 2)
            ->where('mutations.0.id', $incoming->id)
            ->where('mutations.1.id', $outgoing->id));
});

test('mutation report supports a single day with no matching movements', function () {
    $warehouse = Warehouse::factory()->create();

    $this->actingAs(User::factory()->create(['role' => 'super_admin']))
        ->get(route('admin.mutations.report', [
            'warehouse_id' => $warehouse->id,
            'start_date' => '2026-11-01',
            'end_date' => '2026-11-01',
        ]))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->has('mutations', 0));
});

test('mutation report validates the warehouse and reporting dates', function (array $overrides, array $fields) {
    $warehouse = Warehouse::factory()->create();

    $this->actingAs(User::factory()->create(['role' => 'super_admin']))
        ->getJson(route('admin.mutations.report', array_merge([
            'warehouse_id' => $warehouse->id,
            'start_date' => '2026-11-01',
            'end_date' => '2026-11-30',
        ], $overrides)))
        ->assertUnprocessable()
        ->assertJsonValidationErrors($fields);
})->with([
    'missing fields' => [['warehouse_id' => null, 'start_date' => null, 'end_date' => null], ['warehouse_id', 'start_date', 'end_date']],
    'unknown warehouse' => [['warehouse_id' => 0], ['warehouse_id']],
    'malformed dates' => [['start_date' => 'November 1', 'end_date' => '2026-11-31'], ['start_date', 'end_date']],
    'reversed dates' => [['end_date' => '2026-10-31'], ['end_date']],
]);

test('mutation report denies non-superadmins even when assigned to the warehouse', function (string $role) {
    $warehouse = Warehouse::factory()->create();
    $user = User::factory()->create(['role' => $role]);
    $user->warehouses()->attach($warehouse);

    $this->actingAs($user)->get(route('admin.mutations.report', [
        'warehouse_id' => $warehouse->id,
        'start_date' => '2026-11-01',
        'end_date' => '2026-11-30',
    ]))->assertForbidden();
})->with(['admin', 'warehouse_manager', 'user']);

test('mutation report redirects guests to login', function () {
    $this->get(route('admin.mutations.report'))->assertRedirect(route('login'));
});
