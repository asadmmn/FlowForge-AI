<?php

namespace Tests\Feature;

use App\Models\ApiToken;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

class WorkflowApiTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $user = User::create(['name' => 'Test User', 'email' => 'test@example.com', 'password' => Hash::make('long-test-password')]);
        $plainToken = 'test-token-for-workflow-tests';
        $user->apiTokens()->create(['name' => 'Tests', 'token_hash' => hash('sha256', $plainToken), 'expires_at' => now()->addDay()]);
        $this->withHeader('Authorization', 'Bearer '.$plainToken);
    }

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

    public function test_a_user_cannot_view_or_delete_another_users_workflow(): void
    {
        $other = User::create(['name' => 'Other User', 'email' => 'other@example.com', 'password' => Hash::make('long-test-password')]);
        $workflow = $other->workflows()->create([
            'name' => 'Private workflow',
            'status' => 'draft',
            'definition' => ['steps' => [['id' => 's1', 'type' => 'trigger', 'name' => 'Start']]],
        ]);

        $this->getJson("/api/workflows/{$workflow->id}")->assertNotFound();
        $this->deleteJson("/api/workflows/{$workflow->id}")->assertNotFound();
        $this->assertDatabaseHas('workflows', ['id' => $workflow->id]);
    }

    public function test_workflow_endpoints_require_a_valid_bearer_token(): void
    {
        $this->withHeader('Authorization', 'Bearer invalid-token')
            ->getJson('/api/workflows')
            ->assertUnauthorized();
    }
}
