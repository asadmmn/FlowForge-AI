<?php

namespace App\Http\Controllers;

use App\Models\Workflow;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class WorkflowController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        return response()->json($request->user()->workflows()->latest()->paginate(20));
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:160'],
            'description' => ['nullable', 'string', 'max:2000'],
            'status' => ['sometimes', Rule::in(['draft', 'active', 'paused'])],
            'definition' => ['required', 'array'],
            'definition.steps' => ['required', 'array', 'min:1'],
            'definition.steps.*.id' => ['required', 'string', 'max:80'],
            'definition.steps.*.type' => ['required', Rule::in(['trigger', 'action', 'ai'])],
            'definition.steps.*.name' => ['required', 'string', 'max:160'],
            'definition.steps.*.config' => ['sometimes', 'array'],
            'definition.edges' => ['sometimes', 'array'],
        ]);

        $workflow = $request->user()->workflows()->create($data);

        return response()->json(['data' => $workflow], 201);
    }

    public function show(Request $request, Workflow $workflow): JsonResponse
    {
        return response()->json(['data' => $this->ownedWorkflow($request, $workflow)]);
    }

    public function update(Request $request, Workflow $workflow): JsonResponse
    {
        $workflow = $this->ownedWorkflow($request, $workflow);
        $data = $request->validate([
            'name' => ['sometimes', 'required', 'string', 'max:160'],
            'description' => ['nullable', 'string', 'max:2000'],
            'status' => ['sometimes', Rule::in(['draft', 'active', 'paused'])],
            'definition' => ['sometimes', 'array'],
            'definition.steps' => ['required_with:definition', 'array', 'min:1'],
            'definition.steps.*.id' => ['required_with:definition', 'string', 'max:80'],
            'definition.steps.*.type' => ['required_with:definition', Rule::in(['trigger', 'action', 'ai'])],
            'definition.steps.*.name' => ['required_with:definition', 'string', 'max:160'],
            'definition.steps.*.config' => ['sometimes', 'array'],
            'definition.edges' => ['sometimes', 'array'],
        ]);

        $workflow->update($data);

        return response()->json(['data' => $workflow->refresh()]);
    }

    public function destroy(Request $request, Workflow $workflow): JsonResponse
    {
        $this->ownedWorkflow($request, $workflow)->delete();

        return response()->json([], 204);
    }

    private function ownedWorkflow(Request $request, Workflow $workflow): Workflow
    {
        return $request->user()->workflows()->whereKey($workflow->getKey())->firstOrFail();
    }
}
