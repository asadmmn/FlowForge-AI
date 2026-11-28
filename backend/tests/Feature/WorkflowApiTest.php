<?php

namespace Tests\\Feature;

use Illuminate\\Foundation\\Testing\\RefreshDatabase;
use Tests\\TestCase;

class WorkflowApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_it_creates_and_lists_workflows(): void
    {
        $payload = [
            'name' => 'Lead enrichment',
            'status' => 'active',
            'definition' => [
                'steps' => [
                    ['id' => 'trigger-1', 'type' => 'trigger', 'name' => 'Form submitted'],
                    ['id' => 'ai-1', 'type' => 'ai', 'name' => 'Enrich lead'],
                    ['id' => 'action-1', 'type' => 'action', 'name' => 'Create contact'],
                ],
                'edges' => [['from' => 'trigger-1', 'to' => 'ai-1'], ['from' => 'ai-1', 'to' => 'action-1']],
            ],
        ];

        $this->postJson('/api/workflows', $payload)->assertCreated()->assertJsonPath('data.name', 'Lead enrichment');
        $this->getJson('/api/workflows')->assertOk()->assertJsonPath('data.0.name', 'Lead enrichment');
    }

    public function test_it_executes_active_workflows_and_records_step_logs(): void
    {
        $workflow = $this->postJson('/api/workflows', [
            'name' => 'Test flow',
            'status' => 'active',
            'definition' => ['steps' => [
                ['id' => 'start', 'type' => 'trigger', 'name' => 'Incoming event'],
                ['id' => 'send', 'type' => 'action', 'name' => 'Send notification'],
            ]],
        ])->assertCreated()->json('data.id');

        $this->postJson("/api/workflows/{$workflow}/execute", ['input' => ['email' => 'demo@example.com']])
            ->assertCreated()
            ->assertJsonPath('data.status', 'succeeded')
            ->assertJsonPath('data.logs.1.status', 'success')
            ->assertJsonPath('data.logs.1.message', 'Step completed in simulation mode.');

        $this->getJson("/api/workflows/{$workflow}/executions")
            ->assertOk()
            ->assertJsonPath('data.0.status', 'succeeded');
    }

    public function test_it_rejects_execution_of_draft_workflows(): void
    {
        $workflow = $this->postJson('/api/workflows', [
            'name' => 'Draft flow',
            'definition' => ['steps' => [['id' => 'start', 'type' => 'trigger', 'name' => 'Start']]],
        ])->assertCreated()->json('data.id');

        $this->postJson("/api/workflows/{$workflow}/execute")
            ->assertUnprocessable()
            ->assertJsonPath('message', 'Only active workflows can be executed.');
    }
}
