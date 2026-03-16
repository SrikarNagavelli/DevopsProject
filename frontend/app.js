// ============================================
//   EduManage Dashboard — app.js
//   Handles: routing, API calls, charts, UI
// ============================================

const API = 'http://localhost:5000/api';

// ---- PAGE ROUTING ----
document.querySelectorAll('.nav-item').forEach(item => {
  item.addEventListener('click', e => {
    e.preventDefault();
    const page = item.dataset.page;
    navigateTo(page);
  });
});

function navigateTo(page) {
  document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.querySelector(`[data-page="${page}"]`).classList.add('active');
  document.getElementById(`page-${page}`).classList.add('active');
  document.getElementById('pageTitle').textContent =
    page.charAt(0).toUpperCase() + page.slice(1);
  if (page === 'performance') initPerfCharts();
}

// ---- SIDEBAR TOGGLE ----
function toggleSidebar() {
  const sidebar = document.getElementById('sidebar');
  const main = document.getElementById('main');
  if (window.innerWidth <= 640) {
    sidebar.classList.toggle('open');
  } else {
    sidebar.classList.toggle('collapsed');
    main.classList.toggle('expanded');
  }
}

// ============================================
//   OVERVIEW — Stats + Activity + Chart
// ============================================
async function loadOverview() {
  try {
    const [stats, activity] = await Promise.all([
      fetch(`${API}/stats`).then(r => r.json()),
      fetch(`${API}/activity`).then(r => r.json())
    ]);

    document.getElementById('statStudents').textContent = stats.totalStudents;
    document.getElementById('statCourses').textContent  = stats.activeCourses;
    document.getElementById('statResources').textContent = stats.totalResources;

    renderActivityList(activity);
    initAccuracyChart();
  } catch (err) {
    console.error('Overview load error:', err);
    // Fallback dummy data if backend not running
    document.getElementById('statStudents').textContent  = '248';
    document.getElementById('statCourses').textContent   = '18';
    document.getElementById('statResources').textContent = '95';
    renderActivityList(dummyActivity);
    initAccuracyChart();
  }
}

function renderActivityList(activities) {
  const list = document.getElementById('activityList');
  list.innerHTML = activities.map(a => `
    <li class="activity-item">
      <div class="activity-dot"></div>
      <div>
        <div class="activity-text">${a.text}</div>
        <div class="activity-time">${a.time}</div>
      </div>
    </li>
  `).join('');
}

const dummyActivity = [
  { text: 'Arjun Kumar submitted Assignment 3 — ML Basics', time: '2 mins ago' },
  { text: 'Priya Sharma logged into Web Development course', time: '15 mins ago' },
  { text: 'New resource uploaded: Deep Learning PDF (Chapter 4)', time: '1 hour ago' },
  { text: 'Ravi Teja completed Cloud Computing module', time: '3 hours ago' },
  { text: 'System sync completed — SK-ResNet cloud update', time: '5 hours ago' },
];

function initAccuracyChart() {
  const ctx = document.getElementById('accuracyChart').getContext('2d');
  if (window._overviewChart) window._overviewChart.destroy();
  window._overviewChart = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: ['CNN', 'DenseNet', 'ResNet', 'SK-ResNet (Ours)'],
      datasets: [{
        label: 'Accuracy (%)',
        data: [81.20, 83.75, 85.90, 87.29],
        backgroundColor: ['#2a2f45','#2a2f45','#2a2f45','#f4d160'],
        borderRadius: 8,
        borderSkipped: false,
      }]
    },
    options: {
      responsive: true,
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: { label: ctx => ` ${ctx.parsed.y}%` }
        }
      },
      scales: {
        x: { grid: { color: '#2a2f45' }, ticks: { color: '#7a809e' } },
        y: {
          min: 78, max: 90,
          grid: { color: '#2a2f45' },
          ticks: { color: '#7a809e', callback: v => v + '%' }
        }
      }
    }
  });
}

// ============================================
//   STUDENTS
// ============================================
let allStudents = [];

