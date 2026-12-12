const properties = [
  { id: "sunset-villa", name: "Sunset Villa", type: "VILLA", location: "Saravanampatti, Coimbatore", price: "₹85 Lakhs", image: "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=900&q=80" },
  { id: "luxury-apartment", name: "Luxury Apartment", type: "APARTMENT", location: "Peelamedu, Coimbatore", price: "₹62 Lakhs", image: "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=900&q=80" },
  { id: "green-view-home", name: "Green View Home", type: "INDEPENDENT HOME", location: "Vadavalli, Coimbatore", price: "₹1.10 Crore", image: "https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?auto=format&fit=crop&w=900&q=80" }
];

const propertyGrid = document.getElementById("propertyGrid");
const propertySelect = document.getElementById("property");

properties.forEach((property) => {
  const card = document.createElement("article");
  card.className = "property-card";
  card.innerHTML = `
    <img src="${property.image}" alt="${property.name}" loading="lazy">
    <div class="property-card-body">
      <span class="property-type">${property.type}</span>
      <h3>${property.name}</h3>
      <p class="property-location">⌖ ${property.location}</p>
      <div class="property-bottom">
        <span class="price">${property.price}</span>
        <a class="enquire-link" href="#enquiry" data-property="${property.id}">ENQUIRE →</a>
      </div>
    </div>`;
  propertyGrid.appendChild(card);

  const option = document.createElement("option");
  option.value = property.id;
  option.textContent = property.name;
  propertySelect.appendChild(option);
});

propertyGrid.addEventListener("click", (event) => {
  const link = event.target.closest("[data-property]");
  if (link) propertySelect.value = link.dataset.property;
});

document.getElementById("enquiryForm").addEventListener("submit", (event) => {
  event.preventDefault();

  const selected = properties.find((item) => item.id === propertySelect.value);
  const enquiry = {
    customerName: document.getElementById("customerName").value.trim(),
    email: document.getElementById("email").value.trim(),
    phone: document.getElementById("phone").value.trim(),
    property: selected ? selected.name : "",
    description: document.getElementById("description").value.trim(),
    enquirySource: "Website"
  };

  // Demo only: this logs the enquiry in the browser. Salesforce API integration comes next.
  console.log("Golden Gates enquiry:", enquiry);
  document.getElementById("formMessage").textContent =
    "Thank you! Your demo enquiry has been captured in this browser. Salesforce connection is not active yet.";
  event.target.reset();
});

document.getElementById("year").textContent = new Date().getFullYear();
document.getElementById("menuToggle").addEventListener("click", () => {
  document.getElementById("mainNav").classList.toggle("open");
});
document.querySelectorAll("#mainNav a").forEach((link) => {
  link.addEventListener("click", () => document.getElementById("mainNav").classList.remove("open"));
});