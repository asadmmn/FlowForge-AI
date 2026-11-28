<?php

use App\\Http\\Controllers\\ExecutionController;
use App\\Http\\Controllers\\WorkflowController;
use Illuminate\\Support\\Facades\\Route;

Route::apiResource('workflows', WorkflowController::class);
Route::post('workflows/{workflow}/execute', [ExecutionController::class, 'store']);
Route::get('workflows/{workflow}/executions', [ExecutionController::class, 'index']);
Route::get('executions/{execution}', [ExecutionController::class, 'show']);
