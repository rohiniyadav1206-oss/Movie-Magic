const movies = [
  { id:"vrushakarma", title:"Vrushakarma", genre:"Action", language:"Kannada", rating:"8.7", poster:"https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=700&q=85", status:"now" },
  { id:"idupu", title:"Idupu Kayitham", genre:"Drama", language:"Tamil", rating:"8.2", poster:"https://images.unsplash.com/photo-1485846234645-a62644f84728?auto=format&fit=crop&w=700&q=85", status:"now" },
  { id:"rukmini", title:"Alias Rukmini", genre:"Romance", language:"Telugu", rating:"7.9", poster:"https://images.unsplash.com/photo-1519608487953-e999c86e7455?auto=format&fit=crop&w=700&q=85", status:"now" },
  { id:"little-time", title:"A Little More Time", genre:"Drama", language:"Hindi", rating:"8.4", poster:"https://images.unsplash.com/photo-1483982258113-b72862e6cff6?auto=format&fit=crop&w=700&q=85", status:"now" },
  { id:"avengers", title:"Avengers: Doomsday", genre:"Sci-Fi", language:"English", rating:"—", poster:"https://images.unsplash.com/photo-1440404653325-ab127d49abc1?auto=format&fit=crop&w=700&q=85", status:"soon" },
  { id:"dada", title:"Dada", genre:"Crime", language:"Tamil", rating:"—", poster:"https://images.unsplash.com/photo-1500534314209-a25ddb2bd429?auto=format&fit=crop&w=700&q=85", status:"soon" }
];

const theatres = [
  { name:"PVR Orion", city:"Bengaluru", address:"Orion Mall, Rajajinagar", shows:"5 shows today" },
  { name:"Cinepolis Nexus", city:"Bengaluru", address:"Nexus Shantiniketan", shows:"4 shows today" },
  { name:"INOX Megaplex", city:"Mumbai", address:"Insignia, Malad", shows:"6 shows today" },
  { name:"PVR Phoenix", city:"Mumbai", address:"Phoenix Marketcity", shows:"3 shows today" },
  { name:"Sathyam Cinemas", city:"Chennai", address:"Royapettah", shows:"5 shows today" }
];

let activeStatus = "now";
let selectedSeats = [];
let activeMovie = movies[0];
let authMode = "signin";
let currentAccount = null;
let currentBooking = null;

const grid = document.getElementById("movieGrid");
const search = document.getElementById("movieSearch");
const genre = document.getElementById("genreFilter");
const language = document.getElementById("languageFilter");

function renderMovies() {
  const term = search.value.trim().toLowerCase();
  const filtered = movies.filter(movie =>
    movie.status === activeStatus &&
    (!term || movie.title.toLowerCase().includes(term)) &&
    (!genre.value || movie.genre === genre.value) &&
    (!language.value || movie.language === language.value)
  );

  grid.innerHTML = filtered.length ? filtered.map(movie => `
    <article class="movie-card" data-id="${movie.id}" tabindex="0" aria-label="Book ${movie.title}">
      <div class="poster">
        <img src="${movie.poster}" alt="${movie.title} poster" loading="lazy">
        ${movie.status === "now" ? `<div class="rating"><b>★</b> ${movie.rating}</div>` : ""}
      </div>
      <h3>${movie.title}</h3>
      <p>${movie.genre} · ${movie.language}</p>
    </article>
  `).join("") : `<div class="empty-state">No movies match your selection.</div>`;

  grid.querySelectorAll(".movie-card").forEach(card => {
    const open = () => openBooking(movies.find(movie => movie.id === card.dataset.id));
    card.addEventListener("click", open);
    card.addEventListener("keydown", event => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        open();
      }
    });
  });
}

function renderTheatres() {
  document.getElementById("theatreList").innerHTML = theatres.map(theatre => `
    <article class="theatre-card">
      <h3>${theatre.name}</h3>
      <p>${theatre.address}</p>
      <p class="availability">${theatre.shows}</p>
    </article>
  `).join("");
}

