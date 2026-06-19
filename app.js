const API = "/api";
const roomImages = {
  "3 Sharing AC Room": "https://images.unsplash.com/photo-1598928506311-c55ded91a20c?auto=format&fit=crop&w=900&q=80",
  "3 Sharing Non-AC Room": "https://images.unsplash.com/photo-1616594039964-ae9021a400a0?auto=format&fit=crop&w=900&q=80",
  "4 Sharing AC Room": "https://images.unsplash.com/photo-1595526114035-0d45ed16cfbf?auto=format&fit=crop&w=900&q=80",
  "4 Sharing Non-AC Room": "https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=900&q=80",
};

function nav() {
  const active = location.pathname.split("/").pop() || "index.html";
  document.querySelector("#site-nav").innerHTML = `
    <div class="topbar"><div class="container"><span><i class="fa-solid fa-location-dot"></i> Near Vignan University, Opposite AK Biryani Point</span><span><i class="fa-solid fa-phone"></i> 8106485620</span></div></div>
    <header class="navbar"><div class="container nav-inner">
      <a class="brand" href="index.html"><span class="logo">SBH</span><span>Srinivasa Boys Hostel</span></a>
      <nav class="nav-links" id="navLinks">
        ${[["index.html","Home"],["facilities.html","Facilities"],["rooms.html","Room Details"],["registration.html","Student Registration"],["payment.html","Payment"],["about.html","About Us"],["contact.html","Contact"]].map(([href,label])=>`<a class="${active===href?"active":""}" href="${href}">${label}</a>`).join("")}
      </nav>
      <div class="nav-actions"><button class="icon-btn" id="themeBtn" aria-label="Toggle dark mode"><i class="fa-solid fa-moon"></i></button><button class="menu-btn" id="menuBtn" aria-label="Open menu"><i class="fa-solid fa-bars"></i></button></div>
    </div></header>`;
  const theme = localStorage.getItem("sbh-theme");
  if (theme === "dark") document.body.classList.add("dark");
  document.querySelector("#themeBtn").onclick = () => {
    document.body.classList.toggle("dark");
    localStorage.setItem("sbh-theme", document.body.classList.contains("dark") ? "dark" : "light");
  };
  document.querySelector("#menuBtn").onclick = () => document.querySelector("#navLinks").classList.toggle("open");
}

function footer() {
  document.querySelector("#site-footer").innerHTML = `<footer class="footer"><div class="container footer-grid">
    <div><a class="brand" href="index.html"><span class="logo">SBH</span><span style="color:white">Srinivasa Boys Hostel</span></a><p>Comfortable, secure and student-friendly accommodation designed for focused living.</p></div>
    <div><h3>Explore</h3><a href="facilities.html">Facilities</a><a href="rooms.html">Rooms</a><a href="gallery.html">Gallery</a><a href="about.html">About Us</a><a href="admin-login.html">Admin Login</a></div>
    <div><h3>Contact</h3><p>Near Vignan University, Opposite AK Biryani Point</p><p>8106485620</p><p>info@srinivasaboyshostel.com</p></div>
  </div><div class="container footer-bottom"><span>&copy; ${new Date().getFullYear()} Srinivasa Boys Hostel</span><span>Safe stay. Smart living.</span></div></footer>`;
}

async function json(url, options) {
  const response = await fetch(url, options);
  const data = await response.json();
  if (!response.ok) throw new Error(data.message || "Request failed.");
  return data;
}

async function loadAnnouncements() {
  const target = document.querySelector("#announcements");
  if (!target) return;
  try {
    const announcements = await json(`${API}/announcements`);
    target.innerHTML = announcements.map(item => `<span class="announcement-item"><i class="fa-solid fa-bullhorn"></i> <strong>${item.title}:</strong> ${item.message}</span>`).join("");
  } catch { target.innerHTML = `<span>Welcome to Srinivasa Boys Hostel. Admissions are now open.</span>`; }
}

