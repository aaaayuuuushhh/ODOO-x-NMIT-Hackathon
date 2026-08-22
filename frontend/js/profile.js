/**
 * DAYFLOW HRMS — Employee Profile Module Controller
 */

let selectedAvatarDataUrl = null;

document.addEventListener("DOMContentLoaded", () => {
  initProfilePage();
});

async function initProfilePage() {
  const nameEl = document.getElementById("header-page-title");
  if (nameEl) nameEl.textContent = "My Profile & Details";

  await loadProfileData();
  setupProfileForm();
  setupAvatarModal();
}

async function loadProfileData() {
  const res = await EmployeeAPI.getProfile();
  const emp = res.data;

  // Personal Header
  const avatarImg = document.getElementById("prof-avatar-img");
  const nameEl = document.getElementById("prof-emp-name");
  const desigEl = document.getElementById("prof-emp-desig");
  const idBadge = document.getElementById("prof-emp-id-badge");

  if (avatarImg) avatarImg.src = emp.profilePicture;
  if (nameEl) nameEl.textContent = emp.name;
  if (desigEl) desigEl.textContent = emp.designation;
  if (idBadge) idBadge.textContent = emp.id;

  // Personal Editable Form Fields
  const nameInput = document.getElementById("prof-input-name");
  const emailInput = document.getElementById("prof-input-email");
  const phoneInput = document.getElementById("prof-input-phone");
  const addressInput = document.getElementById("prof-input-address");

  if (nameInput) nameInput.value = emp.name;
  if (emailInput) emailInput.value = emp.email;
  if (phoneInput) phoneInput.value = emp.phone;
  if (addressInput) addressInput.value = emp.address;

  // Job Read-Only Details
  const empIdEl = document.getElementById("prof-job-id");
  const deptEl = document.getElementById("prof-job-dept");
  const desigJobEl = document.getElementById("prof-job-designation");
  const joinDateEl = document.getElementById("prof-job-joining");
  const typeEl = document.getElementById("prof-job-type");
  const managerEl = document.getElementById("prof-job-manager");

  if (empIdEl) empIdEl.textContent = emp.id;
  if (deptEl) deptEl.textContent = emp.department;
  if (desigJobEl) desigJobEl.textContent = emp.designation;
  if (joinDateEl) joinDateEl.textContent = emp.joiningDate;
  if (typeEl) typeEl.textContent = emp.employmentType;
  if (managerEl) managerEl.textContent = emp.reportingManager;

  // Salary Structure (Read-Only)
  const basicEl = document.getElementById("prof-salary-basic");
  const hraEl = document.getElementById("prof-salary-hra");
  const specEl = document.getElementById("prof-salary-special");
  const convEl = document.getElementById("prof-salary-conv");
  const pfEl = document.getElementById("prof-salary-pf");
  const taxEl = document.getElementById("prof-salary-tax");
  const grossEl = document.getElementById("prof-salary-gross");
  const netEl = document.getElementById("prof-salary-net");

  const sal = emp.salaryStructure;
  if (sal) {
    if (basicEl) basicEl.textContent = `₹ ${sal.basicSalary.toLocaleString()}`;
    if (hraEl) hraEl.textContent = `₹ ${sal.hra.toLocaleString()}`;
    if (specEl) specEl.textContent = `₹ ${sal.specialAllowance.toLocaleString()}`;
    if (convEl) convEl.textContent = `₹ ${sal.conveyanceAllowance.toLocaleString()}`;
    if (pfEl) pfEl.textContent = `- ₹ ${sal.pfDeduction.toLocaleString()}`;
    if (taxEl) taxEl.textContent = `- ₹ ${sal.taxDeduction.toLocaleString()}`;
    if (grossEl) grossEl.textContent = `₹ ${sal.grossSalary.toLocaleString()}`;
    if (netEl) netEl.textContent = `₹ ${sal.netSalary.toLocaleString()}`;
  }

  // Documents List
  renderDocumentsList(emp.documents);
}