document.querySelectorAll(".tab").forEach(tab => tab.addEventListener("click", () => {
  document.querySelectorAll(".tab").forEach(item => item.classList.remove("active"));
  tab.classList.add("active");
  activeStatus = tab.dataset.status;
  document.querySelector(".section-heading h2").textContent = activeStatus === "now" ? "Now showing" : "Coming soon";
  renderMovies();
}));

search.addEventListener("input", renderMovies);
genre.addEventListener("change", renderMovies);
language.addEventListener("change", renderMovies);
document.getElementById("searchToggle").addEventListener("click", () => {
  document.querySelector(".search-field").scrollIntoView({ behavior:"smooth", block:"center" });
  setTimeout(() => search.focus(), 400);
});

document.querySelectorAll("[data-book]").forEach(button => button.addEventListener("click", () => openBooking(movies[0])));

const bookingModal = document.getElementById("bookingModal");
const cityModal = document.getElementById("cityModal");
const loginModal = document.getElementById("loginModal");
const ticketModal = document.getElementById("ticketModal");
const sidePanel = document.getElementById("sidePanel");
const sidebarBackdrop = document.getElementById("sidebarBackdrop");
const sidebarToggle = document.getElementById("sidebarToggle");

function closeSidebar(restoreFocus = true) {
  sidePanel.classList.remove("is-open");
  sidePanel.setAttribute("aria-hidden", "true");
  sidePanel.inert = true;
  sidebarBackdrop.hidden = true;
  sidebarToggle.setAttribute("aria-expanded", "false");
  sidebarToggle.setAttribute("aria-label", "Open navigation menu");
  if (restoreFocus) sidebarToggle.focus();
}

function updateSidebarAccount() {
  const signedIn = Boolean(currentAccount);
  document.getElementById("sideAvatar").textContent = signedIn
    ? currentAccount.name.charAt(0).toUpperCase()
    : "G";
  document.getElementById("sideAccountName").textContent = signedIn ? currentAccount.name : "Guest";
  document.getElementById("sideAccountEmail").textContent = signedIn
    ? currentAccount.email
    : "Sign in to your account";
  document.getElementById("sidebarSignIn").hidden = signedIn;
  document.getElementById("logoutButton").hidden = !signedIn;
}

function updateSidebarBooking() {
  const cancelButton = document.getElementById("sideBookingCancel");
  cancelButton.disabled = !currentBooking;
  document.getElementById("sideTicketsButton").hidden = !currentBooking;
  document.getElementById("sideBookingStatus").textContent = currentBooking
    ? `Ticket booked: ${currentBooking.title}`
    : "No confirmed bookings";
}

function showCurrentTicket() {
  if (!currentBooking) return;
  document.getElementById("ticketTitle").textContent = currentBooking.title;
  document.getElementById("ticketReference").textContent = `BOOKING ${currentBooking.reference}`;
  document.getElementById("ticketTheatre").textContent = currentBooking.theatre;
  document.getElementById("ticketDate").textContent = new Date(`${currentBooking.date}T12:00:00`).toLocaleDateString("en-IN", {
    weekday:"short",
    day:"numeric",
    month:"short",
    year:"numeric"
  });
  document.getElementById("ticketTime").textContent = currentBooking.time;
  document.getElementById("ticketSeats").textContent = currentBooking.seats.join(", ");
  document.getElementById("ticketPayment").textContent = currentBooking.paymentMethod;
  ticketModal.showModal();
}

