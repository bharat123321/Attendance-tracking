<?php
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void {
        Schema::create('schools', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('code')->unique(); // unique school code
            $table->string('access_key')->unique(); // unique access key for the school
            $table->timestamps();
        });
    }

    public function down(): void {
        Schema::dropIfExists('schools');
    }
};


// \App\Models\School::create([
//     'name' => 'Shree pashupati secondary school',
//     'code' => '04401',
//     'access_key' => 'ADMIN001',
// ]);