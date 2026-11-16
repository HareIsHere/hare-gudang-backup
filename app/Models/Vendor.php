<?php

namespace App\Models;

use App\Concerns\HasAuditFields;
use Database\Factories\VendorFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

#[Fillable(['name', 'phone_number', 'quoted_price'])]
class Vendor extends Model
{
    /** @use HasFactory<VendorFactory> */
    use HasAuditFields, HasFactory;

    protected function casts(): array
    {
        return ['quoted_price' => 'decimal:2'];
    }
}