async function loadStudents() {
  try {
    allStudents = await fetch(`${API}/students`).then(r => r.json());
  } catch {
    allStudents = dummyStudents;
  }
  renderStudentTable(allStudents);
}

function renderStudentTable(students) {
  const tbody = document.getElementById('studentBody');
  tbody.innerHTML = students.map(s => `
    <tr>
      <td>${s.studentId}</td>
      <td><strong>${s.name}</strong></td>
      <td>${s.age}</td>
      <td>${s.course}</td>
      <td>
        <div class="progress-wrap">
          <div class="progress-bar">
            <div class="progress-fill" style="width:${s.progress}%"></div>
          </div>
          <span class="progress-val">${s.progress}%</span>
        </div>
      </td>
      <td><span class="badge badge-info">${s.level}</span></td>
      <td><span class="badge badge-${s.status === 'Active' ? 'success' : 'warn'}">${s.status}</span></td>
    </tr>
  `).join('');
}

function filterStudents() {
  const q = document.getElementById('studentSearch').value.toLowerCase();
  const filtered = allStudents.filter(s =>
    s.name.toLowerCase().includes(q) ||
    s.course.toLowerCase().includes(q) ||
    s.level.toLowerCase().includes(q)
  );
  renderStudentTable(filtered);
}

// ---- ADD STUDENT ----
function openAddStudentModal() {
  document.getElementById('modalOverlay').classList.add('open');
}
function closeModal() {
  document.getElementById('modalOverlay').classList.remove('open');
}

async function addStudent() {
  const name   = document.getElementById('newName').value.trim();
  const age    = parseInt(document.getElementById('newAge').value);
  const course = document.getElementById('newCourse').value;
  const level  = document.getElementById('newLevel').value;
  if (!name || !age) return alert('Please fill all fields.');

  const newStudent = {
    studentId: 'S' + String(allStudents.length + 1).padStart(3, '0'),
    name, age, course, level,
    progress: Math.floor(Math.random() * 40) + 20,
    status: 'Active'
  };

  try {
    await fetch(`${API}/students`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newStudent)
    });
  } catch { /* backend might not be running, just add locally */ }

  allStudents.unshift(newStudent);
  renderStudentTable(allStudents);
  closeModal();
  document.getElementById('newName').value = '';
  document.getElementById('newAge').value  = '';
}

const dummyStudents = [
  { studentId:'S001', name:'Arjun Kumar',    age:21, course:'Machine Learning', progress:72, level:'Intermediate', status:'Active' },
  { studentId:'S002', name:'Priya Sharma',   age:20, course:'Web Development',  progress:88, level:'Advanced',     status:'Active' },
  { studentId:'S003', name:'Ravi Teja',      age:22, course:'Data Science',     progress:55, level:'Beginner',     status:'Active' },
  { studentId:'S004', name:'Ananya Nair',    age:21, course:'Cloud Computing',  progress:91, level:'Advanced',     status:'Active' },
  { studentId:'S005', name:'Karan Mehta',    age:23, course:'Deep Learning',    progress:43, level:'Beginner',     status:'Inactive'},
  { studentId:'S006', name:'Sneha Reddy',    age:20, course:'Machine Learning', progress:67, level:'Intermediate', status:'Active' },
  { studentId:'S007', name:'Vikram Patel',   age:22, course:'Web Development',  progress:79, level:'Intermediate', status:'Active' },
  { studentId:'S008', name:'Meera Iyer',     age:21, course:'Data Science',     progress:84, level:'Advanced',     status:'Active' },
  { studentId:'S009', name:'Rohit Sharma',   age:20, course:'Cloud Computing',  progress:38, level:'Beginner',     status:'Active' },
  { studentId:'S010', name:'Divya Krishnan', age:22, course:'Deep Learning',    progress:95, level:'Advanced',     status:'Active' },
];

// ============================================
//   RESOURCES
// ============================================
let allResources = [];

