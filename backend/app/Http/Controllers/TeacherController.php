<?php

namespace App\Http\Controllers;

use App\Models\Attendance;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Log;
use Illuminate\Validation\Rule;

class TeacherController extends Controller
{
    public function index()
    {
        $teacherId = Auth::id();
        $students = User::where('school_code', Auth::user()->school_code)
            ->where('role', 'student')
            ->orderBy('name', 'desc') 
            ->select('id', 'name', 'email', 'school_code', 'class', 'section', 'user_code')
            ->get();
        Log::info('Fetched students for teacher', [
            'teacher_id' => $teacherId,
            'student_count' => $students->count(),
        ]);
        return response()->json(['students' => $students]);
    }

    public function markAttendance(Request $request)
    {
        $request->validate([
            'student_id' => 'required|exists:users,id',
            'student_name' => 'required|string|max:255',
            'class' => 'required|string|max:50',
            'section' => 'nullable|string|max:50',
            'date' => 'required|date',
            'status' => 'required|in:Present,Absent,late,excused',
        ]);

        try {
            $existingAttendance = Attendance::where('student_id', $request->student_id)
                ->where('date', $request->date)
                ->where('school_code', Auth::user()->school_code)
                ->first();

            if ($existingAttendance) {
                $existingAttendance->update([
                    'student_name' => $request->student_name,
                    'class' => $request->class,
                    'section' => $request->section,
                    'status' => $request->status,
                    'school_code'=>Auth::user()->school_code,
                    'updated_at' => now(),
                ]);
                Log::info('Updated attendance', [
                    'student_id' => $request->student_id,
                    'date' => $request->date,
                    'status' => $request->status,
                    'school_code' => Auth::user()->school_code,
                ]);
                return response()->json([
                    'updated' => true,
                    'message' => 'Attendance updated successfully',
                    'data' => $existingAttendance,
                ], 200);
            }

            $attendance = Attendance::create([
                'student_id' => $request->student_id,
                'student_name' => $request->student_name,
                'class' => $request->class,
                'section' => $request->section,
                'date' => $request->date,
                'status' => $request->status,
                'teacher_id' => Auth::id(),
                'school_code' => Auth::user()->school_code,
                'created_at' => now(),
                'updated_at' => now(),
            ]);
            Log::info('Created attendance', [
                'student_id' => $request->student_id,
                'date' => $request->date,
                'status' => $request->status,
                'school_code' => Auth::user()->school_code,
            ]);
            return response()->json([
                'created' => true,
                'message' => 'Attendance marked successfully',
                'data' => $attendance,
            ], 201);
        } catch (\Exception $e) {
            Log::error('Failed to mark attendance', [
                'error' => $e->getMessage(),
                'request' => $request->all(),
            ]);
            return response()->json([
                'error' => 'Failed to mark attendance',
                'message' => $e->getMessage(),
            ], 500);
        }
    }

    public function getAttendance(Request $request)
    {
        $request->validate([
            'date' => 'required|date',
            'class' => 'required|string|max:50',
        ]);

        try {
            $attendance = Attendance::where('date', $request->date)
                ->where('class', $request->class)
                ->where('teacher_id', Auth::id())
                ->where('school_code', Auth::user()->school_code)
                ->get(['student_id', 'student_name', 'class', 'section', 'status']);
            Log::info('Fetched attendance records', [
                'teacher_id' => Auth::id(),
                'date' => $request->date,
                'class' => $request->class,
                'school_code' => Auth::user()->school_code,
                'record_count' => $attendance->count(),
                'records' => $attendance->toArray(),
            ]);
            return response()->json([
                'data' => $attendance,
            ], 200);
        } catch (\Exception $e) {
            Log::error('Failed to fetch attendance', [
                'error' => $e->getMessage(),
                'date' => $request->date,
                'class' => $request->class,
            ]);
            return response()->json([
                'error' => 'Failed to fetch attendance',
                'message' => $e->getMessage(),
            ], 500);
        }
    }

    public function store(Request $request)
    {
        $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|email|unique:users,email',
            'password' => 'required|string|min:6',
            'class' => 'required|string|max:50',
            'section' => 'nullable|string|max:50',
            'user_code' => 'required|string|max:50|unique:users,user_code',
            'role' => 'required|in:student',
        ]);

        try {
            $student = User::create([
                'name' => $request->name,
                'email' => $request->email,
                'password' => bcrypt($request->password),
                'school_code' => Auth::user()->school_code,
                'access_id'=>Auth::user()->access_id,
                'class' => $request->class,
                'section' => $request->section,
                'user_code' => $request->user_code,
                'role' => $request->role,
                'teacher_id'  => Auth::user()->id,
            ]);
            
            return response()->json(['message' => 'Student added successfully', 'student' => $student], 201);
        } catch (\Exception $e) {
            Log::error('Failed to add student', [
                'error' => $e->getMessage(),
                'request' => $request->all(),
            ]);
            return response()->json(['error' => 'Failed to add student', 'message' => $e->getMessage()], 500);
        }
    }

    public function update(Request $request, $id)
    {
        $request->validate([
            'name' => 'required|string|max:255',
            'email' => ['required', 'email', Rule::unique('users', 'email')->ignore($id)], 
            'class' => 'required|string|max:50',
            'section' => 'nullable|string|max:50',
            'user_code' => ['required', 'string', 'max:50', Rule::unique('users', 'user_code')->ignore($id)],
        ]);

        try {
            $student = User::findOrFail($id);
            $student->update([
                'name' => $request->name,
                'email' => $request->email,
                'school_code' =>Auth::user()->school_code,
                'access_id'=>Auth::user()->access_id,
                'class' => $request->class,
                'section' => $request->section,
                'user_code' => $request->user_code,
            ]);
            Log::info('Updated student', [
                'student_id' => $id,
                'email' => $student->email,
            ]);
            return response()->json(['message' => 'Student updated successfully', 'student' => $student], 200);
        } catch (\Exception $e) {
            Log::error('Failed to update student', [
                'error' => $e->getMessage(),
                'request' => $request->all(),
            ]);
            return response()->json(['error' => 'Failed to update student', 'message' => $e->getMessage()], 500);
        }
    }

    public function destroy($id)
    {
        try {
            $student = User::findOrFail($id);
            $student->delete();
            Log::info('Deleted student', ['student_id' => $id]);
            return response()->json(['message' => 'Student deleted successfully'], 200);
        } catch (\Exception $e) {
            Log::error('Failed to delete student', [
                'error' => $e->getMessage(),
                'student_id' => $id,
            ]);
            return response()->json(['error' => 'Failed to delete student', 'message' => $e->getMessage()], 500);
        }
    }
}
