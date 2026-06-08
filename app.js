// CampusFlow - App Logic

// Initial Dummy Data to show off features on first load
const DUMMY_EXAMS = [
  {
    id: "e1",
    subject: "線形代数学I",
    date: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000 + 4 * 60 * 60 * 1000).toISOString().slice(0, 16), // 3 days later
    range: "教科書 p.45〜p.90（行列の積、逆行列、行列式）",
    location: "共通教育棟 201教室",
    notes: "電卓の持ち込み不可。証明問題が数問出題される予定。"
  },
  {
    id: "e2",
    subject: "情報工学概論",
    date: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000).toISOString().slice(0, 16), // 10 days later
    range: "スライド資料 Chap.1〜5、コンピュータの構成要素、論理回路",
    location: "情報棟 3階 PC演習室A",
    notes: "持ち込みなし。マークシート方式。"
  }
];

const DUMMY_ASSIGNMENTS = [
  {
    id: "a1",
    subject: "英語コミュニケーションII",
    due: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000 + 8 * 60 * 60 * 1000).toISOString().slice(0, 16), // Tomorrow
    status: "doing",
    details: "エッセイ「My Future Goals」の提出（A4用紙1枚、語数300-400ワード程度）",
    notes: "LMS経由でPDF形式で提出すること。"
  },
  {
    id: "a2",
    subject: "物理学実験I",
    due: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString().slice(0, 16), // 5 days later
    status: "todo",
    details: "「自由落下と重力加速度」の実験レポート作成とグラフの添付",
    notes: "共同実験者の名前を必ず明記する。"
  },
  {
    id: "a3",
    subject: "プログラミング演習I",
    due: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString().slice(0, 16), // 2 days ago (completed)
    status: "done",
    details: "課題4：ポインタを用いた連結リストの実装とテストプログラム",
    notes: "期限内に提出完了。"
  }
];

const DUMMY_GRADES = [
  {
    id: "g1",
    subject: "微分積分学I",
    semester: "2025年度前期",
    credits: 2,
    grade: "S",
    score: 95,
    notes: "期末試験で満点近かったため評価高め。"
  },
  {
    id: "g2",
    subject: "英語コミュニケーションI",
    semester: "2025年度前期",
    credits: 1,
    grade: "A",
    score: 88,
    notes: "出席点、毎回の小テストも良好。"
  },
  {
    id: "g3",
    subject: "基礎物理学",
    semester: "2025年度前期",
    credits: 2,
    grade: "B",
    score: 74,
    notes: "中間テストが難しかった。"
  },
  {
    id: "g4",
    subject: "体育実技I",
    semester: "2025年度前期",
    credits: 1,
    grade: "P",
    score: null,
    notes: "合否判定科目（GPA対象外）"
  }
];

// App State
const state = {
  exams: [],
  assignments: [],
  grades: [],
  activeTab: 'tab-exams',
  theme: 'dark'
};

// Grade Scale to GPA Weight
const GRADE_POINTS = {
  'S': 4.0,
  'A': 3.0,
  'B': 2.0,
  'C': 1.0,
  'F': 0.0,
  'P': null // GPA excluded
};

// Initialize App
function init() {
  // Load data from LocalStorage or use dummies
  state.exams = JSON.parse(localStorage.getItem('cf_exams')) || DUMMY_EXAMS;
  state.assignments = JSON.parse(localStorage.getItem('cf_assignments')) || DUMMY_ASSIGNMENTS;
  state.grades = JSON.parse(localStorage.getItem('cf_grades')) || DUMMY_GRADES;
  state.theme = localStorage.getItem('cf_theme') || 'dark';

  // Apply Theme
  document.documentElement.setAttribute('data-theme', state.theme);
  updateThemeUI();

  // Setup Event Listeners
  setupEventListeners();

  // Render Everything
  renderAll();
}

// Save to LocalStorage
function saveState() {
  localStorage.setItem('cf_exams', JSON.stringify(state.exams));
  localStorage.setItem('cf_assignments', JSON.stringify(state.assignments));
  localStorage.setItem('cf_grades', JSON.stringify(state.grades));
}

