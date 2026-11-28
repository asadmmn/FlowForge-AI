<?php

use App\Http\Controllers\AuthController;
use App\Http\Controllers\ExecutionController;
use App\Http\Controllers\WorkflowController;
use App\Http\Middleware\AuthenticateApiToken;
use Illuminate\Support\Facades\Route;

Route::middleware('throttle:10,1')->group(function (): void {
    Route::post('auth/register', [AuthController::class, 'register']);
    Route::post('auth/login', [AuthController::class, 'login']);
});

Route::middleware(AuthenticateApiToken::class)->group(function (): void {
    Route::get('auth/me', [AuthController::class, 'me']);
    Route::post('auth/logout', [AuthController::class, 'logout']);
    Route::apiResource('workflows', WorkflowController::class);
    Route::post('workflows/{workflow}/execute', [ExecutionController::class, 'store']);
    Route::get('workflows/{workflow}/executions', [ExecutionController::class, 'index']);
    Route::get('executions/{execution}', [ExecutionController::class, 'show']);
});
