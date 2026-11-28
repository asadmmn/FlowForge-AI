<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AuthApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_a_user_can_register_login_and_revoke_a_token(): void
    {
        $this->postJson('/api/auth/register', [
            'name' => 'Qavi Demo',
            'email' => 'qavi@example.com',
            'password' => 'secure-password-123',
        ])->assertCreated()->assertJsonPath('data.user.email', 'qavi@example.com');

        $login = $this->postJson('/api/auth/login', [
            'email' => 'qavi@example.com',
            'password' => 'secure-password-123',
        ])->assertOk()->assertJsonPath('data.user.name', 'Qavi Demo');

        $token = $login->json('data.token');
        $this->withToken($token)->getJson('/api/auth/me')->assertOk()->assertJsonPath('data.email', 'qavi@example.com');
        $this->withToken($token)->postJson('/api/auth/logout')->assertOk();
        $this->withToken($token)->getJson('/api/auth/me')->assertUnauthorized();
    }

    public function test_invalid_credentials_are_rejected(): void
    {
        User::create(['name' => 'Member', 'email' => 'member@example.com', 'password' => 'secure-password-123']);

        $this->postJson('/api/auth/login', [
            'email' => 'member@example.com',
            'password' => 'wrong-password',
        ])->assertUnprocessable();
    }
}
