<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('users', function (Blueprint $table) {
            $table->id();
            
            $table->string('name');
            $table->string('email')->unique();
            $table->timestamp('email_verified_at')->nullable();
            $table->string('password');

            $table->string('role'); // student, teacher, admin
            $table->string('user_code'); // Student ID or Teacher ID
            $table->string('access_id'); // Access code used during registration
            $table->string('class')->nullable(); // Only for students
            $table->string('section')->nullable();
            $table->string('school_code'); // school code (foreign key string)
            $table->unsignedBigInteger('teacher_id')->nullable(); // creator for students
            $table->unsignedBigInteger('student_id')->nullable(); // reserved if needed (e.g., for attendance mapping)

            $table->rememberToken();
            $table->timestamps();

            // Unique constraint: user_code must be unique per school
            $table->unique(['user_code', 'school_code']);

            // Optional: You can later define actual foreign keys if needed
            // $table->foreign('school_id')->references('code')->on('schools')->onDelete('cascade');
            // $table->foreign('teacher_id')->references('id')->on('users')->onDelete('set null');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('users');
    }
};






// User::create([
//     'name' => 'Admin User',
//     'email' => 'admin@example.com',
//     'password' => Hash::make('password123'),
//     'role' => 'admin',
//     'user_code' => 'ADMIN001',
//     'access_id' => 'ADMIN001', // this must match an existing school access_key
//     'school_code' => 'd04401',    // <--- Add this
//     'class' => null,
//     'teacher_id' => null,
//     'student_id' => null,
// ]);
 