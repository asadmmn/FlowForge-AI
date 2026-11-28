<?php

namespace App\\Models;

use Illuminate\\Database\\Eloquent\\Model;
use Illuminate\\Database\\Eloquent\\Relations\\BelongsTo;

class Execution extends Model
{
    protected $fillable = ['workflow_id', 'status', 'input', 'output', 'logs', 'started_at', 'finished_at'];

    protected function casts(): array
    {
        return [
            'input' => 'array',
            'output' => 'array',
            'logs' => 'array',
            'started_at' => 'datetime',
            'finished_at' => 'datetime',
        ];
    }

    public function workflow(): BelongsTo
    {
        return $this->belongsTo(Workflow::class);
    }
}
