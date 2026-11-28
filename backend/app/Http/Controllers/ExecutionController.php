<?php

namespace App\Http\Controllers;

use App\Models\Execution;
use App\Models\Workflow;
use App\Services\WorkflowRunner;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ExecutionController extends Controller
{
    public function store(Request $request, Workflow $workflow, WorkflowRunner $runner): JsonResponse
    {
        $workflow = $this->ownedWorkflow($request, $workflow);
        if ($workflow->status !== 'active') {
            return response()->json(['message' => 'Only active workflows can be executed.'], 422);
        }

        $data = $request->validate(['input' => ['sometimes', 'array']]);
        $execution = $runner->run($workflow, $data['input'] ?? []);

        return response()->json(['data' => $execution], $execution->status === 'failed' ? 422 : 201);
    }

    public function index(Request $request, Workflow $workflow): JsonResponse
    {
        $workflow = $this->ownedWorkflow($request, $workflow);
        return response()->json($workflow->executions()->latest()->paginate(20));
    }

    public function show(Request $request, Execution $execution): JsonResponse
    {
        $execution = Execution::query()
            ->whereKey($execution->getKey())
            ->whereHas('workflow', fn ($query) => $query->where('user_id', $request->user()->id))
            ->firstOrFail();

        return response()->json(['data' => $execution->load('workflow:id,name')]);
    }

    private function ownedWorkflow(Request $request, Workflow $workflow): Workflow
    {
        return $request->user()->workflows()->whereKey($workflow->getKey())->firstOrFail();
    }
}
