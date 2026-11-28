<?php

namespace App\\Http\\Controllers;

use App\\Models\\Execution;
use App\\Models\\Workflow;
use App\\Services\\WorkflowRunner;
use Illuminate\\Http\\JsonResponse;
use Illuminate\\Http\\Request;

class ExecutionController extends Controller
{
    public function store(Request $request, Workflow $workflow, WorkflowRunner $runner): JsonResponse
    {
        if ($workflow->status !== 'active') {
            return response()->json(['message' => 'Only active workflows can be executed.'], 422);
        }

        $data = $request->validate(['input' => ['sometimes', 'array']]);
        $execution = $runner->run($workflow, $data['input'] ?? []);

        return response()->json(['data' => $execution], $execution->status === 'failed' ? 422 : 201);
    }

    public function index(Workflow $workflow): JsonResponse
    {
        return response()->json($workflow->executions()->latest()->paginate(20));
    }

    public function show(Execution $execution): JsonResponse
    {
        return response()->json(['data' => $execution->load('workflow:id,name')]);
    }
}
