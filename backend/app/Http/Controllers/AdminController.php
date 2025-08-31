<?php

namespace App\Http\Controllers;

use App\Models\User;
use App\Models\Attendance;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Log;
use Illuminate\Validation\Rule;

class AdminController extends Controller
{
    public function getTeachers(Request $request)
    {
        try {
            $teachers = User::where('school_code', Auth::user()->school_code)
                ->where('role', 'teacher')
                ->select('id', 'name', 'email', 'school_code', 'user_code as teacherId')
                ->get();
            Log::info('Fetched teachers for admin', [
                'admin_id' => Auth::id(),
                'school_code' => Auth::user()->school_code,
                'teacher_count' => $teachers->count(),
            ]);
            return response()->json(['teachers' => $teachers], 200);
        } catch (\Exception $e) {
            Log::error('Failed to fetch teachers', [
                'error' => $e->getMessage(),
                'admin_id' => Auth::id(),
            ]);
            return response()->json(['error' => 'Failed to fetch teachers'], 500);
        }
    }

    public function storeTeacher(Request $request)
    {
        $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|email|unique:users,email',
            'password' => 'required|string|min:6',
            'teacherId' => 'required|string|max:50|unique:users,user_code',
        ]);

        try {
            $teacher = User::create([
                'name' => $request->name,
                'email' => $request->email,
                'password' => bcrypt($request->password),
                'school_code' => Auth::user()->school_code, // Use admin's school code
                'user_code' => $request->teacherId,
                'role' => 'teacher',
                'access_id'=>Auth::user()->access_id
            ]);
            Log::info('Created teacher', [
                'teacher_id' => $teacher->id,
                'email' => $teacher->email,
                'admin_id' => Auth::id(),
            ]);
            return response()->json(['message' => 'Teacher added successfully', 'teacher' => $teacher], 201);
        } catch (\Exception $e) {
            Log::error('Failed to add teacher', [
                'error' => $e->getMessage(),
                'request' => $request->all(),
            ]);
            return response()->json(['error' => 'Failed to add teacher'], 500);
        }
    }

    public function updateTeacher(Request $request, $id)
    {
        $request->validate([
            'name' => 'required|string|max:255',
            'email' => ['required', 'email', Rule::unique('users', 'email')->ignore($id)],
            'teacherId' => ['required', 'string', 'max:50', Rule::unique('users', 'user_code')->ignore($id)],
        ]);

        try {
            $teacher = User::where('school_code', Auth::user()->school_code)
                ->where('role', 'teacher')
                ->findOrFail($id);
            $teacher->update([
                'name' => $request->name,
                'email' => $request->email,
                'user_code' => $request->teacherId,
            ]);
            Log::info('Updated teacher', [
                'teacher_id' => $id,
                'email' => $teacher->email,
                'admin_id' => Auth::id(),
            ]);
            return response()->json(['message' => 'Teacher updated successfully', 'teacher' => $teacher], 200);
        } catch (\Exception $e) {
            Log::error('Failed to update teacher', [
                'error' => $e->getMessage(),
                'teacher_id' => $id,
            ]);
            return response()->json(['error' => 'Failed to update teacher'], 500);
        }
    }

    public function deleteTeacher($id)
    {
        try {
            $teacher = User::where('school_code', Auth::user()->school_code)
                ->where('role', 'teacher')
                ->findOrFail($id);
            $teacher->delete();
            Log::info('Deleted teacher', [
                'teacher_id' => $id,
                'admin_id' => Auth::id(),
            ]);
            return response()->json(['message' => 'Teacher deleted successfully'], 200);
        } catch (\Exception $e) {
            Log::error('Failed to delete teacher', [
                'error' => $e->getMessage(),
                'teacher_id' => $id,
            ]);
            return response()->json(['error' => 'Failed to delete teacher'], 500);
        }
    }

    public function getAttendance(Request $request)
    {
        $request->validate([
            'date' => 'required|date',
            'class' => 'required|string|max:50',
        ]);

        try {
            $attendance = Attendance::where('school_code', Auth::user()->school_code)
                ->where('date', $request->date)
                ->where('class', $request->class)
                ->get(['student_id', 'student_name', 'class', 'section', 'status']);
            Log::info('Fetched attendance for admin', [
                'admin_id' => Auth::id(),
                'school_code' => Auth::user()->school_code,
                'date' => $request->date,
                'class' => $request->class,
                'record_count' => $attendance->count(),
                'records' => $attendance->toArray(),
            ]);
            return response()->json(['data' => $attendance], 200);
        } catch (\Exception $e) {
            Log::error('Failed to fetch attendance for admin', [
                'error' => $e->getMessage(),
                'date' => $request->date,
                'class' => $request->class,
            ]);
            return response()->json(['error' => 'Failed to fetch attendance'], 500);
        }
    }

    public function getStudents(Request $request)
    {
        try {
            $students = User::where('school_code', Auth::user()->school_code)
                ->where('role', 'student')
                ->select('id', 'name', 'email', 'school_code', 'class', 'section', 'user_code')
                ->get();
            Log::info('Fetched students for admin', [
                'admin_id' => Auth::id(),
                'school_code' => Auth::user()->school_code,
                'student_count' => $students->count(),
            ]);
            return response()->json(['students' => $students], 200);
        } catch (\Exception $e) {
            Log::error('Failed to fetch students for admin', [
                'error' => $e->getMessage(),
                'admin_id' => Auth::id(),
            ]);
            return response()->json(['error' => 'Failed to fetch students'], 500);
        }
    }
}