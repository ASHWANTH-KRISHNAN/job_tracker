const API_URL = "http://127.0.0.1:5000/api";

// --- Navigation ---
function showSection(sectionId) {
  document
    .querySelectorAll(".section-view")
    .forEach((el) => el.classList.add("d-none"));
  document.getElementById(sectionId).classList.remove("d-none");

  // Update Active Nav Link
  document
    .querySelectorAll(".nav-link")
    .forEach((el) => el.classList.remove("active"));
  event.target.classList.add("active"); // Note: 'event' usage might be tricky if not passed, but works in onclick

  if (sectionId === "dashboard") loadJobs();
}

// --- Job Tracker ---
async function loadJobs() {
  const list = document.getElementById("job-list");
  list.innerHTML =
    '<div class="text-center"><div class="spinner-border text-primary"></div></div>';

  try {
    const res = await fetch(`${API_URL}/jobs`);
    const jobs = await res.json();

    list.innerHTML = "";
    if (jobs.length === 0) {
      list.innerHTML =
        '<div class="col-12 text-center text-muted">No jobs tracked yet. Add one!</div>';
      return;
    }

    jobs.forEach((job) => {
      const card = `
            <div class="col-md-4 mb-4">
                <div class="card glass-card job-card h-100 p-3">
                    <div class="d-flex justify-content-between">
                        <h5 class="fw-bold">${job.company}</h5>
                        <span class="badge bg-${getStatusColor(job.status)}">${job.status}</span>
                    </div>
                    <p class="text-primary">${job.role}</p>
                    <small class="text-muted mb-3"><i class="bi bi-calendar"></i> ${job.date_applied}</small>
                    <div class="mt-auto pt-3 border-top border-secondary d-flex justify-content-between">
                        <button class="btn btn-sm btn-outline-danger" onclick="deleteJob(${job.id})"><i class="bi bi-trash"></i></button>
                        <select class="form-select form-select-sm w-auto" onchange="updateStatus(${job.id}, this.value)">
                            <option value="Applied" ${job.status === "Applied" ? "selected" : ""}>Applied</option>
                            <option value="Interviewing" ${job.status === "Interviewing" ? "selected" : ""}>Interviewing</option>
                            <option value="Offer" ${job.status === "Offer" ? "selected" : ""}>Offer</option>
                            <option value="Rejected" ${job.status === "Rejected" ? "selected" : ""}>Rejected</option>
                        </select>
                    </div>
                </div>
            </div>`;
      list.innerHTML += card;
    });
  } catch (e) {
    list.innerHTML =
      '<div class="text-danger text-center">Failed to load jobs</div>';
    console.error(e);
  }
}

function getStatusColor(status) {
  if (status === "Offer") return "success";
  if (status === "Rejected") return "danger";
  if (status === "Interviewing") return "warning";
  return "info";
}

async function addJob() {
  const company = document.getElementById("jobCompany").value;
  const role = document.getElementById("jobRole").value;
  const status = document.getElementById("jobStatus").value;

  if (!company || !role) return alert("Please fill required fields");

  await fetch(`${API_URL}/jobs`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ company, role, status }),
  });

  // Close Modal (Using Bootstrap 5 JS API)
  const modalEl = document.getElementById("addJobModal");
  const modal = bootstrap.Modal.getInstance(modalEl);
  modal.hide();

  // Clear inputs
  document.getElementById("jobCompany").value = "";
  document.getElementById("jobRole").value = "";

  loadJobs();
}

async function deleteJob(id) {
  if (!confirm("Are you sure?")) return;
  await fetch(`${API_URL}/jobs/${id}`, { method: "DELETE" });
  loadJobs();
}