// Setup Event Listeners
function setupEventListeners() {
  // Theme Toggle
  document.getElementById('theme-toggle').addEventListener('click', toggleTheme);

  // Tab Buttons
  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const tabId = e.currentTarget.getAttribute('data-tab');
      switchTab(tabId);
    });
  });

  // Modal actions
  document.getElementById('btn-add-item').addEventListener('click', () => openModal());
  document.getElementById('modal-close-btn').addEventListener('click', closeModal);
  document.getElementById('modal-cancel-btn').addEventListener('click', closeModal);
  document.getElementById('modal-overlay').addEventListener('click', (e) => {
    if (e.target === document.getElementById('modal-overlay')) closeModal();
  });

  // Form type switch in Modal
  document.querySelectorAll('input[name="item-type"]').forEach(radio => {
    radio.addEventListener('change', (e) => {
      switchFormFields(e.target.value);
    });
  });

  // Form submit
  document.getElementById('item-form').addEventListener('submit', handleFormSubmit);

  // Filters & Search
  document.getElementById('search-exams').addEventListener('input', () => renderExams());
  document.getElementById('filter-exams-time').addEventListener('change', () => renderExams());

  document.getElementById('search-assignments').addEventListener('input', () => renderAssignments());
  document.getElementById('filter-assignments-status').addEventListener('change', () => renderAssignments());

  document.getElementById('search-grades').addEventListener('input', () => renderGrades());
  document.getElementById('filter-grades-semester').addEventListener('change', () => renderGrades());

  // Export & Import
  document.getElementById('btn-export').addEventListener('click', exportData);
  document.getElementById('btn-import').addEventListener('click', () => document.getElementById('file-import').click());
  document.getElementById('file-import').addEventListener('change', importData);
}

// Theme management
function toggleTheme() {
  state.theme = state.theme === 'dark' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', state.theme);
  localStorage.setItem('cf_theme', state.theme);
  updateThemeUI();
}

function updateThemeUI() {
  const lightIcon = document.querySelector('.theme-icon-light');
  const darkIcon = document.querySelector('.theme-icon-dark');
  if (state.theme === 'light') {
    lightIcon.style.display = 'block';
    darkIcon.style.display = 'none';
  } else {
    lightIcon.style.display = 'none';
    darkIcon.style.display = 'block';
  }
}

// Tab switcher
function switchTab(tabId) {
  state.activeTab = tabId;
  
  // Update buttons
  document.querySelectorAll('.tab-btn').forEach(btn => {
    if (btn.getAttribute('data-tab') === tabId) {
      btn.classList.add('active');
    } else {
      btn.classList.remove('active');
    }
  });

  // Update Panes
  document.querySelectorAll('.tab-pane').forEach(pane => {
    if (pane.id === tabId) {
      pane.classList.add('active');
    } else {
      pane.classList.remove('active');
    }
  });

  // Refresh Lucide Icons in case they are newly rendered
  lucide.createIcons();
}

// Render all views and updates dashboards
function renderAll() {
  renderExams();
  renderAssignments();
  renderGrades();
  updateSemesterFilterOptions();
  updateDashboard();
}

// Dynamic display helper: calculate days left
function getDaysLeft(targetDateStr) {
  if (!targetDateStr) return { diff: null, text: '--', classes: '' };
  
  const today = new Date();
  today.setHours(0,0,0,0);
  
  const target = new Date(targetDateStr);
  const targetDay = new Date(targetDateStr);
  targetDay.setHours(0,0,0,0);

  const diffTime = targetDay.getTime() - today.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  
  if (diffDays < 0) {
    return { diff: diffDays, text: `終了 (${Math.abs(diffDays)}日前)`, classes: 'badge-todo' };
  } else if (diffDays === 0) {
    return { diff: diffDays, text: '本日!', classes: 'badge-danger' };
  } else if (diffDays === 1) {
    return { diff: diffDays, text: '明日!', classes: 'badge-danger' };
  } else if (diffDays <= 3) {
    return { diff: diffDays, text: `${diffDays}日後`, classes: 'badge-warning' };
  } else {
    return { diff: diffDays, text: `${diffDays}日後`, classes: 'badge-done' };
  }
}

// Format Date String helper
function formatDateString(dateStr) {
  if (!dateStr) return '';
  const date = new Date(dateStr);
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  const hh = String(date.getHours()).padStart(2, '0');
  const mm = String(date.getMinutes()).padStart(2, '0');
  
  return `${y}/${m}/${d} ${hh}:${mm}`;
}