async function loadRooms() {
  const target = document.querySelector("#roomGrid");
  if (!target) return;
  try {
    const rooms = await json(`${API}/rooms`);
    const groups = Object.values(rooms.reduce((result, room) => {
      result[room.roomType] ||= { ...room, totalBeds: 0, availableBeds: 0, roomNumbers: [] };
      result[room.roomType].totalBeds += room.capacity;
      result[room.roomType].availableBeds += room.availableBeds;
      if (room.availableBeds > 0) result[room.roomType].roomNumbers.push(room.roomNumber);
      return result;
    }, {}));
    target.innerHTML = groups.map(room => `<article class="glass room-card">
      <img src="${roomImages[room.roomType]}" alt="${room.roomType}" loading="lazy">
      <div class="room-body"><div class="room-head"><h3>${room.roomType}</h3><span class="price">₹${room.monthlyFee.toLocaleString("en-IN")}/mo</span></div>
      <div class="room-meta"><span><i class="fa-solid fa-bed"></i> ${room.roomType.startsWith("3") ? 3 : 4} beds/room</span><span><i class="fa-solid fa-wifi"></i> Wi-Fi</span><span><i class="fa-solid fa-shield-halved"></i> CCTV</span></div>
      <p class="muted" style="font-size:.78rem;margin-bottom:12px"><strong>Available rooms:</strong> ${room.roomNumbers.join(", ") || "None"}</p>
      <div class="status-row"><strong>${room.availableBeds} beds available</strong><span class="status ${room.availableBeds ? "" : "full"}">${room.availableBeds ? "Available" : "Occupied"}</span></div>
      <a class="btn" style="margin-top:16px;width:100%" href="registration.html?roomType=${encodeURIComponent(room.roomType)}">Book Now</a></div></article>`).join("") || `<div class="empty glass">Room inventory will be available shortly.</div>`;
  } catch { target.innerHTML = `<div class="empty glass">Room availability will appear after the server is connected to MongoDB.</div>`; }
}

function registerForm() {
  const form = document.querySelector("#registrationForm");
  if (!form) return;
  const roomType = new URLSearchParams(location.search).get("roomType");
  if (roomType) form.roomType.value = roomType;
  const textFields = ["studentName", "fatherName", "motherName", "collegeName", "course", "branch"];
  const phoneFields = ["studentPhone", "parentPhone"];

  textFields.forEach(fieldName => {
    form[fieldName]?.addEventListener("input", () => {
      form[fieldName].value = form[fieldName].value.replace(/\s+/g, " ").replace(/^\s/, "");
    });
  });

  phoneFields.forEach(fieldName => {
    form[fieldName]?.addEventListener("input", () => {
      form[fieldName].value = form[fieldName].value.replace(/\D/g, "").slice(0, 10);
    });
  });

  form.onsubmit = async event => {
    event.preventDefault();
    const notice = document.querySelector("#formNotice");
    notice.className = "notice";
    notice.textContent = "";

    const payload = Object.fromEntries(new FormData(form));
    textFields.forEach(fieldName => {
      payload[fieldName] = (payload[fieldName] || "").toString().replace(/\s+/g, " ").trim();
    });
    phoneFields.forEach(fieldName => {
      payload[fieldName] = (payload[fieldName] || "").toString().replace(/\D/g, "");
    });

    const invalidTextField = textFields.find(fieldName => payload[fieldName].length < 2);
    if (invalidTextField) {
      notice.className = "notice error";
      notice.textContent = "Please enter valid names and academic details.";
      form[invalidTextField]?.focus();
      return;
    }

    const invalidPhoneField = phoneFields.find(fieldName => !/^\d{10}$/.test(payload[fieldName]));
    if (invalidPhoneField) {
      notice.className = "notice error";
      notice.textContent = "Student and parent phone numbers must be exactly 10 digits.";
      form[invalidPhoneField]?.focus();
      return;
    }

    if (!payload.year || !payload.roomType || !payload.joiningDate) {
      notice.className = "notice error";
      notice.textContent = "Please complete year, room type, and joining date.";
      return;
    }

    try {
      const data = await json(`${API}/students`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      localStorage.setItem("sbh-student", JSON.stringify(data.student));
      notice.className = "notice show";
      notice.textContent = `Registration successful. Your Student ID is ${data.student.studentId}. Redirecting to payment...`;
      setTimeout(() => location.href = `payment.html?studentId=${data.student.studentId}`, 1700);
    } catch (error) { notice.className = "notice error"; notice.textContent = error.message; }
  };
}

function paymentForm() {
  const form = document.querySelector("#paymentForm");
  if (!form) return;
  form.paymentDate.valueAsDate = new Date();
  const cached = JSON.parse(localStorage.getItem("sbh-student") || "null");
  const studentId = new URLSearchParams(location.search).get("studentId") || cached?.studentId;
  if (studentId) form.studentId.value = studentId;
  async function lookup(showError = true) {
    if (!form.studentId.value) return;
    try {
      const student = await json(`${API}/students/lookup/${encodeURIComponent(form.studentId.value)}`);
      form.studentName.value = student.studentName;
      form.roomNumber.value = student.roomNumber || "Pending allocation";
      form.roomType.value = student.roomType;
    } catch (error) {
      if (!showError) return;
      document.querySelector("#paymentNotice").className = "notice error";
      document.querySelector("#paymentNotice").textContent = error.message;
    }
  }
  document.querySelector("#lookupStudent").onclick = lookup;
  if (studentId) lookup();
  const refreshAllocation = () => lookup(false);
  window.addEventListener("focus", refreshAllocation);
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") refreshAllocation();
  });
  setInterval(() => {
    if (document.visibilityState === "visible" && form.roomNumber.value === "Pending allocation") refreshAllocation();
  }, 3000);
  form.onsubmit = async event => {
    event.preventDefault();
    try {
      const data = await json(`${API}/payments`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(Object.fromEntries(new FormData(form))) });
      location.href = `receipt.html?receipt=${data.payment.receiptNumber}`;
    } catch (error) { document.querySelector("#paymentNotice").className = "notice error"; document.querySelector("#paymentNotice").textContent = error.message; }
  };
}

