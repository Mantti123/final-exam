console.log("index.js loaded");
let selectedCustomerId = null;

async function loadCustomers() {
  const container = document.getElementById("customer-list");

  try {
    const res = await fetch("/api/persons");

    if (!res.ok) {
      throw new Error("Failed to fetch data");
    }

    const data = await res.json();
    container.innerHTML = "";

    if (data.length === 0) {
      container.innerHTML = "<p>No customers found.</p>";
      return;
    }

    data.forEach(person => {
      const div = document.createElement("div");
      div.className = "customer-card";

      div.innerHTML = `
        <strong>${person.first_name} ${person.last_name}</strong><br>
        Email: ${person.email}<br>
        Phone: ${person.phone || "-"}
      `;

      div.addEventListener("click", () => {
        fillForm(person);
      });

      container.appendChild(div);
    });

  } catch (err) {
    console.error(err);
    container.innerHTML = "<p style='color:red;'>Error loading data</p>";
  }
}

// SELECT
function fillForm(person) {
  selectedCustomerId = person.id;

  document.getElementById("firstName").value = person.first_name ?? "";
  document.getElementById("lastName").value  = person.last_name ?? "";
  document.getElementById("email").value     = person.email ?? "";
  document.getElementById("phone").value     = person.phone ?? "";

  const bd = person.birth_date ? String(person.birth_date).slice(0, 10) : "";
  document.getElementById("birthDate").value = bd;
}

function setupCustomerForm() {
  const form = document.getElementById("customerForm");
  if (!form) return;

  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const payload = {
      first_name: document.getElementById("firstName").value.trim(),
      last_name:  document.getElementById("lastName").value.trim(),
      email:      document.getElementById("email").value.trim(),
      phone:      document.getElementById("phone").value.trim() || null,
      birth_date: document.getElementById("birthDate").value || null,
    };

    try {
      const res = await fetch("/api/persons", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const msg = await res.text();
        throw new Error(msg || "Failed to create customer");
      }

      form.reset();
      selectedCustomerId = null;
      await loadCustomers();

    } catch (err) {
      console.error("Create customer error:", err);
      alert("Asiakkaan lisäys epäonnistui: " + err.message);
    }
  });
}

function setUpdateButton() {
  const UD_button = document.getElementById("UD_button");
  if (!UD_button) return;

  UD_button.addEventListener("click", async () => {
    if (!selectedCustomerId) {
      alert("Valitse ensin asiakas listasta, jotta voit päivittää tietoja.");
      return;
    }

    const payload = {
      first_name: document.getElementById("firstName").value.trim(),
      last_name:  document.getElementById("lastName").value.trim(),
      email:      document.getElementById("email").value.trim(),
      phone:      document.getElementById("phone").value.trim() || null,
      birth_date: document.getElementById("birthDate").value || null,
    };

    try {
      const res = await fetch(`/api/persons/${selectedCustomerId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const msg = await res.text();
        throw new Error(msg || "Failed to update customer");
      }

      await loadCustomers();
      alert("Asiakas päivitetty!");

    } catch (err) {
      console.error("Update customer error:", err);
      alert("Päivitys epäonnistui: " + err.message);
    }
  });
}


loadCustomers();
setupCustomerForm();
setUpdateButton();
loadCustomers();