// Render Exams Tab
function renderExams() {
  const tbody = document.getElementById('tbody-exams');
  const emptyState = document.getElementById('empty-exams');
  tbody.innerHTML = '';

  const searchQuery = document.getElementById('search-exams').value.toLowerCase();
  const timeFilter = document.getElementById('filter-exams-time').value;

  // Filter exams
  let filtered = state.exams.filter(exam => {
    const matchesSearch = exam.subject.toLowerCase().includes(searchQuery) || 
                          (exam.range && exam.range.toLowerCase().includes(searchQuery)) ||
                          (exam.notes && exam.notes.toLowerCase().includes(searchQuery));
    
    if (!matchesSearch) return false;
    
    if (timeFilter === 'all') return true;
    
    const examDate = new Date(exam.date);
    const now = new Date();
    if (timeFilter === 'upcoming') {
      return examDate >= now;
    } else if (timeFilter === 'past') {
      return examDate < now;
    }
    return true;
  });

  // Sort by date ascending
  filtered.sort((a, b) => new Date(a.date) - new Date(b.date));

  if (filtered.length === 0) {
    emptyState.style.display = 'block';
  } else {
    emptyState.style.display = 'none';
    filtered.forEach(exam => {
      const days = getDaysLeft(exam.date);
      const row = document.createElement('tr');
      row.innerHTML = `
        <td class="col-subject">${escapeHtml(exam.subject)}</td>
        <td class="col-date">${formatDateString(exam.date)}</td>
        <td><span class="badge ${days.classes}">${days.text}</span></td>
        <td><div style="max-width: 250px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;" title="${escapeHtml(exam.range || '')}">${escapeHtml(exam.range || '-')}</div></td>
        <td>${escapeHtml(exam.location || '-')}</td>
        <td><div style="max-width: 150px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;" title="${escapeHtml(exam.notes || '')}">${escapeHtml(exam.notes || '-')}</div></td>
        <td class="col-actions">
          <button class="btn-action btn-edit" onclick="app.openModal('exam', '${exam.id}')" title="編集"><i data-lucide="edit-3"></i></button>
          <button class="btn-action btn-delete" onclick="app.deleteItem('exam', '${exam.id}')" title="削除"><i data-lucide="trash-2"></i></button>
        </td>
      `;
      tbody.appendChild(row);
    });
  }
  lucide.createIcons();
}

// Render Assignments Tab
function renderAssignments() {
  const tbody = document.getElementById('tbody-assignments');
  const emptyState = document.getElementById('empty-assignments');
  tbody.innerHTML = '';

  const searchQuery = document.getElementById('search-assignments').value.toLowerCase();
  const statusFilter = document.getElementById('filter-assignments-status').value;

  let filtered = state.assignments.filter(asg => {
    const matchesSearch = asg.subject.toLowerCase().includes(searchQuery) ||
                          (asg.details && asg.details.toLowerCase().includes(searchQuery)) ||
                          (asg.notes && asg.notes.toLowerCase().includes(searchQuery));
    
    if (!matchesSearch) return false;
    
    if (statusFilter === 'all') return true;
    if (statusFilter === 'pending') return asg.status !== 'done';
    return asg.status === statusFilter;
  });

  // Sort: pending first, then by due date
  filtered.sort((a, b) => {
    if (a.status === 'done' && b.status !== 'done') return 1;
    if (a.status !== 'done' && b.status === 'done') return -1;
    return new Date(a.due) - new Date(b.due);
  });

  if (filtered.length === 0) {
    emptyState.style.display = 'block';
  } else {
    emptyState.style.display = 'none';
    filtered.forEach(asg => {
      const days = getDaysLeft(asg.due);
      
      let statusBadge = '';
      if (asg.status === 'todo') statusBadge = '<span class="badge badge-todo"><i data-lucide="circle" style="width:12px; height:12px; margin-right:4px;"></i>未着手</span>';
      else if (asg.status === 'doing') statusBadge = '<span class="badge badge-doing"><i data-lucide="play" style="width:12px; height:12px; margin-right:4px;"></i>進行中</span>';
      else if (asg.status === 'done') statusBadge = '<span class="badge badge-done"><i data-lucide="check" style="width:12px; height:12px; margin-right:4px;"></i>完了</span>';

      const row = document.createElement('tr');
      // If completed, add strike or opacity
      const rowStyle = asg.status === 'done' ? 'style="opacity: 0.7;"' : '';
      
      row.innerHTML = `
        <td class="col-subject" ${rowStyle}>${escapeHtml(asg.subject)}</td>
        <td class="col-date" ${rowStyle}>${formatDateString(asg.due)}</td>
        <td>${asg.status === 'done' ? '<span class="badge badge-done">済</span>' : `<span class="badge ${days.classes}">${days.text}</span>`}</td>
        <td>${statusBadge}</td>
        <td><div style="max-width: 250px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;" title="${escapeHtml(asg.details || '')}">${escapeHtml(asg.details || '-')}</div></td>
        <td><div style="max-width: 150px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;" title="${escapeHtml(asg.notes || '')}">${escapeHtml(asg.notes || '-')}</div></td>
        <td class="col-actions">
          <button class="btn-action btn-edit" onclick="app.openModal('assignment', '${asg.id}')" title="編集"><i data-lucide="edit-3"></i></button>
          <button class="btn-action btn-delete" onclick="app.deleteItem('assignment', '${asg.id}')" title="削除"><i data-lucide="trash-2"></i></button>
        </td>
      `;
      tbody.appendChild(row);
    });
  }
  lucide.createIcons();
}

