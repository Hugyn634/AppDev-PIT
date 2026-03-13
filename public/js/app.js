// public/js/app.js
// IT323 Student Record Management System – Frontend Logic

'use strict';

// ─── State ────────────────────────────────────────────────────
let allStudents   = [];       // cache of all fetched students
let deleteTarget  = null;     // ID of student pending deletion
let isEditMode    = false;

// ─── DOM References ───────────────────────────────────────────
const tbody         = document.getElementById('student-tbody');
const noResults     = document.getElementById('no-results');
const totalCount    = document.getElementById('total-count');
const statTotal     = document.getElementById('stat-total');
const statCourses   = document.getElementById('stat-courses');
const searchInput   = document.getElementById('search-input');
const clearSearch   = document.getElementById('clear-search');
const filterCourse  = document.getElementById('filter-course');
const formTitle     = document.getElementById('form-title');
const formSubtitle  = document.getElementById('form-subtitle');
const btnText       = document.getElementById('btn-text');
const cancelBtn     = document.getElementById('cancel-btn');
const formMessage   = document.getElementById('form-message');
const editIdInput   = document.getElementById('edit-id');

// ─── 1. FETCH ALL STUDENTS ────────────────────────────────────
async function fetchStudents() {
  showTableLoading();
  try {
    const response = await fetch('/api/students');
    if (!response.ok) throw new Error(`HTTP error: ${response.status}`);
    const data = await response.json();

    allStudents = data.data || [];
    displayStudents(allStudents);
    updateStats(allStudents);
  } catch (err) {
    console.error('Fetch error:', err);
    showTableError('Failed to load students. Make sure the server is running.');
  }
}

// ─── Display Students in Table ────────────────────────────────
function displayStudents(students) {
  tbody.innerHTML = '';

  if (!students || students.length === 0) {
    noResults.style.display = 'block';
    document.querySelector('.table-wrap').style.display = 'none';
    return;
  }

  noResults.style.display = 'none';
  document.querySelector('.table-wrap').style.display = 'block';

  students.forEach((s, index) => {
    const row = document.createElement('tr');
    row.classList.add('row-enter');
    row.style.animationDelay = `${index * 0.03}s`;
    row.dataset.id = s.id;

    const courseClass = ['BSIT','BSCS','BSME','BSDS','BSCE'].includes(s.course)
      ? `course-${s.course}` : 'course-OTHER';

    const date = new Date(s.created_at);
    const dateStr = date.toLocaleDateString('en-PH', {
      month: 'short', day: 'numeric', year: 'numeric'
    });

    const yearLabel = ['1st','2nd','3rd','4th','5th','6th'];
    const yearText  = yearLabel[s.year_level - 1] || s.year_level;

    row.innerHTML = `
      <td class="row-num">${index + 1}</td>
      <td><span class="student-num">${escapeHtml(s.student_number)}</span></td>
      <td class="student-name">${escapeHtml(s.last_name)}, ${escapeHtml(s.first_name)}</td>
      <td><span class="course-badge ${courseClass}">${escapeHtml(s.course)}</span></td>
      <td class="year-badge">${yearText}</td>
      <td class="date-cell">${dateStr}</td>
      <td>
        <div class="action-btns">
          <button class="btn-edit"   data-id="${s.id}">✏️ Edit</button>
          <button class="btn-delete" data-id="${s.id}">🗑️ Delete</button>
        </div>
      </td>
    `;
    tbody.appendChild(row);
  });
}

// ─── Update Header Stats ──────────────────────────────────────
function updateStats(students) {
  const count   = students.length;
  const courses = new Set(students.map(s => s.course)).size;

  totalCount.textContent  = count;
  statTotal.textContent   = count;
  statCourses.textContent = courses;
}

// ─── 2. FORM SUBMISSION ───────────────────────────────────────
async function handleSubmit() {
  hideFormMessage();

  const studentNumber = document.getElementById('student_number').value.trim();
  const firstName     = document.getElementById('first_name').value.trim();
  const lastName      = document.getElementById('last_name').value.trim();
  const course        = document.getElementById('course').value;
  const yearLevel     = document.getElementById('year_level').value;
  const editId        = editIdInput.value;

  // Client-side validation
  if (!studentNumber || !firstName || !lastName || !course || !yearLevel) {
    showFormMessage('Please fill in all required fields.', 'error');
    return;
  }

  const payload = { student_number: studentNumber, first_name: firstName,
                    last_name: lastName, course, year_level: parseInt(yearLevel) };

  const url    = isEditMode ? `/api/students/${editId}` : '/api/students';
  const method = isEditMode ? 'PUT' : 'POST';

  try {
    const response = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    const result = await response.json();

    if (!response.ok) {
      const errMsg = result.errors ? result.errors.join(', ') : result.message;
      showFormMessage(errMsg, 'error');
      return;
    }

    const action = isEditMode ? 'updated' : 'added';
    showToast(`✅ Student ${action} successfully!`, 'success');
    resetForm();
    await fetchStudents();

  } catch (err) {
    console.error('Submit error:', err);
    showFormMessage('Network error. Check server connection.', 'error');
  }
}

// ─── 3. EVENT DELEGATION for Edit & Delete ────────────────────
// Single listener on tbody for both buttons
tbody.addEventListener('click', (e) => {
  const editBtn   = e.target.closest('.btn-edit');
  const deleteBtn = e.target.closest('.btn-delete');

  if (editBtn)   handleEdit(editBtn.dataset.id);
  if (deleteBtn) openDeleteModal(deleteBtn.dataset.id);
});