function renderDocumentsList(docs) {
  const tbody = document.getElementById("prof-docs-tbody");
  if (!tbody) return;

  if (!docs || docs.length === 0) {
    tbody.innerHTML = `<tr><td colspan="5" class="py-6 text-center text-xs text-slate-400">No HR documents found.</td></tr>`;
    return;
  }

  tbody.innerHTML = docs.map(doc => `
    <tr class="border-b border-slate-100 text-xs hover:bg-slate-50 transition-colors">
      <td class="py-3.5 px-4 font-bold text-slate-900 flex items-center gap-2">
        <svg class="w-4 h-4 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z"/></svg>
        <span>${doc.name}</span>
      </td>
      <td class="py-3.5 px-4 font-semibold text-slate-600">${doc.type}</td>
      <td class="py-3.5 px-4 text-slate-500">${doc.uploadDate}</td>
      <td class="py-3.5 px-4"><span class="badge-approved">${doc.status}</span></td>
      <td class="py-3.5 px-4">
        <div class="flex items-center gap-2">
          <button onclick="previewDocument('${doc.name}', '${doc.type}')" class="px-2.5 py-1 rounded-lg bg-indigo-50 text-indigo-600 font-bold hover:bg-indigo-600 hover:text-white transition-all text-[11px]">View</button>
          <button onclick="showToast('Downloading ${doc.name}...', 'success', 'Download Started')" class="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 font-bold hover:bg-slate-200 transition-all text-[11px]">Download</button>
        </div>
      </td>
    </tr>
  `).join('');
}

function setupProfileForm() {
  const form = document.getElementById("prof-personal-form");
  if (!form) return;

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const phone = document.getElementById("prof-input-phone").value.trim();
    const address = document.getElementById("prof-input-address").value.trim();

    try {
      await EmployeeAPI.updateProfile({ phone, address });
      showToast("Personal contact & address details updated successfully!", "success", "Profile Saved");
      await loadProfileData();
    } catch (err) {
      showToast(err.message || "Failed to update profile", "error");
    }
  });
}

function setupAvatarModal() {
  const fileInput = document.getElementById("prof-avatar-file-input");
  const modalPreview = document.getElementById("prof-avatar-modal-preview");

  if (fileInput) {
    fileInput.addEventListener("change", (e) => {
      const file = e.target.files[0];
      if (file) {
        if (!file.type.startsWith("image/")) {
          showToast("Please select a valid image file.", "error");
          return;
        }
        const reader = new FileReader();
        reader.onload = (evt) => {
          selectedAvatarDataUrl = evt.target.result;
          if (modalPreview) modalPreview.src = selectedAvatarDataUrl;
        };
        reader.readAsDataURL(file);
      }
    });
  }
}

function openAvatarModal() {
  const modal = document.getElementById("avatar-upload-modal");
  const state = DayflowStore.loadState();
  const currentPic = (state.currentEmployee && state.currentEmployee.profilePicture) || (state.employees && state.employees[0] && state.employees[0].profilePicture) || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80";
  const modalPreview = document.getElementById("prof-avatar-modal-preview");

  selectedAvatarDataUrl = currentPic;
  if (modalPreview) modalPreview.src = currentPic;

  if (modal) modal.classList.remove("hidden");
}

function closeAvatarModal() {
  const modal = document.getElementById("avatar-upload-modal");
  if (modal) modal.classList.add("hidden");
}

async function saveAvatarUpload() {
  if (!selectedAvatarDataUrl) {
    showToast("No image selected.", "error");
    return;
  }
  try {
    await EmployeeAPI.updateAvatar(selectedAvatarDataUrl);
    showToast("Profile picture updated successfully!", "success", "Avatar Saved");
    closeAvatarModal();
    await loadProfileData();
    window.location.reload(); // Refresh layout header avatar
  } catch (err) {
    showToast("Failed to save avatar", "error");
  }
}

function previewDocument(docName, docType) {
  showToast(`Opening preview for ${docName} (${docType})...`, "info", "Document Preview");
}

window.openAvatarModal = openAvatarModal;
window.closeAvatarModal = closeAvatarModal;
window.saveAvatarUpload = saveAvatarUpload;
window.previewDocument = previewDocument;