async function updateStatus(id, newStatus) {
  await fetch(`${API_URL}/jobs/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ status: newStatus }),
  });
  loadJobs(); // Refresh to update badge color
}

// --- Resume Analyzer ---
async function analyzeResume() {
  const fileInput = document.getElementById("resumeInput");
  if (!fileInput.files[0]) return alert("Please select a file first");

  const btn = event.target;
  btn.innerHTML =
    '<span class="spinner-border spinner-border-sm"></span> Analyzing...';
  btn.disabled = true;

  const formData = new FormData();
  formData.append("resume", fileInput.files[0]);

  try {
    const res = await fetch(`${API_URL}/analyze-resume`, {
      method: "POST",
      body: formData, // No Content-Type header needed for FormData
    });
    const data = await res.json();

    const resultDiv = document.getElementById("analysis-result");
    resultDiv.classList.remove("d-none");
    resultDiv.innerHTML = renderAnalysisResult(data);
  } catch (e) {
    alert("Analysis failed. See console.");
    console.error(e);
  } finally {
    btn.innerHTML = "Analyze Now";
    btn.disabled = false;
  }
}

function renderAnalysisResult(data) {
  if (data.error) return `<div class="alert alert-danger">${data.error}</div>`;

  return `
    <div class="card glass-card p-4">
        <div class="row align-items-center mb-4">
            <div class="col-md-3 text-center">
                <div class="display-1 fw-bold ${data.score > 70 ? "text-success" : "text-warning"}">${data.score}</div>
                <div class="text-muted">ATS Score</div>
            </div>
            <div class="col-md-9">
                <h5>Summary</h5>
                <p>${data.summary}</p>
            </div>
        </div>
        <div class="row">
            <div class="col-md-6">
                <h5 class="text-success"><i class="bi bi-check-circle"></i> Strengths</h5>
                <ul class="list-group list-group-flush bg-transparent">
                    ${data.strengths.map((s) => `<li class="list-group-item bg-transparent text-light border-secondary">• ${s}</li>`).join("")}
                </ul>
            </div>
            <div class="col-md-6">
                <h5 class="text-danger"><i class="bi bi-exclamation-circle"></i> Improvements</h5>
                <ul class="list-group list-group-flush bg-transparent">
                    ${data.weaknesses.map((w) => `<li class="list-group-item bg-transparent text-light border-secondary">• ${w}</li>`).join("")}
                </ul>
            </div>
        </div>
    </div>`;
}

// --- Job Matcher ---
async function matchJob() {
  const resumeText = document.getElementById("matcherResume").value;
  const jobDesc = document.getElementById("matcherJob").value;

  if (!resumeText || !jobDesc) return alert("Please fill both text areas");

  const resultDiv = document.getElementById("match-result");
  resultDiv.innerHTML = '<div class="text-center text-info">Comparing...</div>';

  try {
    const res = await fetch(`${API_URL}/match-job`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        resume_text: resumeText,
        job_description: jobDesc,
      }),
    });
    const data = await res.json();

    resultDiv.innerHTML = `
        <div class="card glass-card p-4">
            <h3 class="mb-3">Match Score: <span class="text-primary">${data.match_percentage}%</span></h3>
            <p><strong>Conclusion:</strong> ${data.conclusion}</p>
            <p><strong>Missing Keywords:</strong> ${data.missing_keywords.join(", ")}</p>
            <div class="mt-3">
                <strong><i class="bi bi-lightbulb"></i> Tips to Improve:</strong>
                <ul>${data.improvement_tips.map((t) => `<li>${t}</li>`).join("")}</ul>
            </div>
        </div>`;
  } catch (e) {
    resultDiv.innerHTML = "Error matching job";
  }
}

// --- Mock Test ---
async function startMockTest() {
  const jobDesc = document.getElementById("testJobDesc").value;
  if (!jobDesc) return alert("Enter Job Description");

  const testContainer = document.getElementById("test-interface");
  testContainer.classList.remove("d-none");
  testContainer.innerHTML =
    '<div class="text-center my-5"><div class="spinner-border text-warning"></div><p>Generating tailored questions...</p></div>';
  document.getElementById("test-setup").classList.add("d-none");

  try {
    const res = await fetch(`${API_URL}/generate-mock-test`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ job_description: jobDesc }),
    });
    const data = await res.json();

    let html = '<div class="row">';
    data.questions.forEach((q, index) => {
      html += `
            <div class="col-12 mb-4">
                <div class="card glass-card p-4">
                    <h5>Q${index + 1}: ${q.question}</h5>
                    <textarea class="form-control mt-3" rows="3" placeholder="Type your answer..."></textarea>
                    <button class="btn btn-sm btn-outline-success mt-2" onclick="this.nextElementSibling.classList.toggle('d-none')">Show Suggested Answer</button>
                    <div class="alert alert-dark mt-2 d-none">
                       (This would be feedback from AI in a full version) - For now, try to answer using STAR method.
                    </div>
                </div>
            </div>`;
    });
    html +=
      '<div class="col-12 text-center"><button class="btn btn-secondary" onclick="resetTest()">Start Over</button></div></div>';

    testContainer.innerHTML = html;
  } catch (e) {
    testContainer.innerHTML = "Error generating test.";
  }
}

function resetTest() {
  document.getElementById("test-interface").classList.add("d-none");
  document.getElementById("test-setup").classList.remove("d-none");
}

// Init
document.addEventListener("DOMContentLoaded", loadJobs);
