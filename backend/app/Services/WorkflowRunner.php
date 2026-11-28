<?php

namespace App\\Services;

use App\\Models\\Execution;
use App\\Models\\Workflow;
use Illuminate\\Support\\Carbon;
use Illuminate\\Support\\Str;
use RuntimeException;

class WorkflowRunner
{
    /**
     * Execute the currently supported local step adapters.
     *
     * External integrations and live AI providers are intentionally not invoked
     * until credential storage and provider adapters are configured.
     */
    public function run(Workflow $workflow, array $input = []): Execution
    {
        $execution = $workflow->executions()->create([
            'status' => 'running',
            'input' => $input,
            'logs' => [],
            'started_at' => Carbon::now(),
        ]);

        $logs = [];
        $output = ['steps' => []];

        try {
            $steps = $workflow->definition['steps'] ?? [];
            if ($steps === []) {
                throw new RuntimeException('Workflow has no steps.');
            }

            foreach ($steps as $step) {
                $type = $step['type'] ?? '';
                $stepName = $step['name'] ?? ($step['id'] ?? 'Unnamed step');
                $started = microtime(true);

                if (! in_array($type, ['trigger', 'action', 'ai'], true)) {
                    throw new RuntimeException("Unsupported step type: {$type}");
                }

                // Safe MVP adapters: pass-through trigger, placeholder action and AI result.
                $result = match ($type) {
                    'trigger' => ['received' => $input],
                    'action' => ['status' => 'simulated', 'message' => 'Action adapter is not configured.'],
                    'ai' => ['status' => 'simulated', 'message' => 'AI provider adapter is not configured.'],
                };

                $output['steps'][] = ['id' => $step['id'] ?? Str::uuid()->toString(), 'type' => $type, 'result' => $result];
                $logs[] = [
                    'step' => $stepName,
                    'type' => $type,
                    'status' => 'success',
                    'duration_ms' => (int) round((microtime(true) - $started) * 1000),
                    'message' => $type === 'trigger' ? 'Input accepted.' : 'Step completed in simulation mode.',
                ];
            }

            $execution->update(['status' => 'succeeded', 'output' => $output, 'logs' => $logs, 'finished_at' => Carbon::now()]);
        } catch (\\Throwable $exception) {
            $logs[] = ['status' => 'failed', 'message' => $exception->getMessage()];
            $execution->update(['status' => 'failed', 'output' => $output, 'logs' => $logs, 'finished_at' => Carbon::now()]);
        }

        return $execution->refresh();
    }
}
