<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\AdminController;
use App\Http\Controllers\TeacherController;
use App\Http\Controllers\StudentController;
/*
|--------------------------------------------------------------------------
| API Routes
|--------------------------------------------------------------------------
*/

// Public routes
Route::post('/login', [AuthController::class, 'login']);
Route::post('/register', [AuthController::class, 'register']);
Route::get('/ping', fn() => response()->json(['pong' => true]));
Route::post('/test', fn() => response()->json(['ok' => true]));

// Catch-all for OPTIONS preflight requests
Route::options('{any}', fn() => response()->json(null, 204))->where('any', '.*');

// Protected routes (requires Sanctum)
Route::middleware('auth:sanctum')->group(function () {

    // Student routes
    Route::middleware('role:student')->group(function () {
        Route::get('/attendance/my', fn(Request $request) => response()->json(['attendance' => []]));
    
    Route::get('/student/attendance', [StudentController::class, 'getAttendance'])->name('student.attendance');
    Route::post('/student/password', [StudentController::class, 'updatePassword'])->name('student.password.update');
 
    });

    // Teacher routes
    Route::middleware('role:teacher')->group(function () {
        Route::get('/teacher/students', [TeacherController::class, 'index']);
        Route::post('/teacher/students', [TeacherController::class, 'store']);
        Route::put('/teacher/students/{id}', [TeacherController::class, 'update']);
        Route::delete('/teacher/students/{id}', [TeacherController::class, 'destroy']);
        Route::post('/attendance', fn(Request $request) => response()->json(['created' => true], 201));
        Route::post('/teacher/attendance', [TeacherController::class, 'markAttendance']);
        Route::get('/teacher/attendance', [TeacherController::class, 'getAttendance']);
    });
 
    // Admin routes
    Route::middleware('role:admin')->group(function () {
        // Route::get('/teachers', fn() => response()->json(['teachers' => []]));
        // Route::post('/admin/teachers', [AdminController::class, 'store']);
        // Route::put('/admin/teachers/{id}', [AdminController::class, 'update']);
        // Route::delete('/admin/teachers/{id}', [AdminController::class, 'destroy']);

            Route::post('/admin/teachers', [AdminController::class, 'storeTeacher']);
    Route::put('/admin/teachers/{id}', [AdminController::class, 'updateTeacher']);
    Route::delete('/admin/teachers/{id}', [AdminController::class, 'deleteTeacher']);
    Route::get('/admin/teachers', [AdminController::class, 'getTeachers']);
    Route::get('/admin/attendance', [AdminController::class, 'getAttendance']);
    Route::get('/admin/students', [AdminController::class, 'getStudents']);
    });

});

// Development-only fallback routes (APP_DEBUG=true)
if (env('APP_DEBUG')) {
    Route::post('/dev/admin/teachers', [AdminController::class, 'store']);
    Route::post('/dev/teacher/students', [TeacherController::class, 'store']);
    Route::post('/dev/teacher/attendance', [TeacherController::class, 'mark']);
    Route::get('/dev/teacher/attendance', [TeacherController::class, 'index']);
}