sidebarToggle.addEventListener("click", () => {
  sidePanel.classList.add("is-open");
  sidePanel.setAttribute("aria-hidden", "false");
  sidePanel.inert = false;
  sidebarBackdrop.hidden = false;
  sidebarToggle.setAttribute("aria-expanded", "true");
  sidebarToggle.setAttribute("aria-label", "Close navigation menu");
  document.getElementById("sidebarClose").focus();
});
document.getElementById("sidebarClose").addEventListener("click", () => closeSidebar());
sidebarBackdrop.addEventListener("click", () => closeSidebar());
sidePanel.querySelectorAll("a[href^='#']").forEach(link => {
  link.addEventListener("click", () => closeSidebar(false));
});
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && sidePanel.classList.contains("is-open")) closeSidebar();
});
document.getElementById("sidebarSignIn").addEventListener("click", () => {
  closeSidebar(false);
  setAuthMode("signin");
  loginModal.showModal();
});
document.getElementById("logoutButton").addEventListener("click", () => {
  currentAccount = null;
  document.getElementById("profileButton").textContent = "A";
  document.getElementById("loginPassword").value = "";
  document.getElementById("confirmPassword").value = "";
  setAuthMode("signin");
  updateSidebarAccount();
  closeSidebar();
});
document.getElementById("sidebarCancel").addEventListener("click", () => closeSidebar());
document.getElementById("sideBookingCancel").addEventListener("click", () => {
  closeSidebar(false);
  if (!currentBooking) return;

  const confirmed = window.confirm(`Cancel your confirmed booking for ${currentBooking.title}?`);
  if (!confirmed) return;

  currentBooking = null;
  updateSidebarBooking();
});
document.getElementById("sideTicketsButton").addEventListener("click", () => {
  closeSidebar(false);
  showCurrentTicket();
});

function openBooking(movie) {
  if (movie.status === "soon") {
    document.getElementById("movies").scrollIntoView({ behavior:"smooth" });
    return;
  }
  activeMovie = movie;
  selectedSeats = [];
  document.getElementById("bookingTitle").textContent = `Book ${movie.title}`;
  document.getElementById("summaryTitle").textContent = movie.title;
  renderDates();
  renderSeats();
  updateSummary();
  bookingModal.showModal();
}

function renderDates() {
  const row = document.getElementById("dateRow");
  const now = new Date();
  row.innerHTML = Array.from({length:5}, (_, i) => {
    const date = new Date(now);
    date.setDate(now.getDate() + i);
    return `<button type="button" class="${i === 0 ? "active" : ""}" data-date="${date.toISOString().slice(0,10)}">
      <span>${i === 0 ? "Today" : date.toLocaleDateString("en-US",{weekday:"short"})}</span>${date.getDate()} ${date.toLocaleDateString("en-US",{month:"short"})}
    </button>`;
  }).join("");
  row.querySelectorAll("button").forEach(button => button.addEventListener("click", () => {
    row.querySelectorAll("button").forEach(item => item.classList.remove("active"));
    button.classList.add("active");
  }));
}

function renderSeats() {
  const map = document.getElementById("seatMap");
  const rows = ["A","B","C","D","E","F","G","H"];
  map.innerHTML = rows.map(row => Array.from({length:10}, (_, i) => {
    const number = i + 1;
    const label = `${row}${number}`;
    const booked = ["A3","A4","B7","D2","D9","E5","F6","G1","G10","H4"].includes(label);
    const category = row >= "H" ? "recliner" : row >= "E" ? "premium" : "";
    return `<button class="seat ${category} ${booked ? "booked" : ""}" type="button" data-seat="${label}" ${booked ? "disabled" : ""} aria-label="Seat ${label}"></button>`;
  }).join("")).join("");
  map.querySelectorAll(".seat:not(.booked)").forEach(seat => seat.addEventListener("click", () => {
    const label = seat.dataset.seat;
    if (selectedSeats.includes(label)) {
      selectedSeats = selectedSeats.filter(item => item !== label);
      seat.classList.remove("selected");
    } else if (selectedSeats.length < 8) {
      selectedSeats.push(label);
      seat.classList.add("selected");
    }
    updateSummary();
  }));
}