// Render Grades Tab
function renderGrades() {
  const tbody = document.getElementById('tbody-grades');
  const emptyState = document.getElementById('empty-grades');
  tbody.innerHTML = '';

  const searchQuery = document.getElementById('search-grades').value.toLowerCase();
  const semesterFilter = document.getElementById('filter-grades-semester').value;

  let filtered = state.grades.filter(grade => {
    const matchesSearch = grade.subject.toLowerCase().includes(searchQuery) ||
                          (grade.semester && grade.semester.toLowerCase().includes(searchQuery));
    
    if (!matchesSearch) return false;
    
    if (semesterFilter === 'all') return true;
    return grade.semester === semesterFilter;
  });

  // Sort by semester descending, then subject
  filtered.sort((a, b) => {
    if (a.semester !== b.semester) return b.semester.localeCompare(a.semester);
    return a.subject.localeCompare(b.subject);
  });

  if (filtered.length === 0) {
    emptyState.style.display = 'block';
  } else {
    emptyState.style.display = 'none';
    filtered.forEach(grade => {
      const gpaPt = GRADE_POINTS[grade.grade];
      const gpaText = gpaPt !== null ? gpaPt.toFixed(1) : '-';
      
      let gradeBadge = '';
      if (grade.grade === 'S') gradeBadge = '<span class="badge badge-done" style="background: rgba(16, 185, 129, 0.25);">S</span>';
      else if (grade.grade === 'A') gradeBadge = '<span class="badge badge-done">A</span>';
      else if (grade.grade === 'B') gradeBadge = '<span class="badge badge-doing">B</span>';
      else if (grade.grade === 'C') gradeBadge = '<span class="badge badge-warning">C</span>';
      else if (grade.grade === 'F') gradeBadge = '<span class="badge badge-danger">F</span>';
      else gradeBadge = '<span class="badge badge-todo">P</span>';

      const row = document.createElement('tr');
      row.innerHTML = `
        <td class="col-subject">${escapeHtml(grade.subject)}</td>
        <td>${escapeHtml(grade.semester)}</td>
        <td>${grade.credits}</td>
        <td>${gradeBadge}</td>
        <td>${grade.score !== null && grade.score !== undefined ? grade.score : '-'}</td>
        <td style="font-weight: 600;">${gpaText}</td>
        <td class="col-actions">
          <button class="btn-action btn-edit" onclick="app.openModal('grade', '${grade.id}')" title="編集"><i data-lucide="edit-3"></i></button>
          <button class="btn-action btn-delete" onclick="app.deleteItem('grade', '${grade.id}')" title="削除"><i data-lucide="trash-2"></i></button>
        </td>
      `;
      tbody.appendChild(row);
    });
  }
  lucide.createIcons();
}

