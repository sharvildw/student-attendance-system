const API_BASE = 'http://localhost:3000/api';

function showMessage(message, type) {
  const msgElement = document.getElementById('message');
  if (msgElement) {
    msgElement.textContent = message;
    msgElement.className = `message ${type}`;
    setTimeout(() => {
      msgElement.className = 'message';
      msgElement.textContent = '';
    }, 3000);
  }
}

async function loadDashboard() {
  try {
    const studentsRes = await fetch(`${API_BASE}/students`);
    const students = await studentsRes.json();
    
    document.getElementById('totalStudents').textContent = students.length;
    
    const today = new Date().toISOString().split('T')[0];
    const attendanceRes = await fetch(`${API_BASE}/attendance?date=${today}`);
    const attendance = await attendanceRes.json();
    
    const present = attendance.filter(a => a.status === 'Present').length;
    const absent = attendance.filter(a => a.status === 'Absent').length;
    const total = attendance.length;
    const percentage = total > 0 ? ((present / total) * 100).toFixed(0) : 0;
    
    document.getElementById('presentToday').textContent = present;
    document.getElementById('absentToday').textContent = absent;
    document.getElementById('todayPercentage').textContent = `${percentage}%`;
    
    const tableBody = document.getElementById('todayAttendanceTable');
    if (attendance.length === 0) {
      tableBody.innerHTML = '<tr><td colspan="4" class="loading">No attendance records for today</td></tr>';
    } else {
      tableBody.innerHTML = attendance.map(a => `
        <tr>
          <td>${a.studentId?.rollNumber || 'N/A'}</td>
          <td>${a.studentId?.name || 'Unknown'}</td>
          <td>${a.studentId?.class || 'N/A'}</td>
          <td class="${a.status === 'Present' ? 'status-present' : 'status-absent'}">${a.status}</td>
        </tr>
      `).join('');
    }
  } catch (error) {
    console.error('Error loading dashboard:', error);
  }
}

async function loadStudents() {
  try {
    const response = await fetch(`${API_BASE}/students`);
    const students = await response.json();
    
    const tableBody = document.getElementById('studentsTable');
    if (students.length === 0) {
      tableBody.innerHTML = '<tr><td colspan="4" class="loading">No students added yet</td></tr>';
    } else {
      tableBody.innerHTML = students.map(s => `
        <tr>
          <td>${s.rollNumber}</td>
          <td>${s.name}</td>
          <td>${s.class}</td>
          <td>
            <button class="btn-danger" onclick="deleteStudent('${s._id}')">Delete</button>
          </td>
        </tr>
      `).join('');
    }
  } catch (error) {
    console.error('Error loading students:', error);
  }
}

async function deleteStudent(id) {
  if (!confirm('Are you sure you want to delete this student?')) return;
  
  try {
    const response = await fetch(`${API_BASE}/students/${id}`, { method: 'DELETE' });
    if (response.ok) {
      showMessage('Student deleted successfully', 'success');
      loadStudents();
    } else {
      showMessage('Failed to delete student', 'error');
    }
  } catch (error) {
    showMessage('Error: ' + error.message, 'error');
  }
}

async function loadStudentsForAttendance() {
  try {
    const response = await fetch(`${API_BASE}/students`);
    const students = await response.json();
    
    const today = new Date().toISOString().split('T')[0];
    const dateInput = document.getElementById('attendanceDate').value || today;
    
    const attendanceRes = await fetch(`${API_BASE}/attendance?date=${dateInput}`);
    const attendance = await attendanceRes.json();
    
    const attendanceMap = {};
    attendance.forEach(a => {
      attendanceMap[a.studentId._id] = a.status;
    });
    
    const tableBody = document.getElementById('studentsList');
    if (students.length === 0) {
      tableBody.innerHTML = '<tr><td colspan="4" class="loading">No students added yet. Add students first!</td></tr>';
    } else {
      tableBody.innerHTML = students.map(s => {
        const status = attendanceMap[s._id];
        return `
          <tr>
            <td>${s.rollNumber}</td>
            <td>${s.name}</td>
            <td>${s.class}</td>
            <td>
              <div class="attendance-buttons">
                <button class="attendance-btn present ${status === 'Present' ? 'active' : ''}" 
                  onclick="markAttendance('${s._id}', 'Present')">Present</button>
                <button class="attendance-btn absent ${status === 'Absent' ? 'active' : ''}" 
                  onclick="markAttendance('${s._id}', 'Absent')">Absent</button>
              </div>
            </td>
          </tr>
        `;
      }).join('');
    }
  } catch (error) {
    console.error('Error loading students for attendance:', error);
  }
}

