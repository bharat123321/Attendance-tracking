<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use App\Models\User;
use Illuminate\Support\Facades\Hash;
use App\Models\access_key;
class AdminUserSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run()
    {
        User::create([
            'name' => 'Admin',
            'email' => 'admin@gmail.com',
            'password' => Hash::make('admin'),
            'role' => 'admin',
            'school_id' => '04401',
            'access_id' => 'ADMIN001',
            'user_code' => 'ADMIN001'
        ]);

        access_key::create(['code' => 'TEACHER123','schoolCode'=>'04401', 'role' => 'teacher']);
access_key::create(['code' => 'STUDENT456','schoolCode'=>'044001', 'role' => 'student']);
access_key::all();
    }



}
 
