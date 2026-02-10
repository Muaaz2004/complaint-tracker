const API_URL = 'http://localhost:3000/complaints';

// Helper to get element
const $ = (selector) => document.querySelector(selector);

// State
let complaints = [];

// Initialize
document.addEventListener('DOMContentLoaded', () => {
  const isIdsPage = window.location.pathname.includes('index.html') || window.location.pathname === '/';
  const isAdminPage = window.location.pathname.includes('admin.html');

  if (isIdsPage) {
    initComplaintForm();
  } else if (isAdminPage) {
    initAdminDashboard();
  }

  // Highlight active nav
  const navLinks = document.querySelectorAll('nav a');
  navLinks.forEach(link => {
    if (link.href === window.location.href) {
      link.classList.add('active');
    }
  });
});

// --- User Module ---
function initComplaintForm() {
  const form = $('#complaintForm');
  if (!form) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const title = $('#title').value;
    const description = $('#description').value;
    const submitBtn = form.querySelector('button');

    try {
      submitBtn.textContent = 'Submitting...';
      submitBtn.disabled = true;

      const response = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, description })
      });

      if (response.ok) {
        const data = await response.json();  
        alert(`Complaint submitted successfully! Your Complaint ID is: ${data.id}`);
        form.reset();
      } else {
        alert('Failed to submit complaint. Please try again.');
      }
    } catch (error) {
      console.error('Error:', error);
      alert('An error occurred.');
    } finally {
      submitBtn.textContent = 'Submit Complaint';
      submitBtn.disabled = false;
    }
  });
}

// --- Admin Module ---
function initAdminDashboard() {
  fetchComplaints();

  // Filter logic (optional enhancement)
  const filterSelect = $('#statusFilter');
  if (filterSelect) {
    filterSelect.addEventListener('change', (e) => {
      renderComplaints(e.target.value);
    });
  }
}

async function fetchComplaints() {
  try {
    const response = await fetch(API_URL);
    complaints = await response.json();
    renderComplaints();
  } catch (error) {
    console.error('Error fetching complaints:', error);
    $('.complaints-grid').innerHTML = '<p class="error">Failed to load complaints.</p>';
  }
}

function renderComplaints(filterStatus = 'all') {
  const grid = $('.complaints-grid');
  grid.innerHTML = '';

  const filtered = filterStatus === 'all'
    ? complaints
    : complaints.filter(c => c.status === filterStatus);

  if (filtered.length === 0) {
    grid.innerHTML = '<p style="grid-column: 1/-1; text-align: center; color: var(--text-secondary);">No complaints found.</p>';
    return;
  }

  filtered.forEach(complaint => {
    const card = document.createElement('div');
    card.className = `complaint-card`;
    card.style.borderLeftColor = getStatusColor(complaint.status);

    card.innerHTML = `
            <div class="complaint-header">
                <span class="complaint-id">#${complaint.id}</span>
                <span class="status-badge status-${complaint.status}">${complaint.status}</span>
            </div>
            <div class="complaint-body">
                <h3>${escapeHtml(complaint.title)}</h3>
                <p>${escapeHtml(complaint.description)}</p>
            </div>
            <div class="complaint-actions">
                ${complaint.status === 'pending' ? `
                    <button class="btn-sm btn-resolve" onclick="updateStatus(${complaint.id}, 'resolved')">Resolve</button>
                    <button class="btn-sm btn-reject" onclick="updateStatus(${complaint.id}, 'rejected')">Reject</button>
                ` : ''}
                ${complaint.status === 'resolved' ? `
                    <button class="btn-sm btn-reject" onclick="updateStatus(${complaint.id}, 'rejected')">Re-open (Reject)</button>
                ` : ''}
                <button class="btn-sm btn-delete" onclick="deleteComplaint(${complaint.id})">Delete</button>
            </div>
        `;
    grid.appendChild(card);
  });
}

// Expose these to window for onclick handlers
window.updateStatus = async (id, status) => {
  try {
    const response = await fetch(`${API_URL}/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status })
    });

    if (response.ok) {
      fetchComplaints(); // Refresh list
    } else {
      alert('Failed to update status');
    }
  } catch (error) {
    console.error('Error:', error);
  }
};

window.deleteComplaint = async (id) => {
  if (!confirm('Are you sure you want to delete this complaint?')) return;

  try {
    const response = await fetch(`${API_URL}/${id}`, {
      method: 'DELETE'
    });

    if (response.ok) {
      fetchComplaints(); // Refresh list
    } else {
      alert('Failed to delete complaint');
    }
  } catch (error) {
    console.error('Error:', error);
  }
};

function getStatusColor(status) {
  switch (status) {
    case 'resolved': return 'var(--success-color)';
    case 'rejected': return 'var(--error-color)';
    default: return 'var(--pending-color)';
  }
}

function escapeHtml(text) {
  if (!text) return '';
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}