async function markAttendance(studentId, status) {
  const date = document.getElementById('attendanceDate').value;
  const studentName = event.target.closest('tr').querySelector('td:nth-child(2)').textContent;
  
  // Show confirmation modal
  document.getElementById('modalStudentName').textContent = `Student: ${studentName}`;
  document.getElementById('modalDate').textContent = `Date: ${date}`;
  document.getElementById('confirmModal').classList.add('show');
  
  // Store values for confirm action
  window.pendingAttendance = { studentId, status, date };
}

function closeModal() {
  document.getElementById('confirmModal').classList.remove('show');
  window.pendingAttendance = null;
}

document.getElementById('confirmBtn').addEventListener('click', async function() {
  const { studentId, status, date } = window.pendingAttendance;
  
  try {
    const response = await fetch(`${API_BASE}/attendance`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ studentId, status, date })
    });
    
    if (response.ok) {
      showMessage(`Marked as ${status}`, 'success');
      loadStudentsForAttendance();
    } else {
      const data = await response.json();
      showMessage(data.error || 'Failed to mark attendance', 'error');
    }
  } catch (error) {
    showMessage('Error: ' + error.message, 'error');
  }
  
  closeModal();
});

async function loadAttendanceReport() {
  try {
    const attendanceRes = await fetch(`${API_BASE}/attendance`);
    const attendance = await attendanceRes.json();
    
    const tableBody = document.getElementById('attendanceTable');
    if (attendance.length === 0) {
      tableBody.innerHTML = '<tr><td colspan="5" class="loading">No attendance records yet</td></tr>';
    } else {
      tableBody.innerHTML = attendance.map(a => `
        <tr>
          <td>${new Date(a.date).toLocaleDateString()}</td>
          <td>${a.studentId?.rollNumber || 'N/A'}</td>
          <td>${a.studentId?.name || 'Unknown'}</td>
          <td>${a.studentId?.class || 'N/A'}</td>
          <td class="${a.status === 'Present' ? 'status-present' : 'status-absent'}">${a.status}</td>
        </tr>
      `).join('');
    }
    
    const reportRes = await fetch(`${API_BASE}/attendance/report`);
    const report = await reportRes.json();
    
    const summaryBody = document.getElementById('summaryTable');
    if (report.length === 0) {
      summaryBody.innerHTML = '<tr><td colspan="7" class="loading">No student data</td></tr>';
    } else {
      summaryBody.innerHTML = report.map(r => `
        <tr>
          <td>${r.student.rollNumber}</td>
          <td>${r.student.name}</td>
          <td>${r.student.class}</td>
          <td>${r.totalDays}</td>
          <td class="status-present">${r.presentDays}</td>
          <td class="status-absent">${r.absentDays}</td>
          <td><strong>${r.percentage}%</strong></td>
        </tr>
      `).join('');
    }
  } catch (error) {
    console.error('Error loading attendance report:', error);
  }
}

async function filterByDate() {
  const date = document.getElementById('filterDate').value;
  if (!date) {
    showMessage('Please select a date', 'error');
    return;
  }
  
  try {
    const response = await fetch(`${API_BASE}/attendance?date=${date}`);
    const attendance = await response.json();
    
    const tableBody = document.getElementById('attendanceTable');
    if (attendance.length === 0) {
      tableBody.innerHTML = `<tr><td colspan="5" class="loading">No attendance records for ${date}</td></tr>`;
    } else {
      tableBody.innerHTML = attendance.map(a => `
        <tr>
          <td>${new Date(a.date).toLocaleDateString()}</td>
          <td>${a.studentId?.rollNumber || 'N/A'}</td>
          <td>${a.studentId?.name || 'Unknown'}</td>
          <td>${a.studentId?.class || 'N/A'}</td>
          <td class="${a.status === 'Present' ? 'status-present' : 'status-absent'}">${a.status}</td>
        </tr>
      `).join('');
    }
  } catch (error) {
    console.error('Error filtering attendance:', error);
  }
}

function clearFilter() {
  document.getElementById('filterDate').value = '';
  loadAttendanceReport();
}

async function searchStudent() {
  const rollNumber = document.getElementById('searchRoll').value.trim();
  if (!rollNumber) {
    showMessage('Please enter a roll number', 'error');
    return;
  }
  
  try {
    const response = await fetch(`${API_BASE}/students/search/${rollNumber}`);
    if (response.ok) {
      const student = await response.json();
      showMessage(`Found: ${student.name} - Class: ${student.class}`, 'success');
    } else {
      showMessage('Student not found', 'error');
    }
  } catch (error) {
    showMessage('Error: ' + error.message, 'error');
  }
}