async function loadResources() {
  try {
    allResources = await fetch(`${API}/resources`).then(r => r.json());
  } catch {
    allResources = dummyResources;
  }
  renderResources(allResources);
}

function renderResources(resources) {
  const grid = document.getElementById('resourceGrid');
  grid.innerHTML = resources.map((r, i) => `
    <div class="resource-card" style="animation-delay:${i * 0.05}s">
      <div class="resource-icon">${r.icon}</div>
      <div class="resource-title">${r.title}</div>
      <div class="resource-desc">${r.description}</div>
      <span class="resource-tag">${r.type}</span>
    </div>
  `).join('');
}

function filterResources(type, btn) {
  document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  const filtered = type === 'all' ? allResources : allResources.filter(r => r.type === type);
  renderResources(filtered);
}

const dummyResources = [
  { icon:'🐍', title:'Python 3.11',          description:'Full Python environment for data science and ML tasks.', type:'software' },
  { icon:'📊', title:'MATLAB 2023b',          description:'Used for SK-ResNet simulation and analysis.', type:'software' },
  { icon:'🧠', title:'TensorFlow Toolkit',    description:'Deep learning framework for model training.', type:'software' },
  { icon:'🎥', title:'ML Basics — Video Series',description:'12-part video series covering fundamentals.', type:'multimedia' },
  { icon:'📘', title:'Deep Learning Textbook', description:'Ian Goodfellow textbook — full digital edition.', type:'document' },
  { icon:'🖼️', title:'ResNet Architecture Slides',description:'Visual explanation of Residual Networks.', type:'multimedia' },
  { icon:'📄', title:'SK-ResNet Research Paper',  description:'The original IEEE paper this system is based on.', type:'document' },
  { icon:'🎧', title:'Recorded Lectures — Cloud',description:'Audio lectures on cloud computing fundamentals.', type:'multimedia' },
  { icon:'🔬', title:'Jupyter Notebook Templates',description:'Ready-to-use notebooks for experiments.', type:'software' },
  { icon:'📋', title:'Assignment Templates',      description:'Standard assignment formats for all courses.', type:'document' },
  { icon:'🌐', title:'Web Dev Resources Pack',    description:'HTML/CSS/JS starter kits and references.', type:'software' },
  { icon:'📈', title:'Dataset Repository',        description:'Curated datasets for student ML projects.', type:'document' },
];

// ============================================
//   PERFORMANCE CHARTS
// ============================================
function initPerfCharts() {
  // Accuracy Chart
  const ctx1 = document.getElementById('perfAccuracyChart').getContext('2d');
  if (window._perfChart1) window._perfChart1.destroy();
  window._perfChart1 = new Chart(ctx1, {
    type: 'bar',
    data: {
      labels: ['CNN', 'DenseNet', 'ResNet', 'SK-ResNet'],
      datasets: [{
        label: 'Accuracy (%)',
        data: [81.20, 83.75, 85.90, 87.29],
        backgroundColor: ['#2a3050','#2a3a50','#2a4550','#f4d160'],
        borderRadius: 8,
        borderSkipped: false,
      }]
    },
    options: {
      responsive: true,
      plugins: { legend: { display: false } },
      scales: {
        x: { grid: { color: '#2a2f45' }, ticks: { color: '#7a809e' } },
        y: { min: 78, grid: { color: '#2a2f45' }, ticks: { color: '#7a809e', callback: v => v+'%' } }
      }
    }
  });

  // Error Chart
  const ctx2 = document.getElementById('errorChart').getContext('2d');
  if (window._perfChart2) window._perfChart2.destroy();
  window._perfChart2 = new Chart(ctx2, {
    type: 'bar',
    data: {
      labels: ['CNN', 'DenseNet', 'ResNet', 'SK-ResNet'],
      datasets: [
        { label: 'MSE',  data: [0.412, 0.370, 0.310, 0.259], backgroundColor: '#7eb8f7', borderRadius: 6 },
        { label: 'RMSE', data: [0.402, 0.362, 0.298, 0.249], backgroundColor: '#ffc8a2', borderRadius: 6 }
      ]
    },
    options: {
      responsive: true,
      plugins: {
        legend: { labels: { color: '#7a809e', font: { family: 'DM Sans' } } }
      },
      scales: {
        x: { grid: { color: '#2a2f45' }, ticks: { color: '#7a809e' } },
        y: { grid: { color: '#2a2f45' }, ticks: { color: '#7a809e' } }
      }
    }
  });
}