async function receipt() {
  const target = document.querySelector("#receipt");
  if (!target) return;
  const receiptNumber = new URLSearchParams(location.search).get("receipt");
  try {
    const { payment, fatherName } = await json(`${API}/payments/${receiptNumber}`);
    const rows = [["Receipt Number",payment.receiptNumber],["Student ID",payment.studentId],["Student Name",payment.studentName],["Father Name",fatherName],["Room Number",payment.roomNumber],["Room Type",payment.roomType],["Amount Paid",`₹${payment.amount.toLocaleString("en-IN")}`],["Payment Mode",payment.paymentMode],["Payment Date",new Date(payment.paymentDate).toLocaleDateString("en-IN")]];
    target.innerHTML = `<div class="receipt-header"><span class="logo" style="margin:auto">SBH</span><h2>Srinivasa Boys Hostel</h2><p class="muted">Near Vignan University, Opposite AK Biryani Point | 8106485620</p></div><h3 class="receipt-title">PAYMENT RECEIPT</h3>${rows.map(([label,value])=>`<div class="receipt-row"><strong>${label}</strong><span>${value}</span></div>`).join("")}<p style="margin:45px 0 0;text-align:right">Authorized Signature</p><div class="receipt-actions"><button class="btn" onclick="print()"><i class="fa-solid fa-print"></i> Print Receipt</button><a class="btn btn-outline" href="${API}/payments/${payment.receiptNumber}/pdf"><i class="fa-solid fa-download"></i> Download PDF</a></div>`;
  } catch (error) { target.innerHTML = `<div class="notice error">${error.message}</div>`; }
}

function lightbox() {
  const box = document.querySelector("#lightbox");
  if (!box) return;
  document.querySelectorAll(".gallery-card img").forEach(image => image.onclick = () => { box.querySelector("img").src = image.src; box.classList.add("open"); });
  box.onclick = () => box.classList.remove("open");
}

function contactForm() {
  const form = document.querySelector("#contactForm");
  if (!form) return;
  form.onsubmit = async event => {
    event.preventDefault();
    const notice = document.querySelector("#contactNotice");
    try {
      const data = await json(`${API}/contact`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(Object.fromEntries(new FormData(form))) });
      notice.className = "notice show"; notice.textContent = data.message; form.reset();
    } catch (error) { notice.className = "notice error"; notice.textContent = error.message; }
  };
}

function initWelcomeAudio() {
  const page = location.pathname.split("/").pop() || "index.html";
  if (page !== "index.html") return;
  if (!("speechSynthesis" in window)) return;
  if (sessionStorage.getItem("sbh-welcome-played") === "true") return;

  const message = "Welcome to Srinivasa Boys Hostel";
  let hasSpoken = false;

  function cleanup() {
    ["click", "keydown", "touchstart"].forEach(eventName => {
      document.removeEventListener(eventName, speakWelcome);
    });
  }

  function speakWelcome() {
    if (hasSpoken) return;
    hasSpoken = true;
    sessionStorage.setItem("sbh-welcome-played", "true");
    cleanup();

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(message);
    utterance.rate = 0.95;
    utterance.pitch = 1;

    const voices = window.speechSynthesis.getVoices();
    const englishVoice = voices.find(voice => /en(-|_|$)/i.test(voice.lang));
    if (englishVoice) utterance.voice = englishVoice;

    window.speechSynthesis.speak(utterance);
  }

  ["click", "keydown", "touchstart"].forEach(eventName => {
    document.addEventListener(eventName, speakWelcome, { once: true });
  });

  if (document.visibilityState === "visible") {
    setTimeout(speakWelcome, 600);
  }
}

function initScrollReveal() {
  const items = document.querySelectorAll(".reveal");
  if (!items.length) return;

  if (!("IntersectionObserver" in window)) {
    items.forEach(item => item.classList.add("visible"));
    return;
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("visible");
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.16, rootMargin: "0px 0px -40px 0px" });

  items.forEach((item, index) => {
    item.style.transitionDelay = `${Math.min(index * 70, 420)}ms`;
    observer.observe(item);
  });
}

document.addEventListener("DOMContentLoaded", () => {
  nav(); footer(); loadAnnouncements(); loadRooms(); registerForm(); paymentForm(); receipt(); lightbox(); contactForm(); initWelcomeAudio(); initScrollReveal();
  if (document.querySelector("#roomGrid")) setInterval(loadRooms, 30000);
});