// Update the options inside the semester filter
function updateSemesterFilterOptions() {
  const select = document.getElementById('filter-grades-semester');
  const currentValue = select.value;
  
  // Collect all unique semesters
  const semesters = [...new Set(state.grades.map(g => g.semester))];
  semesters.sort((a, b) => b.localeCompare(a)); // Descending

  select.innerHTML = '<option value="all">すべての学期</option>';
  semesters.forEach(sem => {
    if (sem) {
      const opt = document.createElement('option');
      opt.value = sem;
      opt.textContent = sem;
      select.appendChild(opt);
    }
  });

  // Restore previous selection if possible
  if (semesters.includes(currentValue)) {
    select.value = currentValue;
  }
}

// Calculate GPA and update Dashboard Summary Cards
function updateDashboard() {
  // 1. Calculate GPA
  let totalCredits = 0;
  let gpaCredits = 0;
  let weightedPointsSum = 0;

  state.grades.forEach(g => {
    const credits = parseFloat(g.credits) || 0;
    const pt = GRADE_POINTS[g.grade];
    
    totalCredits += credits;
    if (pt !== null) {
      gpaCredits += credits;
      weightedPointsSum += pt * credits;
    }
  });

  const gpa = gpaCredits > 0 ? (weightedPointsSum / gpaCredits) : 0;
  document.getElementById('gpa-value').textContent = gpa.toFixed(2);
  document.getElementById('gpa-subtext').textContent = `総修得単位: ${totalCredits}`;

  // Update GPA circle
  const progressBar = document.getElementById('gpa-progress-bar');
  const percentage = (gpa / 4.0) * 100;
  document.getElementById('gpa-percentage').textContent = `${Math.round(percentage)}%`;
  
  // Calculate SVG stroke-dashoffset (total range 283)
  const offset = 283 - (283 * percentage) / 100;
  progressBar.style.strokeDashoffset = offset;

  // 2. Update Exams Dashboard Card
  const now = new Date();
  const upcomingExams = state.exams
    .filter(e => new Date(e.date) >= now)
    .sort((a, b) => new Date(a.date) - new Date(b.date));

  const cdVal = document.getElementById('exam-countdown');
  const cdUnit = document.getElementById('exam-countdown-unit');
  const nextSub = document.getElementById('exam-next-subject');
  const upcomingExamsList = document.getElementById('upcoming-exams-list');
  upcomingExamsList.innerHTML = '';

  if (upcomingExams.length === 0) {
    cdVal.textContent = '--';
    cdUnit.style.display = 'none';
    nextSub.textContent = '予定されている試験はありません';
  } else {
    const nextExam = upcomingExams[0];
    const days = getDaysLeft(nextExam.date);
    
    cdVal.textContent = days.diff === 0 ? '今日' : (days.diff === 1 ? '明日' : days.diff);
    cdUnit.style.display = (days.diff === 0 || days.diff === 1) ? 'none' : 'inline';
    cdUnit.textContent = '日後';
    nextSub.innerHTML = `次: <strong style="color: var(--text-primary); font-family: var(--font-title);">${escapeHtml(nextExam.subject)}</strong><br>${formatDateString(nextExam.date)}`;

    // Fill upcoming exams list (up to next 2 exams)
    upcomingExams.slice(1, 3).forEach(ex => {
      const itemDays = getDaysLeft(ex.date);
      const li = document.createElement('li');
      li.className = 'card-detail-item';
      li.innerHTML = `
        <span>${escapeHtml(ex.subject)}</span>
        <span class="highlight-danger">${itemDays.text}</span>
      `;
      upcomingExamsList.appendChild(li);
    });
  }

  // 3. Update Assignments Dashboard Card
  const pendingAssignments = state.assignments.filter(a => a.status !== 'done');
  document.getElementById('assignment-pending-count').textContent = pendingAssignments.length;

  const urgentSubtext = document.getElementById('assignment-urgent-subtext');
  const upcomingAsgList = document.getElementById('upcoming-assignments-list');
  upcomingAsgList.innerHTML = '';

  // Sort assignments by urgency
  const sortedPending = [...pendingAssignments].sort((a, b) => new Date(a.due) - new Date(b.due));

  if (sortedPending.length === 0) {
    urgentSubtext.textContent = '期限の近い課題はありません';
  } else {
    const nextAsg = sortedPending[0];
    const days = getDaysLeft(nextAsg.due);
    
    let timeText = '';
    if (days.diff === 0) timeText = '今日締切';
    else if (days.diff === 1) timeText = '明日締切';
    else if (days.diff < 0) timeText = '期限超過';
    else timeText = `${days.diff}日後に締切`;

    urgentSubtext.innerHTML = `直近: <strong style="color: var(--text-primary); font-family: var(--font-title);">${escapeHtml(nextAsg.subject)}</strong> (${timeText})`;

    // Fill upcoming list (next 2 assignments)
    sortedPending.slice(1, 3).forEach(asg => {
      const itemDays = getDaysLeft(asg.due);
      const li = document.createElement('li');
      li.className = 'card-detail-item';
      li.innerHTML = `
        <span>${escapeHtml(asg.subject)}</span>
        <span class="highlight-warning">${itemDays.text}</span>
      `;
      upcomingAsgList.appendChild(li);
    });
  }
}