// ============================================
//   TEACHING
// ============================================
async function loadTeaching() {
  try {
    const courses = await fetch(`${API}/courses`).then(r => r.json());
    renderCourses(courses);
  } catch {
    renderCourses(dummyCourses);
  }
  renderObservations(dummyObservations);
}

function renderCourses(courses) {
  document.getElementById('courseBody').innerHTML = courses.map(c => `
    <tr>
      <td>${c.courseId}</td>
      <td><strong>${c.name}</strong></td>
      <td>${c.instructor}</td>
      <td>${c.students}</td>
      <td>${c.feeBased ? '<span class="badge badge-warn">Paid</span>' : '<span class="badge badge-success">Free</span>'}</td>
      <td><span class="badge badge-success">${c.status}</span></td>
    </tr>
  `).join('');
}

function renderObservations(obs) {
  document.getElementById('observationList').innerHTML = obs.map(o => `
    <div class="observation-item">
      <div class="obs-info">
        <div class="obs-title">${o.title}</div>
        <div class="obs-meta">${o.instructor} · ${o.date}</div>
      </div>
      <span class="badge badge-${o.status === 'Completed' ? 'success' : 'info'}">${o.status}</span>
    </div>
  `).join('');
}

const dummyCourses = [
  { courseId:'C001', name:'Machine Learning Fundamentals', instructor:'Dr. Pradeep', students:42, feeBased:false, status:'Active' },
  { courseId:'C002', name:'Web Development Bootcamp',      instructor:'Ms. Kavitha',  students:38, feeBased:true,  status:'Active' },
  { courseId:'C003', name:'Data Science with Python',      instructor:'Dr. Ramesh',   students:55, feeBased:false, status:'Active' },
  { courseId:'C004', name:'Cloud Computing & AWS',         instructor:'Mr. Suresh',   students:29, feeBased:true,  status:'Active' },
  { courseId:'C005', name:'Deep Learning & Neural Nets',   instructor:'Dr. Anand',    students:31, feeBased:false, status:'Active' },
];

const dummyObservations = [
  { title:'ML Basics — Classroom Session 4', instructor:'Dr. Pradeep', date:'Mar 12, 2025', status:'Completed' },
  { title:'Web Dev — React Module Review',   instructor:'Ms. Kavitha',  date:'Mar 14, 2025', status:'Completed' },
  { title:'Deep Learning — CNN Lecture',     instructor:'Dr. Anand',    date:'Mar 16, 2025', status:'Scheduled' },
  { title:'Cloud Computing — Lab Session',   instructor:'Mr. Suresh',   date:'Mar 18, 2025', status:'Scheduled' },
];

// ============================================
//   SETTINGS — Roles
// ============================================
function loadSettings() {
  const roles = [
    { name:'Admin',   perms:'Full access — all modules' },
    { name:'Teacher', perms:'Teaching, Resources, Attendance' },
    { name:'Student', perms:'View courses, Submit assignments' },
    { name:'Viewer',  perms:'Read-only access' },
  ];
  document.getElementById('roleList').innerHTML = roles.map(r => `
    <div class="role-item">
      <div>
        <div class="role-name">${r.name}</div>
        <div class="role-perms">${r.perms}</div>
      </div>
      <span class="badge badge-info">Manage</span>
    </div>
  `).join('');
}

// ============================================
//   INIT — Load all on start
// ============================================
window.addEventListener('DOMContentLoaded', () => {
  loadOverview();
  loadStudents();
  loadResources();
  loadTeaching();
  loadSettings();
});