function updateSummary() {
  document.getElementById("summarySeats").textContent = selectedSeats.length ? selectedSeats.join(", ") : "None";
  document.getElementById("summaryPayment").textContent = document.getElementById("paymentMethod").selectedOptions[0].textContent;
  const total = selectedSeats.reduce((sum, label) => {
    const row = label[0];
    return sum + (row >= "H" ? 380 : row >= "E" ? 260 : 180);
  }, 0);
  document.getElementById("summaryTotal").textContent = `₹${total}`;
  const checkout = document.getElementById("checkoutButton");
  checkout.disabled = selectedSeats.length === 0;
  checkout.textContent = selectedSeats.length ? "Continue to payment" : "Select seats";
}

document.getElementById("paymentMethod").addEventListener("change", updateSummary);

document.querySelectorAll("[data-close]").forEach(button => button.addEventListener("click", () => button.closest("dialog").close()));
document.querySelectorAll(".time-row button").forEach(button => button.addEventListener("click", () => {
  document.querySelectorAll(".time-row button").forEach(item => item.classList.remove("active"));
  button.classList.add("active");
  document.getElementById("summaryTime").textContent = button.dataset.time;
}));

document.getElementById("checkoutButton").addEventListener("click", () => {
  if (!selectedSeats.length) return;
  const checkout = document.getElementById("checkoutButton");
  checkout.textContent = "Completing demo checkout...";
  checkout.disabled = true;
  setTimeout(() => {
    const date = document.querySelector("#dateRow button.active")?.dataset.date;
    const paymentMethod = document.getElementById("paymentMethod").selectedOptions[0].textContent;
    currentBooking = {
      reference:`MM-${Date.now().toString(36).toUpperCase()}`,
      title:activeMovie.title,
      theatre:"PVR Orion",
      date:date || new Date().toISOString().slice(0, 10),
      time:document.getElementById("summaryTime").textContent,
      paymentMethod,
      seats:[...selectedSeats]
    };
    updateSidebarBooking();
    bookingModal.close();
    alert(`Demo booking confirmed!\n${activeMovie.title}\nSeats: ${selectedSeats.join(", ")}\nPayment method: ${paymentMethod}\nNo payment was processed.`);
  }, 700);
});

document.getElementById("cancelBookingButton").addEventListener("click", () => {
  if (!selectedSeats.length) {
    bookingModal.close();
    return;
  }

  const confirmed = window.confirm(`Cancel your booking for ${activeMovie.title}?`);
  if (!confirmed) return;

  selectedSeats = [];
  document.querySelectorAll(".seat.selected").forEach(seat => seat.classList.remove("selected"));
  updateSummary();
  document.getElementById("cancelBookingButton").textContent = "Booking cancelled";
  setTimeout(() => {
    document.getElementById("cancelBookingButton").textContent = "Cancel booking";
    bookingModal.close();
  }, 650);
});

document.getElementById("cityButton").addEventListener("click", () => cityModal.showModal());
document.querySelectorAll("[data-city]").forEach(button => button.addEventListener("click", () => {
  document.getElementById("cityLabel").textContent = button.dataset.city;
  cityModal.close();
  renderTheatres();
}));

document.getElementById("profileButton").addEventListener("click", () => {
  closeSidebar(false);
  setAuthMode("signin");
  loginModal.showModal();
});

document.getElementById("togglePassword").addEventListener("click", event => {
  const password = document.getElementById("loginPassword");
  const showPassword = password.type === "password";
  password.type = showPassword ? "text" : "password";
  document.getElementById("confirmPassword").type = showPassword ? "text" : "password";
  event.currentTarget.textContent = showPassword ? "Hide" : "Show";
  event.currentTarget.setAttribute("aria-label", showPassword ? "Hide password" : "Show password");
});

