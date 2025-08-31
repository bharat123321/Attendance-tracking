<?php
namespace App\Http\Controllers;

use App\Models\User;
use App\Models\Student;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\DB;

class AuthController extends Controller
{
    public function register(Request $request)
    {
        $request->validate([
            'name'       => 'required|string|max:255',
            'email'      => 'required|string|email|max:255|unique:users',
            'password'   => 'required|string|min:6',
            'schoolCode' => 'required|string',
            'role'       => 'required|in:student,teacher,admin',
            'access_id'  => 'required|string|exists:schools,access_key',
            'user_code'  => 'nullable|required_if:role,student|string|unique:users,user_code',
            'class'      => 'nullable|required_if:role,student|string',
            'section'   => 'nullable|required_if:role,student|string',
        ]);

        // Check if access_id matches school code
        $school = DB::table('schools')
            ->where('access_key', $request->access_id)
            ->where('code', $request->schoolCode)
            ->first();

        if (!$school) {
            return response()->json(['message' => 'Invalid or unauthorized access ID'], 403);
        }

        $user = User::create([
            'name'       => $request->name,
            'email'      => $request->email,
            'password'   => Hash::make($request->password),
            'school_code'  => $request->schoolCode,
            'role'       => $request->role,
            'user_code'  => $request->user_code,
            'class'      => $request->class,
            'section'    =>$request->section,
            'access_id'  => $request->access_id,
        ]);
        $token = $user->createToken('api-token')->plainTextToken;
        return response()->json([
            'user' => $user,
            'token'   => $token
        ], 201);
    }

    public function login(Request $request)
    {
        $request->validate([
            'email'      => 'required|email',
            'password'   => 'required',
            'schoolCode' => 'required'
        ]);

        $user = User::where('email', $request->email)
            ->where('school_code', $request->schoolCode)
            ->first();

        if (!$user || !Hash::check($request->password, $user->password)) {
            return response()->json(['message' => 'Invalid credentials'], 401);
        }

        $token = $user->createToken('api-token')->plainTextToken;

        return response()->json([
            'user'  => $user,
            'token' => $token
        ]);
    }

    public function createStudent(Request $request)
    {
        $request->validate([
            'name'        => 'required|string|max:255',
            'email'       => 'required|string|email|max:255|unique:students,email',
            'password'    => 'required|string|min:6',
            'school_code' => 'required|string|exists:schools,code',
            'class'       => 'required|string',
            'student_id'  => 'required|string|unique:students,student_id',
            'teacher_id'  => 'required|exists:users,id'
        ]);

        

        // Simulate login by creating a token
        $studentUser = new \App\Models\User([
              'name'        => $request->name,
            'email'       => $request->email,
            'password'    => $request->password,
            'school_code' => $request->school_code,
            'class'       => $request->class,
            'student_id'  => $request->student_id,
            'teacher_id'  => $request->teacher_id,
            'role'        => 'student',
            'access_id'   => 'STUDENT456', // Default access key for students
            'user_code'   => $request->student_id // Using student_id as user_code

        ]);

        // Fake model to generate token (you might want a separate auth guard for students)
        $token = $studentUser->createToken('api-token')->plainTextToken;

        return response()->json([
            'student' => $student,
            'token'   => $token
        ], 201);
    }
}
