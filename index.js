// Data structure to store projects
let projects = [];
let editIndex = null;

// Function to calculate duration between two dates
function calculateDuration(startDate, endDate) {
  const start = new Date(startDate);
  const end = new Date(endDate);
  const diffTime = Math.abs(end - start);
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

  if (diffDays < 30) {
    return `${diffDays} hari`;
  } else if (diffDays < 365) {
    const months = Math.floor(diffDays / 30);
    return `${months} bulan`;
  } else {
    const years = Math.floor(diffDays / 365);
    const remainingMonths = Math.floor((diffDays % 365) / 30);
    return `${years} tahun ${
      remainingMonths > 0 ? remainingMonths + " bulan" : ""
    }`;
  }
}

// Function to render projects
function renderProjects() {
  const projectsList = document.getElementById("projectsList");
  projectsList.innerHTML = "";

  if (projects.length === 0) {
    projectsList.innerHTML = `
                    <div class="col-12 text-center">
                        <p class="text-muted">Belum ada project yang ditambahkan.</p>
                    </div>
                `;
    return;
  }

  projects.forEach((project, index) => {
    const duration = calculateDuration(project.start, project.end);

    // Create technologies badges
    const techBadges = project.techs
      .map(
        (tech) => `<span class="badge bg-secondary tech-badge">${tech}</span>`
      )
      .join("");

    projectsList.innerHTML += `
                    <div class="col-md-4">
                        <div class="card project-card shadow-sm">
                            <img src="${
                              project.img ||
                              "https://via.placeholder.com/300x200?text=No+Image"
                            }" 
                                 class="card-img-top" alt="Project Image" style="height: 200px; object-fit: cover;" />
                            <div class="card-body">
                                <h5 class="card-title">${project.name}</h5>
                                <p class="card-text text-muted small">Durasi: ${duration}</p>
                                <p class="card-text">${project.desc}</p>
                                <div class="mb-2">${techBadges}</div>
                                <div class="d-flex justify-content-between">
                                    <button class="btn btn-warning btn-sm" onclick="editProject(${index})">Edit</button>
                                    <button class="btn btn-danger btn-sm" onclick="deleteProject(${index})">Delete</button>
                                </div>
                            </div>
                        </div>
                    </div>
                `;
  });
}

// Function to validate form
function validateForm() {
  let isValid = true;

  // Reset all alerts
  document.querySelectorAll(".alert").forEach((alert) => {
    alert.style.display = "none";
  });

  // Validate project name
  const projectName = document.getElementById("projectName").value;
  if (!projectName.trim()) {
    document.getElementById("nameAlert").style.display = "block";
    isValid = false;
  }

  // Validate dates
  const startDate = document.getElementById("startDate").value;
  const endDate = document.getElementById("endDate").value;

  if (!startDate) {
    document.getElementById("startDateAlert").style.display = "block";
    isValid = false;
  }

  if (!endDate) {
    document.getElementById("endDateAlert").style.display = "block";
    isValid = false;
  }

  if (startDate && endDate && new Date(startDate) > new Date(endDate)) {
    document.getElementById("dateValidationAlert").style.display = "block";
    isValid = false;
  }

  // Validate description
  const description = document.getElementById("description").value;
  if (!description.trim()) {
    document.getElementById("descAlert").style.display = "block";
    isValid = false;
  }

  // Validate technologies
  const techs = Array.from(
    document.querySelectorAll("input[name='tech']:checked")
  );
  if (techs.length === 0) {
    document.getElementById("techAlert").style.display = "block";
    isValid = false;
  }

  return isValid;
}

// Function to handle form submission
document.getElementById("projectForm").addEventListener("submit", function (e) {
  e.preventDefault();

  console.log("Form submission triggered"); // Debug log

  if (!validateForm()) {
    console.log("Form validation failed"); // Debug log
    return;
  }

  console.log("Form validation passed"); // Debug log

  const name = document.getElementById("projectName").value;
  const start = document.getElementById("startDate").value;
  const end = document.getElementById("endDate").value;
  const desc = document.getElementById("description").value;
  const fileInput = document.getElementById("projectImg");
  const file = fileInput.files[0];

  // Get selected technologies
  const techs = Array.from(
    document.querySelectorAll("input[name='tech']:checked")
  ).map((cb) => cb.value);

  // Handle image upload
  if (file) {
    const reader = new FileReader();
    reader.onload = function (e) {
      const imgBase64 = e.target.result;

      const project = {
        name,
        start,
        end,
        desc,
        techs,
        img: imgBase64,
      };

      if (editIndex === null) {
        projects.push(project);
        console.log("New project added:", project); // Debug log
      } else {
        projects[editIndex] = project;
        editIndex = null;
        console.log("Project updated:", project); // Debug log
      }

      // Reset form
      document.getElementById("projectForm").reset();
      renderProjects();

      // Show success message
      alert(
        "Project berhasil " +
          (editIndex === null ? "ditambahkan" : "diperbarui") +
          "!"
      );
    };
    reader.readAsDataURL(file);
  } else {
    // If no image is uploaded
    const project = {
      name,
      start,
      end,
      desc,
      techs,
      img: null,
    };

    if (editIndex === null) {
      projects.push(project);
      console.log("New project added (no image):", project); // Debug log
    } else {
      projects[editIndex] = project;
      editIndex = null;
      console.log("Project updated (no image):", project); // Debug log
    }

    // Reset form
    this.reset();
    renderProjects();

    // Show success message
    alert(
      "Project berhasil " +
        (editIndex === null ? "ditambahkan" : "diperbarui") +
        "!"
    );
  }
});

// Function to edit project
function editProject(index) {
  const project = projects[index];

  // Fill form with project data
  document.getElementById("projectName").value = project.name;
  document.getElementById("startDate").value = project.start;
  document.getElementById("endDate").value = project.end;
  document.getElementById("description").value = project.desc;

  // Check the technologies checkboxes
  document.querySelectorAll("input[name='tech']").forEach((checkbox) => {
    checkbox.checked = project.techs.includes(checkbox.value);
  });

  // Set edit index
  editIndex = index;

  // Change submit button text
  document.querySelector(".btn-submit").textContent = "Update Project";

  // Scroll to form
  document
    .querySelector(".form-section")
    .scrollIntoView({ behavior: "smooth" });
}

// Function to delete project
function deleteProject(index) {
  if (confirm("Apakah Anda yakin ingin menghapus project ini?")) {
    projects.splice(index, 1);
    renderProjects();
    alert("Project berhasil dihapus!");
  }
}

// Initialize by rendering any existing projects
renderProjects();