// Modal Toggle Functionality
function openModal(type = 'exam', itemId = null) {
  const overlay = document.getElementById('modal-overlay');
  const title = document.getElementById('modal-title');
  const switcher = document.getElementById('form-type-switcher-container');
  const form = document.getElementById('item-form');
  
  form.reset();
  document.getElementById('item-id').value = itemId || '';

  if (itemId) {
    // Edit Mode
    title.textContent = '項目の編集';
    switcher.style.display = 'none'; // Hide switcher during edit
    
    // Find item
    let item, itemType;
    if (type === 'exam') {
      item = state.exams.find(x => x.id === itemId);
      itemType = 'exam';
    } else if (type === 'assignment') {
      item = state.assignments.find(x => x.id === itemId);
      itemType = 'assignment';
    } else if (type === 'grade') {
      item = state.grades.find(x => x.id === itemId);
      itemType = 'grade';
    }

    if (item) {
      prefillForm(itemType, item);
    }
  } else {
    // Add Mode
    title.textContent = '新規追加';
    switcher.style.display = 'grid';
    
    // Check radio and show correct section
    const activeRadio = document.querySelector('input[name="item-type"]:checked');
    switchFormFields(activeRadio.value);
  }

  overlay.classList.add('active');
}

function closeModal() {
  document.getElementById('modal-overlay').classList.remove('active');
}

function switchFormFields(type) {
  // Set required attributes on inputs dynamically
  document.getElementById('form-exam-date').required = (type === 'exam');
  document.getElementById('form-assignment-due').required = (type === 'assignment');
  document.getElementById('form-grade-semester').required = (type === 'grade');
  document.getElementById('form-grade-credits').required = (type === 'grade');

  // Change active section class
  document.querySelectorAll('.form-dynamic-section').forEach(sec => {
    if (sec.id === `fields-${type}`) {
      sec.classList.add('active');
    } else {
      sec.classList.remove('active');
    }
  });
}

function prefillForm(type, item) {
  // Set Type Switcher value (though hidden, used by submit handler)
  document.getElementById(`type-${type}`).checked = true;
  switchFormFields(type);

  document.getElementById('form-subject').value = item.subject;
  document.getElementById('form-notes').value = item.notes || '';

  if (type === 'exam') {
    document.getElementById('form-exam-date').value = item.date;
    document.getElementById('form-exam-range').value = item.range || '';
    document.getElementById('form-exam-location').value = item.location || '';
  } else if (type === 'assignment') {
    document.getElementById('form-assignment-due').value = item.due;
    document.getElementById('form-assignment-status').value = item.status;
    document.getElementById('form-assignment-details').value = item.details || '';
  } else if (type === 'grade') {
    document.getElementById('form-grade-semester').value = item.semester;
    document.getElementById('form-grade-credits').value = item.credits;
    document.getElementById('form-grade-value').value = item.grade;
    document.getElementById('form-grade-score').value = item.score !== null ? item.score : '';
  }
}

