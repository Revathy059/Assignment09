// Using a mock API (json-server or similar) or a local array for testing
const API_URL = "https://jsonplaceholder.typicode.com/users"; // Example API

const contactList = document.getElementById("contactList");
const nameInput = document.getElementById("name");
const phoneInput = document.getElementById("phone");
const addBtn = document.getElementById("addBtn");
const updateBtn = document.getElementById("updateBtn");
const searchInput = document.getElementById("search");

let contacts = [];
let editId = null;

// Fetch contacts from API
async function fetchContacts() {
  try {
    const response = await fetch(API_URL);
    const data = await response.json();

    // Mock conversion for our phonebook
    contacts = data.slice(0, 5).map(user => ({
      id: user.id,
      name: user.name,
      phone: user.phone
    }));

    displayContacts(contacts);
  } catch (error) {
    console.error("Error fetching contacts:", error);
  }
}

// Display contacts
function displayContacts(list) {
  contactList.innerHTML = "";
  list.forEach(contact => {
    const li = document.createElement("li");
    li.innerHTML = `
      <span>${contact.name} - ${contact.phone}</span>
      <div class="actions">
        <button onclick="editContact(${contact.id})">Edit</button>
        <button onclick="deleteContact(${contact.id})" style="background:red;">Delete</button>
      </div>
    `;
    contactList.appendChild(li);
  });
}

// Add a new contact
addBtn.addEventListener("click", async () => {
  const name = nameInput.value.trim();
  const phone = phoneInput.value.trim();

  if (!name || !phone) {
    alert("Please fill all fields!");
    return;
  }

  try {
    const newContact = { name, phone };
    const response = await fetch(API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newContact)
    });
    const data = await response.json();

    contacts.push({ ...data, id: Date.now() });
    displayContacts(contacts);

    nameInput.value = "";
    phoneInput.value = "";
  } catch (error) {
    console.error("Error adding contact:", error);
  }
});

// Edit contact
function editContact(id) {
  const contact = contacts.find(c => c.id === id);
  if (!contact) return;

  nameInput.value = contact.name;
  phoneInput.value = contact.phone;
  editId = id;
  addBtn.style.display = "none";
  updateBtn.style.display = "block";
}

// Update contact
updateBtn.addEventListener("click", async () => {
  const name = nameInput.value.trim();
  const phone = phoneInput.value.trim();

  if (!name || !phone) {
    alert("Please fill all fields!");
    return;
  }

  try {
    await fetch(`${API_URL}/${editId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, phone })
    });

    contacts = contacts.map(c =>
      c.id === editId ? { ...c, name, phone } : c
    );

    displayContacts(contacts);
    nameInput.value = "";
    phoneInput.value = "";
    editId = null;
    addBtn.style.display = "block";
    updateBtn.style.display = "none";
  } catch (error) {
    console.error("Error updating contact:", error);
  }
});

// Delete contact
async function deleteContact(id) {
  try {
    await fetch(`${API_URL}/${id}`, { method: "DELETE" });
    contacts = contacts.filter(c => c.id !== id);
    displayContacts(contacts);
  } catch (error) {
    console.error("Error deleting contact:", error);
  }
}

// Search contact
searchInput.addEventListener("input", e => {
  const searchTerm = e.target.value.toLowerCase();
  const filtered = contacts.filter(
    c =>
      c.name.toLowerCase().includes(searchTerm) ||
      c.phone.toLowerCase().includes(searchTerm)
  );
  displayContacts(filtered);
});

// Initialize app
fetchContacts();