document.getElementById("loginForm").addEventListener("submit", event => {
  event.preventDefault();
  const form = event.currentTarget;
  if (!form.reportValidity()) return;

  const name = document.getElementById("loginName");
  const email = document.getElementById("loginEmail");
  const password = document.getElementById("loginPassword");
  const message = document.getElementById("loginMessage");

  if (authMode === "signup") {
    const confirmation = document.getElementById("confirmPassword");
    if (password.value !== confirmation.value) {
      message.textContent = "Your passwords do not match.";
      message.style.color = "#ef3b30";
      confirmation.focus();
      return;
    }

    if (currentAccount?.email.toLowerCase() === email.value.trim().toLowerCase()) {
      message.textContent = "An account with this email is already active in this session.";
      message.style.color = "#d3a84c";
      return;
    }

    currentAccount = { name: name.value.trim(), email: email.value.trim() };
    document.getElementById("profileButton").textContent = currentAccount.name.charAt(0).toUpperCase();
    updateSidebarAccount();
    message.textContent = "Demo account created for this session. No password is saved; connect an account service for permanent accounts.";
    message.style.color = "#75b58a";
    password.value = "";
    confirmation.value = "";
    return;
  }

  if (currentAccount?.email.toLowerCase() === email.value.trim().toLowerCase()) {
    message.textContent = "You are signed in for this session.";
    message.style.color = "#75b58a";
  } else {
    message.textContent = "Sign-in needs a connected account service. Create an account to try the session demo.";
    message.style.color = "#d3a84c";
  }
});

function setAuthMode(mode) {
  authMode = mode;
  const signingUp = mode === "signup";
  const name = document.getElementById("loginName");
  const password = document.getElementById("loginPassword");
  const confirmation = document.getElementById("confirmPassword");
  const message = document.getElementById("loginMessage");

  document.getElementById("loginKicker").textContent = signingUp ? "Join Movie Magic" : "Welcome back";
  document.getElementById("loginTitle").textContent = signingUp ? "Create account" : "Sign in";
  document.getElementById("loginSubtitle").textContent = signingUp
    ? "Create a demo account for this session. Permanent accounts need a connected account service."
    : "Sign in to manage bookings and find your next favourite film.";
  document.getElementById("nameField").hidden = !signingUp;
  document.getElementById("confirmPasswordField").hidden = !signingUp;
  name.required = signingUp;
  confirmation.required = signingUp;
  password.minLength = signingUp ? 8 : 6;
  document.getElementById("loginOptions").hidden = signingUp;
  document.getElementById("loginDivider").hidden = signingUp;
  document.getElementById("googleLogin").hidden = signingUp;
  document.getElementById("loginSubmit").textContent = signingUp ? "Create account" : "Sign in";
  document.getElementById("signupPrompt").innerHTML = signingUp
    ? 'Already have an account? <button type="button" id="createAccount">Sign in</button>'
    : 'New to Movie Magic? <button type="button" id="createAccount">Create an account</button>';
  message.textContent = "";
}

document.getElementById("signupPrompt").addEventListener("click", event => {
  if (event.target.closest("#createAccount")) {
    setAuthMode(authMode === "signup" ? "signin" : "signup");
  }
});

document.getElementById("trailerButton").addEventListener("click", () => {
  window.open("https://www.youtube.com/results?search_query=movie+trailer", "_blank", "noopener");
});

document.getElementById("forgotPassword").addEventListener("click", () => {
  const message = document.getElementById("loginMessage");
  const email = document.getElementById("loginEmail");
  message.textContent = email.value
    ? `Password reset needs a connected account service for ${email.value}.`
    : "Enter your email address to reset your password.";
  message.style.color = "#d3a84c";
});

document.getElementById("googleLogin").addEventListener("click", () => {
  const message = document.getElementById("loginMessage");
  message.textContent = "Google sign-in needs to be connected to an account service.";
  message.style.color = "#d3a84c";
});

document.getElementById("premiereButton").addEventListener("click", () => {
  loginModal.close();
  openBooking(movies.find(movie => movie.id === "vrushakarma"));
});

renderMovies();
renderTheatres();
updateSidebarAccount();
updateSidebarBooking();
