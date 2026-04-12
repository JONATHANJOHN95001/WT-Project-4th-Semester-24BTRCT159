const API_BASE = 'http://127.0.0.1:5000/api';

document.addEventListener('DOMContentLoaded', () => {
    const pageId = document.body.id;
    if (pageId === 'page-dashboard') loadDashboard();
    else if (pageId === 'page-attendance') loadAttendance();
    else if (pageId === 'page-marks') loadMarks();
    else if (pageId === 'page-announcements') loadAnnouncements();
});

// ---------------- DASHBOARD LOGIC ---------------- //
async function loadDashboard() {
    try {
        const res = await fetch(`${API_BASE}/dashboard?t=${Date.now()}`, { cache: 'no-store' });
        const data = await res.json();
        
        // Header
        document.getElementById('student-name-header').innerText = data.student.name;
        
        // Profile Info
        document.getElementById('profile-pic').src = data.student.profile_pic;
        document.getElementById('profile-name').innerText = data.student.name;
        document.getElementById('profile-program').innerText = data.student.program;
        document.getElementById('profile-email').innerHTML = `📧 ${data.student.email}`;
        document.getElementById('profile-phone').innerHTML = `📱 ${data.student.phone}`;
        document.getElementById('profile-bio').innerHTML = `"${data.student.bio}"`;
        
        // Populate inputs for modal
        document.getElementById('edit-email').value = data.student.email;
        document.getElementById('edit-phone').value = data.student.phone;
        document.getElementById('edit-bio').value = data.student.bio;
        
        animateValue('cgpa-display', 0, data.student.cgpa, 1500, false);
        animateValue('attendance-display', 0, data.overall_attendance, 1500, true);
        
        // Load Bar Chart on Dashboard using Marks data
        const marksRes = await fetch(`${API_BASE}/marks?t=${Date.now()}`, { cache: 'no-store' });
        const marksData = await marksRes.json();
        renderDashboardChart(marksData);
        
    } catch(err) { console.error(err); }
}

// Global modal open/close functions for Dashboard
function openProfileModal() { document.getElementById('profile-modal').style.display = 'flex'; }
function closeProfileModal() { document.getElementById('profile-modal').style.display = 'none'; }

async function submitProfileForm(event) {
    event.preventDefault();
    
    const fileInput = document.getElementById('edit-pic');
    let profilePicBase64 = document.getElementById('profile-pic').src; // Keep old image by default
    
    if (fileInput && fileInput.files && fileInput.files[0]) {
        const file = fileInput.files[0];
        const reader = new FileReader();
        profilePicBase64 = await new Promise((resolve) => {
            reader.onloadend = () => resolve(reader.result);
            reader.readAsDataURL(file);
        });
    }

    const payload = {
        email: document.getElementById('edit-email').value,
        phone: document.getElementById('edit-phone').value,
        profile_pic: profilePicBase64,
        bio: document.getElementById('edit-bio').value
    };
    
    await fetch(`${API_BASE}/student/update`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
    });
    
    closeProfileModal();
    loadDashboard(); // Refresh
}

// Setup Dashboard Bar Chart
let myDashChart;
function renderDashboardChart(data) {
    const ctx = document.getElementById('dashChart').getContext('2d');
    if (myDashChart) myDashChart.destroy();
    
    myDashChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: data.map(m => m.subject),
            datasets: [{
                label: 'Marks Obtained',
                data: data.map(m => m.obtained),
                backgroundColor: '#E63946',
                borderRadius: 4
            }]
        },
        options: { responsive: true, maintainAspectRatio: false, scales: { y: { max: 100 } } }
    });
}


// ---------------- ATTENDANCE LOGIC ---------------- //
async function loadAttendance() {
    try {
        const res = await fetch(`${API_BASE}/attendance?t=${Date.now()}`, { cache: 'no-store' });
        const data = await res.json();
        
        const tbody = document.getElementById('attendance-tbody');
        tbody.innerHTML = '';
        
        let totalAttended = 0;
        let totalClasses = 0;
        
        data.forEach(item => {
            totalAttended += item.attended;
            totalClasses += item.total;
            tbody.innerHTML += `
                <tr>
                    <td>${item.subject}</td>
                    <td>${item.attended} / ${item.total}</td>
                    <td><strong style="color:var(--navy)">${item.percentage}%</strong></td>
                </tr>
            `;
        });
        
        // Render Doughnut Chart for Overall Attendance
        renderAttendanceChart(totalAttended, totalClasses - totalAttended);
    } catch(err) {}
}

function renderAttendanceChart(attended, missed) {
    const ctx = document.getElementById('attChart').getContext('2d');
    new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: ['Attended', 'Missed'],
            datasets: [{
                data: [attended, missed],
                backgroundColor: ['#0B2447', '#E63946'],
                borderWidth: 0
            }]
        },
        options: { responsive: true, maintainAspectRatio: false, cutout: '70%'}
    });
}


