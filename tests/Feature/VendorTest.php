<?php

use App\Models\User;
use App\Models\Vendor;
use Inertia\Testing\AssertableInertia as Assert;

test('superadmin can list vendors with quoted prices and phone numbers', function () {
    $superadmin = User::factory()->create(['role' => 'super_admin']);
    $vendor = Vendor::factory()->create(['name' => 'Alpha Supplier', 'phone_number' => '081234567890', 'quoted_price' => '125000.50']);

    $this->actingAs($superadmin)->get(route('master.vendors.index'))
        ->assertOk()->assertInertia(fn (Assert $page) => $page
        ->component('master/vendors/index')->has('vendors', 1)
        ->where('vendors.0.id', $vendor->id)
        ->where('vendors.0.phone_number', '081234567890')
        ->where('vendors.0.quoted_price', '125000.50'));
});

test('superadmin can create update and delete a vendor with server owned audit fields', function () {
    $creator = User::factory()->create(['role' => 'super_admin']);
    $editor = User::factory()->create(['role' => 'super_admin']);
    $payload = ['name' => 'New Supplier', 'phone_number' => '081234567890', 'quoted_price' => '150000.25'];

    $this->actingAs($creator)->from(route('master.vendors.index'))
        ->post(route('master.vendors.store'), [...$payload, 'created_by' => $editor->id, 'updated_by' => $editor->id])
        ->assertRedirect(route('master.vendors.index'))->assertSessionHasNoErrors();

    $vendor = Vendor::sole();
    expect($vendor->name)->toBe($payload['name'])
        ->and($vendor->phone_number)->toBe($payload['phone_number'])
        ->and($vendor->quoted_price)->toBe('150000.25')
        ->and($vendor->creator->is($creator))->toBeTrue()
        ->and($vendor->updater->is($creator))->toBeTrue();

    $this->actingAs($editor)->from(route('master.vendors.index'))
        ->put(route('master.vendors.update', $vendor), [
            'name' => 'Updated Supplier', 'phone_number' => '+62 (812) 345-6789', 'quoted_price' => '0', 'created_by' => $editor->id,
        ])->assertRedirect(route('master.vendors.index'))->assertSessionHasNoErrors();

    $vendor->refresh();
    expect($vendor->name)->toBe('Updated Supplier')
        ->and($vendor->phone_number)->toBe('+62 (812) 345-6789')
        ->and($vendor->quoted_price)->toBe('0.00')
        ->and($vendor->creator->is($creator))->toBeTrue()
        ->and($vendor->updater->is($editor))->toBeTrue();

    $this->get(route('master.vendors.index'))->assertInertia(fn (Assert $page) => $page
        ->where('vendors.0.name', 'Updated Supplier')->where('vendors.0.quoted_price', '0.00'));

    $this->delete(route('master.vendors.destroy', $vendor))->assertRedirect();
    $this->assertModelMissing($vendor);
});

test('vendor actions require superadmin access', function (string $role) {
    $user = User::factory()->create(['role' => $role]);
    $vendor = Vendor::factory()->create();
    $original = $vendor->only(['name', 'phone_number', 'quoted_price']);
    $payload = ['name' => 'Forbidden Supplier', 'phone_number' => '081234567890', 'quoted_price' => '50'];

    $this->actingAs($user)->get(route('master.vendors.index'))->assertForbidden();
    $this->post(route('master.vendors.store'), $payload)->assertForbidden();
    $this->put(route('master.vendors.update', $vendor), $payload)->assertForbidden();
    $this->delete(route('master.vendors.destroy', $vendor))->assertForbidden();

    expect(Vendor::count())->toBe(1)->and($vendor->fresh()->only(array_keys($original)))->toBe($original);
})->with(['admin', 'warehouse_manager', 'user']);

test('guests cannot access vendor actions', function () {
    $vendor = Vendor::factory()->create();

    $this->get(route('master.vendors.index'))->assertRedirect(route('login'));
    $this->post(route('master.vendors.store'))->assertRedirect(route('login'));
    $this->put(route('master.vendors.update', $vendor))->assertRedirect(route('login'));
    $this->delete(route('master.vendors.destroy', $vendor))->assertRedirect(route('login'));

    $this->assertModelExists($vendor);
});

test('vendor fields are required', function () {
    $this->actingAs(User::factory()->create(['role' => 'super_admin']))
        ->post(route('master.vendors.store'), [])
        ->assertSessionHasErrors(['name', 'phone_number', 'quoted_price']);

    $this->assertDatabaseCount('vendors', 0);
});

test('invalid vendor data is rejected without creating or updating records', function (string $field, mixed $value) {
    $superadmin = User::factory()->create(['role' => 'super_admin']);
    $vendor = Vendor::factory()->create();
    $original = $vendor->only(['name', 'phone_number', 'quoted_price']);
    $payload = [...$original, $field => $value];

    $this->actingAs($superadmin)->post(route('master.vendors.store'), $payload)->assertSessionHasErrors($field);
    $this->put(route('master.vendors.update', $vendor), $payload)->assertSessionHasErrors($field);

    expect(Vendor::count())->toBe(1)->and($vendor->fresh()->only(array_keys($original)))->toBe($original);
})->with([
    'long name' => ['name', str_repeat('a', 256)],
    'invalid phone' => ['phone_number', 'not a phone'],
    'long phone' => ['phone_number', str_repeat('1', 51)],
    'negative price' => ['quoted_price', '-1'],
    'non-numeric price' => ['quoted_price', 'invalid'],
    'excess precision' => ['quoted_price', '1.234'],
    'oversized price' => ['quoted_price', '10000000000000'],
]);

test('vendor updates and deletes require an existing vendor', function () {
    $this->actingAs(User::factory()->create(['role' => 'super_admin']))
        ->put(route('master.vendors.update', 999))->assertNotFound();
    $this->delete(route('master.vendors.destroy', 999))->assertNotFound();
});