// Handle Add / Edit Submission
function handleFormSubmit(e) {
  e.preventDefault();

  const id = document.getElementById('item-id').value;
  const isEdit = id !== '';
  const type = document.querySelector('input[name="item-type"]:checked').value;

  const subject = document.getElementById('form-subject').value.trim();
  const notes = document.getElementById('form-notes').value.trim();

  let newItem = { id: isEdit ? id : generateId(), subject, notes };

  if (type === 'exam') {
    newItem.date = document.getElementById('form-exam-date').value;
    newItem.range = document.getElementById('form-exam-range').value.trim();
    newItem.location = document.getElementById('form-exam-location').value.trim();

    if (isEdit) {
      const idx = state.exams.findIndex(x => x.id === id);
      if (idx !== -1) state.exams[idx] = newItem;
    } else {
      state.exams.push(newItem);
    }
  } else if (type === 'assignment') {
    newItem.due = document.getElementById('form-assignment-due').value;
    newItem.status = document.getElementById('form-assignment-status').value;
    newItem.details = document.getElementById('form-assignment-details').value.trim();

    if (isEdit) {
      const idx = state.assignments.findIndex(x => x.id === id);
      if (idx !== -1) state.assignments[idx] = newItem;
    } else {
      state.assignments.push(newItem);
    }
  } else if (type === 'grade') {
    newItem.semester = document.getElementById('form-grade-semester').value.trim();
    newItem.credits = parseFloat(document.getElementById('form-grade-credits').value) || 0;
    newItem.grade = document.getElementById('form-grade-value').value;
    
    const scoreVal = document.getElementById('form-grade-score').value;
    newItem.score = scoreVal !== '' ? parseInt(scoreVal, 10) : null;

    if (isEdit) {
      const idx = state.grades.findIndex(x => x.id === id);
      if (idx !== -1) state.grades[idx] = newItem;
    } else {
      state.grades.push(newItem);
    }
  }

  saveState();
  renderAll();
  closeModal();

  // Switch to the relevant tab automatically if adding new item
  if (!isEdit) {
    if (type === 'exam') switchTab('tab-exams');
    else if (type === 'assignment') switchTab('tab-assignments');
    else if (type === 'grade') switchTab('tab-grades');
  }
}

// Delete Item
function deleteItem(type, id) {
  if (!confirm('この項目を削除してもよろしいですか？')) return;

  if (type === 'exam') {
    state.exams = state.exams.filter(x => x.id !== id);
  } else if (type === 'assignment') {
    state.assignments = state.assignments.filter(x => x.id !== id);
  } else if (type === 'grade') {
    state.grades = state.grades.filter(x => x.id !== id);
  }

  saveState();
  renderAll();
}

// Helper: ID generator
function generateId() {
  return '_' + Math.random().toString(36).substr(2, 9);
}

// Helper: Escape HTML strings to prevent XSS
function escapeHtml(unsafe) {
  if (!unsafe) return '';
  return unsafe
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

// Export Data as JSON
function exportData() {
  const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify({
    exams: state.exams,
    assignments: state.assignments,
    grades: state.grades
  }, null, 2));
  
  const downloadAnchor = document.createElement('a');
  downloadAnchor.setAttribute("href", dataStr);
  downloadAnchor.setAttribute("download", `campusflow_backup_${new Date().toISOString().slice(0,10)}.json`);
  document.body.appendChild(downloadAnchor);
  downloadAnchor.click();
  downloadAnchor.remove();
}

// Import Data from JSON
function importData(e) {
  const file = e.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = function(evt) {
    try {
      const data = JSON.parse(evt.target.result);
      
      // Basic validation
      if (Array.isArray(data.exams) && Array.isArray(data.assignments) && Array.isArray(data.grades)) {
        if (confirm('現在のデータを上書きし、読み込んだデータをインポートしますか？')) {
          state.exams = data.exams;
          state.assignments = data.assignments;
          state.grades = data.grades;
          saveState();
          renderAll();
          alert('インポートが完了しました。');
        }
      } else {
        alert('インポートファイルのフォーマットが正しくありません。');
      }
    } catch (err) {
      alert('ファイルの読み込みに失敗しました。正しいJSONファイルかご確認ください。');
    }
  };
  reader.readAsText(file);
}

// Expose openModal/deleteItem to global scope for HTML onclick bindings safely
window.app = {
  openModal,
  deleteItem
};

// Start application
window.addEventListener('DOMContentLoaded', init);