// ---------------- MARKS LOGIC ---------------- //
async function loadMarks() {
    try {
        const res = await fetch(`${API_BASE}/marks?t=${Date.now()}`, { cache: 'no-store' });
        const data = await res.json();
        
        const tbody = document.getElementById('marks-tbody');
        tbody.innerHTML = '';
        
        data.forEach(item => {
            tbody.innerHTML += `
                <tr>
                    <td>${item.subject}</td>
                    <td>${item.obtained} / ${item.max_marks}</td>
                    <td><strong style="color:var(--red)">${((item.obtained/item.max_marks)*100).toFixed(1)}%</strong></td>
                </tr>
            `;
        });
        
        // Render Radar Chart for skill mapping
        renderMarksChart(data);
    } catch(err) {}
}

function renderMarksChart(data) {
    const ctx = document.getElementById('marksChart').getContext('2d');
    new Chart(ctx, {
        type: 'radar',
        data: {
            labels: data.map(m => m.subject),
            datasets: [{
                label: 'Score Metrics',
                data: data.map(m => m.obtained),
                backgroundColor: 'rgba(11, 36, 71, 0.4)',
                borderColor: '#0B2447',
                pointBackgroundColor: '#E63946',
                borderWidth: 2
            }]
        },
        options: { responsive: true, maintainAspectRatio: false, scales: { r: { min: 40, max: 100 } } }
    });
}


// ---------------- ANNOUNCEMENTS LOGIC ---------------- //
async function loadAnnouncements() {
    try {
        const res = await fetch(`${API_BASE}/announcements?t=${Date.now()}`, { cache: 'no-store' });
        const data = await res.json();
        
        const container = document.getElementById('announcements-container');
        container.innerHTML = '';
        
        data.forEach(a => {
            container.innerHTML += `
                <div class="feed-item">
                    <h3 style="color: var(--navy)">${a.title}</h3>
                    <span style="color:var(--red); font-weight:bold;">${a.date}</span>
                    <p style="margin-top: 10px">${a.content}</p>
                </div>
            `;
        });
    } catch(err) {}
}


// Shared Animator
function animateValue(id, start, end, duration, isPercentage) {
    const obj = document.getElementById(id);
    if(!obj) return;
    
    let startTimestamp = null;
    const step = (timestamp) => {
        if (!startTimestamp) startTimestamp = timestamp;
        const progress = Math.min((timestamp - startTimestamp) / duration, 1);
        
        let current = (progress * (end - start) + start).toFixed(1);
        obj.innerHTML = current + (isPercentage ? '%' : '');
        
        if (progress < 1) window.requestAnimationFrame(step);
    };
    window.requestAnimationFrame(step);
}

// ---------------- PDF REPORT GENERATION ---------------- //
async function generateOfficialReport() {
    const btn = document.getElementById('dl-pdf-btn');
    if(btn) btn.innerText = "Compiling PDF...";

    try {
        const { jsPDF } = window.jspdf;
        const doc = new jsPDF();
        
        // Fetch All Data Required
        const dashRes = await fetch(`${API_BASE}/dashboard?t=${Date.now()}`, { cache: 'no-store' });
        const dashData = await dashRes.json();
        const student = dashData.student;
        
        const marksRes = await fetch(`${API_BASE}/marks?t=${Date.now()}`, { cache: 'no-store' });
        const marksData = await marksRes.json();
        
        const attRes = await fetch(`${API_BASE}/attendance?t=${Date.now()}`, { cache: 'no-store' });
        const attData = await attRes.json();
        
        // Header
        doc.setFontSize(22);
        doc.setTextColor(15, 23, 42); 
        doc.text("ALMANAC", 105, 20, { align: "center" });
        doc.setFontSize(14);
        doc.text("Official Academic Transcript", 105, 30, { align: "center" });
        
        // Student Info Block
        doc.setFontSize(11);
        doc.setTextColor(0, 0, 0);
        doc.text(`Student Name: ${student.name}`, 20, 50);
        doc.text(`Program: ${student.program}`, 20, 58);
        doc.text(`Overall CGPA: ${student.cgpa}`, 20, 66);
        doc.text(`Email: ${student.email}`, 120, 50);
        doc.text(`Phone: ${student.phone}`, 120, 58);
        
        // Marks Table
        doc.autoTable({
            startY: 80,
            head: [['Subject', 'Marks Obtained', 'Max Marks', 'Percentage']],
            body: marksData.map(m => [m.subject, m.obtained, m.max_marks, ((m.obtained/m.max_marks)*100).toFixed(1) + '%']),
            headStyles: { fillColor: [15, 23, 42] },
            margin: { left: 20, right: 20 }
        });
        
        // Attendance Table
        doc.autoTable({
            startY: doc.lastAutoTable.finalY + 20,
            head: [['Subject', 'Classes Attended', 'Total Classes', 'Attendance %']],
            body: attData.map(a => [a.subject, a.attended, a.total, ((a.attended/a.total)*100).toFixed(1) + '%']),
            headStyles: { fillColor: [15, 23, 42] },
            margin: { left: 20, right: 20 }
        });
        
        // Footer Stamp
        doc.setFontSize(10);
        doc.setTextColor(150, 150, 150);
        doc.text(`Generated securely by Almanac Systems on ${new Date().toLocaleDateString()}`, 105, 280, { align: "center" });
        
        doc.save("Official_Academic_Transcript.pdf");
        
    } catch (err) {
        alert("Failed to compile PDF. Ensure Python server is running.");
        console.error(err);
    }
    
    if(btn) btn.innerText = "Download PDF";
}
