<?php

use Illuminate\\Support\\Facades\\Artisan;

Artisan::command('flowforge:about', function (): void {
    $this->comment('FlowForge AI API is ready.');
})->purpose('Display FlowForge API status');
