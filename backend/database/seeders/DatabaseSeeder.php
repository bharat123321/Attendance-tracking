<?php

namespace Database\Seeders;

use App\Models\User;
use App\Models\School;
// use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        // Create a school first
        $school = School::create([
            'name' => 'Test School',
            'code' => '04401',
            'access_key' => 'ADMIN001'
        ]);

        // Create admin user
        User::create([
            'name' => 'Admin',
            'email' => 'admin@gmail.com',
            'password' => Hash::make('admin'),
            'role' => 'admin',
            'school_id' => $school->code,
            'access_id' => $school->access_key,
            'user_code' => 'ADMIN001'
        ]);
    }
}
