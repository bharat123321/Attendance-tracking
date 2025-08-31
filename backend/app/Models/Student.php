<?php
// app/Models/Student.php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Hash;

class Student extends Model {
    use HasFactory;

    protected $fillable = [
        'name', 'email', 'password', 'school_code', 'class', 'student_id', 'teacher_id'
    ];

    // Hash password automatically
    public function setPasswordAttribute($value) {
        $this->attributes['password'] = Hash::make($value);
    }

    public function teacher() {
        return $this->belongsTo(User::class, 'teacher_id');
    }
}
