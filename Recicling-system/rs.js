// Recycling Management System - Main Application
class RecyclingSystem {
    constructor() {
        this.currentUser = null;
        this.users = this.loadFromStorage('users') || this.initializeDefaultData();
        this.submissions = this.loadFromStorage('submissions') || [];
        this.students = this.loadFromStorage('students') || [];
        this.teachers = this.loadFromStorage('teachers') || [];
        this.init();
    }

    // Initialize the application
    init() {
        this.setupEventListeners();
        this.checkAuthState();
        this.setDefaultDate();
    }

    // Set default date to today
    setDefaultDate() {
        const today = new Date().toISOString().split('T')[0];
        const dateInputs = document.querySelectorAll('input[type="date"]');
        dateInputs.forEach(input => {
            if (!input.value) {
                input.value = today;
            }
        });
    }

    // Setup all event listeners
    setupEventListeners() {
        // Login form
        document.getElementById('login-form').addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleLogin();
        });

        // Logout button
        document.getElementById('logout-btn').addEventListener('click', () => {
            this.handleLogout();
        });

        // Student registration (Teacher)
        document.getElementById('register-student-form').addEventListener('submit', (e) => {
            e.preventDefault();
            this.registerStudent();
        });

        // Material submission (Teacher)
        document.getElementById('record-submission-form').addEventListener('submit', (e) => {
            e.preventDefault();
            this.recordSubmission();
        });

        // Admin forms
        document.getElementById('register-teacher-form').addEventListener('submit', (e) => {
            e.preventDefault();
            this.registerTeacher();
        });

        document.getElementById('admin-register-student-form').addEventListener('submit', (e) => {
            e.preventDefault();
            this.registerStudent(true);
        });

        // Filter functionality
        document.getElementById('teacher-filter-date').addEventListener('change', () => {
            this.loadTeacherSubmissions();
        });

        document.getElementById('teacher-clear-filter').addEventListener('click', () => {
            document.getElementById('teacher-filter-date').value = '';
            this.loadTeacherSubmissions();
        });

        document.getElementById('admin-filter-date').addEventListener('change', () => {
            this.loadAllSubmissions();
        });

        document.getElementById('admin-filter-teacher').addEventListener('change', () => {
            this.loadAllSubmissions();
        });

        document.getElementById('admin-clear-filter').addEventListener('click', () => {
            document.getElementById('admin-filter-date').value = '';
            document.getElementById('admin-filter-teacher').value = '';
            this.loadAllSubmissions();
        });

        // Modal functionality
        document.querySelector('.close').addEventListener('click', () => {
            this.hideModal();
        });

        document.getElementById('cancel-edit').addEventListener('click', () => {
            this.hideModal();
        });

        document.getElementById('edit-submission-form').addEventListener('submit', (e) => {
            e.preventDefault();
            this.updateSubmission();
        });

        // Close modal when clicking outside
        window.addEventListener('click', (e) => {
            const modal = document.getElementById('edit-modal');
            if (e.target === modal) {
                this.hideModal();
            }
        });
    }

    // Initialize default data
    initializeDefaultData() {
        const defaultUsers = [
            { username: 'student1', password: 'student123', role: 'student', name: 'Student One' },
            { username: 'teacher1', password: 'teacher123', role: 'teacher', name: 'Teacher One' },
            { username: 'admin', password: 'admin123', role: 'administrative', name: 'Administrator' }
        ];

        const defaultStudents = [
            { id: 'S001', name: 'Alice Johnson', grade: 'Grade 10-A', teacherId: 'teacher1' },
            { id: 'S002', name: 'Bob Smith', grade: 'Grade 10-A', teacherId: 'teacher1' },
            { id: 'S003', name: 'Carol Davis', grade: 'Grade 10-B', teacherId: 'teacher1' }
        ];

        const defaultSubmissions = [
            {
                id: Date.now() + 1,
                studentId: 'S001',
                studentName: 'Alice Johnson',
                date: '2025-11-15',
                cardboardPaper: 2.5,
                plastic: 1.2,
                metals: 0.8,
                teacherId: 'teacher1',
                teacherName: 'Teacher One'
            },
            {
                id: Date.now() + 2,
                studentId: 'S002',
                studentName: 'Bob Smith',
                date: '2025-11-16',
                cardboardPaper: 1.8,
                plastic: 2.1,
                metals: 0.5,
                teacherId: 'teacher1',
                teacherName: 'Teacher One'
            }
        ];

        const defaultTeachers = [
            { username: 'teacher1', password: 'teacher123', name: 'Teacher One' }
        ];

        this.saveToStorage('users', defaultUsers);
        this.saveToStorage('students', defaultStudents);
        this.saveToStorage('submissions', defaultSubmissions);
        this.saveToStorage('teachers', defaultTeachers);

        return defaultUsers;
    }

    // Storage management
    loadFromStorage(key) {
        try {
            const data = localStorage.getItem(`recycling_${key}`);
            return data ? JSON.parse(data) : null;
        } catch (error) {
            console.error(`Error loading ${key} from storage:`, error);
            return null;
        }
    }

    saveToStorage(key, data) {
        try {
            localStorage.setItem(`recycling_${key}`, JSON.stringify(data));
        } catch (error) {
            console.error(`Error saving ${key} to storage:`, error);
            this.showToast('Error saving data to local storage', 'error');
        }
    }

    // Authentication
    handleLogin() {
        const username = document.getElementById('username').value;
        const password = document.getElementById('password').value;
        const role = document.getElementById('role').value;

        if (!username || !password || !role) {
            this.showToast('Please fill in all fields', 'error');
            return;
        }

        // Find user
        const user = this.users.find(u => 
            u.username === username && 
            u.password === password && 
            u.role === role
        );

        if (user) {
            this.currentUser = user;
            this.saveToStorage('currentUser', user);
            this.showToast(`Welcome, ${user.name}!`, 'success');
            this.showDashboard(role);
        } else {
            this.showToast('Invalid credentials or role', 'error');
        }
    }

    handleLogout() {
        this.currentUser = null;
        localStorage.removeItem('recycling_currentUser');
        this.showLogin();
    }

    checkAuthState() {
        const savedUser = this.loadFromStorage('currentUser');
        if (savedUser) {
            this.currentUser = savedUser;
            this.showDashboard(savedUser.role);
        } else {
            this.showLogin();
        }
    }

    showLogin() {
        document.getElementById('login-section').classList.add('active');
        document.getElementById('navigation').classList.add('hidden');
        document.querySelectorAll('.dashboard-section').forEach(section => {
            section.classList.remove('active');
        });
    }

    showDashboard(role) {
        // Hide login section
        document.getElementById('login-section').classList.remove('active');
        
        // Show navigation
        document.getElementById('navigation').classList.remove('hidden');
        document.getElementById('user-info').textContent = `${this.currentUser.name} (${this.currentUser.role})`;

        // Hide all dashboard sections
        document.querySelectorAll('.section').forEach(section => {
            section.classList.remove('active');
        });

        // Show appropriate dashboard
        switch (role) {
            case 'student':
                this.loadStudentDashboard();
                break;
            case 'teacher':
                this.loadTeacherDashboard();
                break;
            case 'administrative':
                this.loadAdminDashboard();
                break;
        }
    }

    // Student Dashboard
    loadStudentDashboard() {
        document.getElementById('student-dashboard').classList.add('active');
        this.loadStudentSubmissions();
        this.calculateStudentTotals();
    }

    loadStudentSubmissions() {
        const user = this.currentUser;
        const student = this.students.find(s => s.name === user.name);
        
        if (!student) {
            return;
        }

        const submissions = this.submissions.filter(s => s.studentId === student.id);
        const tbody = document.querySelector('#student-submissions-table tbody');
        tbody.innerHTML = '';

        submissions.forEach(submission => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${this.formatDate(submission.date)}</td>
                <td>${submission.cardboardPaper}</td>
                <td>${submission.plastic}</td>
                <td>${submission.metals}</td>
                <td>${submission.teacherName}</td>
            `;
            tbody.appendChild(row);
        });
    }

    calculateStudentTotals() {
        const user = this.currentUser;
        const student = this.students.find(s => s.name === user.name);
        
        if (!student) {
            document.getElementById('student-paper-total').textContent = '0 kg';
            document.getElementById('student-plastic-total').textContent = '0 kg';
            document.getElementById('student-metals-total').textContent = '0 kg';
            return;
        }

        const submissions = this.submissions.filter(s => s.studentId === student.id);
        
        const totals = submissions.reduce((acc, submission) => ({
            cardboardPaper: acc.cardboardPaper + submission.cardboardPaper,
            plastic: acc.plastic + submission.plastic,
            metals: acc.metals + submission.metals
        }), { cardboardPaper: 0, plastic: 0, metals: 0 });

        document.getElementById('student-paper-total').textContent = `${totals.cardboardPaper} kg`;
        document.getElementById('student-plastic-total').textContent = `${totals.plastic} kg`;
        document.getElementById('student-metals-total').textContent = `${totals.metals} kg`;
    }

    // Teacher Dashboard
    loadTeacherDashboard() {
        document.getElementById('teacher-dashboard').classList.add('active');
        this.populateStudentDropdown();
        this.loadTeacherSubmissions();
    }

    populateStudentDropdown() {
        const dropdown = document.getElementById('submission-student');
        dropdown.innerHTML = '<option value="">Choose Student</option>';

        const teacherStudents = this.students.filter(s => s.teacherId === this.currentUser.username);
        teacherStudents.forEach(student => {
            const option = document.createElement('option');
            option.value = student.id;
            option.textContent = `${student.name} (${student.grade})`;
            dropdown.appendChild(option);
        });
    }

    registerStudent(isAdmin = false) {
        const name = isAdmin ? document.getElementById('admin-student-name').value : document.getElementById('student-name').value;
        const studentId = isAdmin ? document.getElementById('admin-student-id').value : document.getElementById('student-id').value;
        const grade = isAdmin ? document.getElementById('admin-student-grade').value : document.getElementById('student-grade').value;

        // Validate inputs
        if (!name || !studentId || !grade) {
            this.showToast('Please fill in all fields', 'error');
            return;
        }

        // Check for duplicate student ID
        if (this.students.some(s => s.id === studentId)) {
            this.showToast('Student ID already exists', 'error');
            return;
        }

        const student = {
            id: studentId,
            name: name,
            grade: grade,
            teacherId: isAdmin ? '' : this.currentUser.username // Admin doesn't assign to specific teacher
        };

        this.students.push(student);
        this.saveToStorage('students', this.students);

        // Reset form
        if (isAdmin) {
            document.getElementById('admin-register-student-form').reset();
        } else {
            document.getElementById('register-student-form').reset();
            this.populateStudentDropdown();
        }

        this.showToast('Student registered successfully', 'success');
        this.updateAdminStats();
    }

    recordSubmission() {
        const studentId = document.getElementById('submission-student').value;
        const date = document.getElementById('submission-date').value;
        const cardboardPaper = parseFloat(document.getElementById('cardboard-paper').value) || 0;
        const plastic = parseFloat(document.getElementById('plastic').value) || 0;
        const metals = parseFloat(document.getElementById('metals').value) || 0;

        // Validate inputs
        if (!studentId || !date) {
            this.showToast('Please select a student and date', 'error');
            return;
        }

        if (cardboardPaper === 0 && plastic === 0 && metals === 0) {
            this.showToast('Please enter at least one material weight', 'error');
            return;
        }

        const student = this.students.find(s => s.id === studentId);
        if (!student) {
            this.showToast('Student not found', 'error');
            return;
        }

        const submission = {
            id: Date.now(),
            studentId: studentId,
            studentName: student.name,
            date: date,
            cardboardPaper: cardboardPaper,
            plastic: plastic,
            metals: metals,
            teacherId: this.currentUser.username,
            teacherName: this.currentUser.name
        };

        this.submissions.push(submission);
        this.saveToStorage('submissions', this.submissions);

        // Reset form
        document.getElementById('record-submission-form').reset();
        this.setDefaultDate();

        this.showToast('Submission recorded successfully', 'success');
        this.loadTeacherSubmissions();
        this.updateAdminStats();
    }

    loadTeacherSubmissions() {
        const filterDate = document.getElementById('teacher-filter-date').value;
        let submissions = this.submissions.filter(s => s.teacherId === this.currentUser.username);

        if (filterDate) {
            submissions = submissions.filter(s => s.date === filterDate);
        }

        const tbody = document.querySelector('#teacher-submissions-table tbody');
        tbody.innerHTML = '';

        submissions.forEach(submission => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${this.formatDate(submission.date)}</td>
                <td>${submission.studentName}</td>
                <td>${submission.cardboardPaper}</td>
                <td>${submission.plastic}</td>
                <td>${submission.metals}</td>
                <td>
                    <div class="action-buttons">
                        <button class="btn-secondary" onclick="app.editSubmission(${submission.id})">
                            <i class="fas fa-edit"></i> Edit
                        </button>
                        <button class="btn-danger" onclick="app.deleteSubmission(${submission.id})">
                            <i class="fas fa-trash"></i> Delete
                        </button>
                    </div>
                </td>
            `;
            tbody.appendChild(row);
        });
    }

    // Admin Dashboard
    loadAdminDashboard() {
        document.getElementById('admin-dashboard').classList.add('active');
        this.populateTeacherFilter();
        this.loadAllSubmissions();
        this.updateAdminStats();
    }

    populateTeacherFilter() {
        const dropdown = document.getElementById('admin-filter-teacher');
        dropdown.innerHTML = '<option value="">All Teachers</option>';

        this.teachers.forEach(teacher => {
            const option = document.createElement('option');
            option.value = teacher.username;
            option.textContent = teacher.name;
            dropdown.appendChild(option);
        });
    }

    registerTeacher() {
        const name = document.getElementById('teacher-name').value;
        const username = document.getElementById('teacher-username').value;
        const password = document.getElementById('teacher-password').value;

        // Validate inputs
        if (!name || !username || !password) {
            this.showToast('Please fill in all fields', 'error');
            return;
        }

        // Check for duplicate username
        if (this.users.some(u => u.username === username)) {
            this.showToast('Username already exists', 'error');
            return;
        }

        // Add to users
        const user = { username, password, role: 'teacher', name };
        this.users.push(user);

        // Add to teachers
        this.teachers.push({ username, password, name });

        this.saveToStorage('users', this.users);
        this.saveToStorage('teachers', this.teachers);

        // Reset form
        document.getElementById('register-teacher-form').reset();

        this.showToast('Teacher registered successfully', 'success');
        this.populateTeacherFilter();
        this.updateAdminStats();
    }

    loadAllSubmissions() {
        const filterDate = document.getElementById('admin-filter-date').value;
        const filterTeacher = document.getElementById('admin-filter-teacher').value;
        
        let submissions = [...this.submissions];

        if (filterDate) {
            submissions = submissions.filter(s => s.date === filterDate);
        }

        if (filterTeacher) {
            submissions = submissions.filter(s => s.teacherId === filterTeacher);
        }

        // Sort by date (newest first)
        submissions.sort((a, b) => new Date(b.date) - new Date(a.date));

        const tbody = document.querySelector('#admin-submissions-table tbody');
        tbody.innerHTML = '';

        submissions.forEach(submission => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${this.formatDate(submission.date)}</td>
                <td>${submission.studentName}</td>
                <td>${submission.teacherName}</td>
                <td>${submission.cardboardPaper}</td>
                <td>${submission.plastic}</td>
                <td>${submission.metals}</td>
                <td>
                    <div class="action-buttons">
                        <button class="btn-secondary" onclick="app.editSubmission(${submission.id})">
                            <i class="fas fa-edit"></i> Edit
                        </button>
                        <button class="btn-danger" onclick="app.deleteSubmission(${submission.id})">
                            <i class="fas fa-trash"></i> Delete
                        </button>
                    </div>
                </td>
            `;
            tbody.appendChild(row);
        });
    }

    updateAdminStats() {
        const totalStudents = this.students.length;
        const totalTeachers = this.teachers.length;
        const totalSubmissions = this.submissions.length;
        const totalRecycled = this.submissions.reduce((sum, s) => 
            sum + s.cardboardPaper + s.plastic + s.metals, 0);

        document.getElementById('total-students').textContent = totalStudents;
        document.getElementById('total-teachers').textContent = totalTeachers;
        document.getElementById('total-submissions').textContent = totalSubmissions;
        document.getElementById('total-recycled').textContent = `${totalRecycled.toFixed(1)} kg`;
    }

    // Submission Management
    editSubmission(submissionId) {
        const submission = this.submissions.find(s => s.id === submissionId);
        if (!submission) {
            this.showToast('Submission not found', 'error');
            return;
        }

        // Check permissions
        if (this.currentUser.role === 'student' || 
            (this.currentUser.role === 'teacher' && submission.teacherId !== this.currentUser.username)) {
            this.showToast('You do not have permission to edit this submission', 'error');
            return;
        }

        // Populate form
        document.getElementById('edit-submission-id').value = submission.id;
        document.getElementById('edit-date').value = submission.date;
        document.getElementById('edit-cardboard-paper').value = submission.cardboardPaper;
        document.getElementById('edit-plastic').value = submission.plastic;
        document.getElementById('edit-metals').value = submission.metals;

        // Show modal
        document.getElementById('edit-modal').classList.add('active');
    }

    updateSubmission() {
        const submissionId = parseInt(document.getElementById('edit-submission-id').value);
        const date = document.getElementById('edit-date').value;
        const cardboardPaper = parseFloat(document.getElementById('edit-cardboard-paper').value) || 0;
        const plastic = parseFloat(document.getElementById('edit-plastic').value) || 0;
        const metals = parseFloat(document.getElementById('edit-metals').value) || 0;

        // Validate inputs
        if (!date) {
            this.showToast('Please enter a date', 'error');
            return;
        }

        const submissionIndex = this.submissions.findIndex(s => s.id === submissionId);
        if (submissionIndex === -1) {
            this.showToast('Submission not found', 'error');
            return;
        }

        // Update submission
        this.submissions[submissionIndex] = {
            ...this.submissions[submissionIndex],
            date: date,
            cardboardPaper: cardboardPaper,
            plastic: plastic,
            metals: metals
        };

        this.saveToStorage('submissions', this.submissions);

        this.hideModal();
        this.showToast('Submission updated successfully', 'success');

        // Refresh current view
        this.refreshCurrentView();
    }

    deleteSubmission(submissionId) {
        if (!confirm('Are you sure you want to delete this submission?')) {
            return;
        }

        const submission = this.submissions.find(s => s.id === submissionId);
        if (!submission) {
            this.showToast('Submission not found', 'error');
            return;
        }

        // Check permissions
        if (this.currentUser.role === 'student' || 
            (this.currentUser.role === 'teacher' && submission.teacherId !== this.currentUser.username)) {
            this.showToast('You do not have permission to delete this submission', 'error');
            return;
        }

        this.submissions = this.submissions.filter(s => s.id !== submissionId);
        this.saveToStorage('submissions', this.submissions);

        this.showToast('Submission deleted successfully', 'success');
        this.refreshCurrentView();
        this.updateAdminStats();
    }

    hideModal() {
        document.getElementById('edit-modal').classList.remove('active');
    }

    refreshCurrentView() {
        if (!this.currentUser) return;

        switch (this.currentUser.role) {
            case 'student':
                this.loadStudentSubmissions();
                this.calculateStudentTotals();
                break;
            case 'teacher':
                this.loadTeacherSubmissions();
                break;
            case 'administrative':
                this.loadAllSubmissions();
                this.updateAdminStats();
                break;
        }
    }

    // Utility Functions
    formatDate(dateString) {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    }

    showToast(message, type = 'info') {
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        
        const icon = type === 'success' ? 'check-circle' : 
                    type === 'error' ? 'exclamation-circle' : 
                    type === 'warning' ? 'exclamation-triangle' : 'info-circle';
        
        toast.innerHTML = `
            <i class="fas fa-${icon}"></i>
            <span>${message}</span>
        `;

        document.getElementById('toast-container').appendChild(toast);

        // Auto remove after 3 seconds
        setTimeout(() => {
            if (toast.parentNode) {
                toast.parentNode.removeChild(toast);
            }
        }, 3000);
    }
}

// Initialize the application when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.app = new RecyclingSystem();
});