// ─── 4. EDIT – Populate form ──────────────────────────────────
async function handleEdit(id) {
  try {
    const response = await fetch(`/api/students/${id}`);
    const result   = await response.json();
    if (!result.success) { showToast('Could not load student.', 'error'); return; }

    const s = result.data;
    document.getElementById('student_number').value = s.student_number;
    document.getElementById('first_name').value     = s.first_name;
    document.getElementById('last_name').value      = s.last_name;
    document.getElementById('course').value         = s.course;
    document.getElementById('year_level').value     = s.year_level;
    editIdInput.value = s.id;

    isEditMode = true;
    formTitle.textContent    = 'Edit Student Record';
    formSubtitle.textContent = `Editing: ${s.first_name} ${s.last_name}`;
    btnText.textContent      = 'Update Student';
    cancelBtn.style.display  = 'inline-flex';

    // Scroll to form
    document.getElementById('form-section').scrollIntoView({ behavior: 'smooth', block: 'start' });

  } catch (err) {
    console.error('Edit error:', err);
    showToast('Failed to load student for editing.', 'error');
  }
}

function cancelEdit() {
  resetForm();
  showToast('Edit cancelled.', 'info');
}

function resetForm() {
  document.getElementById('student_number').value = '';
  document.getElementById('first_name').value     = '';
  document.getElementById('last_name').value      = '';
  document.getElementById('course').value         = '';
  document.getElementById('year_level').value     = '';
  editIdInput.value = '';

  isEditMode = false;
  formTitle.textContent    = 'Add New Student';
  formSubtitle.textContent = 'Fill in all required fields below';
  btnText.textContent      = 'Add Student';
  cancelBtn.style.display  = 'none';
  hideFormMessage();
}

// ─── 5. DELETE with Confirmation Modal ───────────────────────
function openDeleteModal(id) {
  const student = allStudents.find(s => s.id == id);
  const name    = student ? `${student.first_name} ${student.last_name}` : 'this student';

  document.getElementById('modal-msg').textContent =
    `Are you sure you want to delete "${name}"? This action cannot be undone.`;

  deleteTarget = id;
  document.getElementById('modal-overlay').style.display = 'flex';
}

function closeModal() {
  document.getElementById('modal-overlay').style.display = 'none';
  deleteTarget = null;
}

async function confirmDelete() {
  if (!deleteTarget) return;
  const idToDelete = deleteTarget; // Store the ID before closing modal
  closeModal();

  try {
    const response = await fetch(`/api/students/${idToDelete}`, { method: 'DELETE' });
    const result   = await response.json();

    if (!response.ok) { showToast(result.message || 'Delete failed.', 'error'); return; }

    showToast('🗑️ Student deleted successfully.', 'success');
    await fetchStudents();

  } catch (err) {
    console.error('Delete error:', err);
    showToast('Network error during delete.', 'error');
  }
}

// ─── 6. SEARCH ───────────────────────────────────────────────
let searchTimer = null;

searchInput.addEventListener('input', () => {
  const val = searchInput.value.trim();
  clearSearch.style.display = val ? 'block' : 'none';

  clearTimeout(searchTimer);
  searchTimer = setTimeout(() => {
    if (val === '') {
      // Reset: show cached or re-apply course filter
      filterByCourse();
    } else {
      searchStudents(val);
    }
  }, 320);
});

async function searchStudents(keyword) {
  try {
    const response = await fetch(`/api/students/search/${encodeURIComponent(keyword)}`);
    const data     = await response.json();
    const results  = data.data || [];

    // If course filter is active, additionally filter results
    const course = filterCourse.value;
    const filtered = course ? results.filter(s => s.course === course) : results;

    displayStudents(filtered);
    updateStats(filtered);

  } catch (err) {
    console.error('Search error:', err);
  }
}

function clearSearchInput() {
  searchInput.value = '';
  clearSearch.style.display = 'none';
  filterByCourse();
}

// ─── COURSE FILTER ────────────────────────────────────────────
function filterByCourse() {
  const course  = filterCourse.value;
  const keyword = searchInput.value.trim();

  let results = allStudents;

  if (keyword) {
    const kw = keyword.toLowerCase();
    results = results.filter(s =>
      s.last_name.toLowerCase().includes(kw)    ||
      s.first_name.toLowerCase().includes(kw)   ||
      s.student_number.toLowerCase().includes(kw)
    );
  }

  if (course) {
    results = results.filter(s => s.course === course);
  }

  displayStudents(results);
  updateStats(results);
}

// ─── UI Helpers ───────────────────────────────────────────────
function showTableLoading() {
  document.querySelector('.table-wrap').style.display = 'block';
  noResults.style.display = 'none';
  tbody.innerHTML = `
    <tr class="loading-row">
      <td colspan="7">
        <div class="loading-indicator">
          <div class="spinner"></div>
          <span>Loading students...</span>
        </div>
      </td>
    </tr>`;
}

function showTableError(msg) {
  tbody.innerHTML = `
    <tr class="loading-row">
      <td colspan="7" style="color: var(--clr-red); text-align:center; padding:48px;">
        ⚠️ ${msg}
      </td>
    </tr>`;
}

function showFormMessage(msg, type) {
  formMessage.textContent  = msg;
  formMessage.className    = `form-message ${type}`;
  formMessage.style.display = 'block';
}

function hideFormMessage() {
  formMessage.style.display = 'none';
}

function showToast(msg, type = 'info') {
  const toast = document.getElementById('toast');
  toast.textContent  = msg;
  toast.className    = `toast toast-${type} show`;
  clearTimeout(toast._timer);
  toast._timer = setTimeout(() => toast.classList.remove('show'), 3000);
}

function escapeHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// ─── Close modal on Escape key ────────────────────────────────
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeModal();
});

// ─── Init ─────────────────────────────────────────────────────
fetchStudents();
