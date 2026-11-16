<?php

namespace App\Http\Controllers\Master;

use App\Http\Controllers\Controller;
use App\Http\Requests\SaveVendorRequest;
use App\Models\Vendor;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class VendorController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('master/vendors/index', [
            'vendors' => Vendor::orderBy('name')->get(),
        ]);
    }

    public function store(SaveVendorRequest $request): RedirectResponse
    {
        Vendor::create($request->validated());

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Vendor added successfully.']);

        return back();
    }

    public function update(SaveVendorRequest $request, Vendor $vendor): RedirectResponse
    {
        $vendor->update($request->validated());

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Vendor updated successfully.']);

        return back();
    }

    public function destroy(Vendor $vendor): RedirectResponse
    {
        $vendor->delete();

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Vendor deleted successfully.']);

        return back();
    }
}
