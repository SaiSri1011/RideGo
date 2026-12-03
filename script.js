
let currentFare = 0;

function showBooking() {
    document.getElementById("booking").scrollIntoView({
        behavior: "smooth"
    });
}

function calculateFare() {
    let pickup = document.getElementById("pickup").value.trim();
    let destination = document.getElementById("destination").value.trim();
    let vehicle = document.getElementById("vehicle").value;

    if (pickup === "" || destination === "") {
        alert("Please enter both locations.");
        return;
    }

    currentFare = vehicle === "Bike" ? 50 : 60;

    document.getElementById("fare").innerText =
        "Estimated Fare: ₹" + currentFare;

    document.getElementById("confirmBtn").style.display = "block";
    document.getElementById("bookingStatus").innerText = "";
}


function confirmBooking() {
    let pickup = document.getElementById("pickup").value.trim();
    let destination = document.getElementById("destination").value.trim();
    let vehicle = document.getElementById("vehicle").value;

    if (!pickup || !destination) {
        alert("Please enter both locations.");
        return;
    }

    let booking = {
        id: Date.now(),
        pickup: pickup,
        destination: destination,
        vehicle: vehicle,
        fare: currentFare,
        status: "Pending"
    };

    let bookings = JSON.parse(localStorage.getItem("bookings")) || [];

    bookings.push(booking);

    localStorage.setItem("bookings", JSON.stringify(bookings));

    document.getElementById("bookingStatus").innerText =
        "Ride booked successfully! Your request has been sent.";

    displayRideRequests();
    updateAdminDashboard();
}


function acceptRide(button) {
    button.disabled = true;
    button.innerText = "Ride Accepted";

    button.parentElement.querySelector(".ride-message").innerText =
        "You have successfully accepted this ride!";
}

function showAdminMessage(section) {
    document.getElementById("adminMessage").innerText =
        section + " section selected!";
}

function displayRideRequests() {
    let bookings = JSON.parse(localStorage.getItem("bookings")) || [];

    let container = document.getElementById("requestsContainer");
    container.innerHTML = "";

    let driver = JSON.parse(localStorage.getItem("loggedInUser"));

    let availableBookings = bookings.filter(
        booking => booking.status === "Pending"
    );

    let activeBookings = bookings.filter(
        booking => booking.status === "Accepted" &&
        booking.driverEmail === driver.email
    );

    let allBookings = [...availableBookings, ...activeBookings];

    if (allBookings.length === 0) {
        container.innerHTML = "<p>No ride requests available.</p>";
    }

    allBookings.forEach(booking => {
        let request = document.createElement("div");
        request.className = "ride-request";

        request.innerHTML =
            "<h3>Ride Request</h3>" +
            "<p><strong>Pickup:</strong> " + booking.pickup + "</p>" +
            "<p><strong>Destination:</strong> " + booking.destination + "</p>" +
            "<p><strong>Vehicle:</strong> " + booking.vehicle + "</p>" +
            "<p><strong>Fare:</strong> ₹" + booking.fare + "</p>" +
            "<p><strong>Status:</strong> " + booking.status + "</p>";

        if (booking.status === "Pending") {
            let acceptButton = document.createElement("button");
            acceptButton.innerText = "Accept Ride";
            acceptButton.onclick = function() {
                acceptRide(booking.id);
            };
            request.appendChild(acceptButton);
        }

        if (booking.status === "Accepted") {
            let completeButton = document.createElement("button");
            completeButton.innerText = "Destination Reached";
            completeButton.onclick = function() {
                completeRide(booking.id);
            };
            request.appendChild(completeButton);
        }

        container.appendChild(request);
    });

    updateDriverStats();
}


function acceptRide(id) {
    let bookings = JSON.parse(localStorage.getItem("bookings")) || [];

    let driver = JSON.parse(localStorage.getItem("loggedInUser"));

    let booking = bookings.find(item => item.id === id);

    if (booking && booking.status === "Pending") {
        booking.status = "Accepted";
        booking.driverEmail = driver.email;

        localStorage.setItem("bookings", JSON.stringify(bookings));

        displayRideRequests();
        updateAdminDashboard();

        alert("Ride accepted successfully!");
    }
}


window.addEventListener("DOMContentLoaded", function() {
    displayRideRequests();
    updateAdminDashboard();
});
function updateAdminDashboard() {
    let bookings = JSON.parse(localStorage.getItem("bookings")) || [];

    let pending = bookings.filter(b => b.status === "Pending");
    let accepted = bookings.filter(b => b.status === "Accepted");

    document.getElementById("bookingCount").innerText = bookings.length;
    document.getElementById("pendingCount").innerText = pending.length;
    document.getElementById("acceptedCount").innerText = accepted.length;

    let container = document.getElementById("adminBookings");
    container.innerHTML = "";

    bookings.forEach(booking => {
        let item = document.createElement("div");
        item.className = "ride-request";

        let details = document.createElement("div");
        details.innerHTML =
            "<p><strong>Pickup:</strong> " + booking.pickup + "</p>" +
            "<p><strong>Destination:</strong> " + booking.destination + "</p>" +
            "<p><strong>Vehicle:</strong> " + booking.vehicle + "</p>" +
            "<p><strong>Fare:</strong> ₹" + booking.fare + "</p>" +
            "<p><strong>Status:</strong> " + booking.status + "</p>";

        item.appendChild(details);
        container.appendChild(item);
    });

    if (bookings.length === 0) {
        container.innerHTML = "<p>No bookings available.</p>";
    }
}

function registerUser() {
    let name = document.getElementById("userName").value.trim();
    let email = document.getElementById("userEmail").value.trim();
    let password = document.getElementById("userPassword").value;
    let role = document.getElementById("userRole").value;

    if (name === "" || email === "" || password === "") {
        alert("Please fill all registration details.");
        return;
    }

    let users = JSON.parse(localStorage.getItem("users")) || [];

    let existingUser = users.find(user => user.email === email);

    if (existingUser) {
        alert("This email is already registered.");
        return;
    }

    let newUser = {
        name: name,
        email: email,
        password: password,
        role: role
    };

    users.push(newUser);

    localStorage.setItem("users", JSON.stringify(users));

    document.getElementById("accountMessage").innerText =
        "Registration successful! Please login.";

    document.getElementById("userName").value = "";
    document.getElementById("userEmail").value = "";
    document.getElementById("userPassword").value = "";
}

function loginUser() {
    let email = document.getElementById("loginEmail").value.trim();
    let password = document.getElementById("loginPassword").value;

    let users = JSON.parse(localStorage.getItem("users")) || [];

    let user = users.find(
        user => user.email === email && user.password === password
    );

    if (!user) {
        alert("Invalid email or password.");
        return;
    }

    localStorage.setItem("loggedInUser", JSON.stringify(user));
    document.getElementById("logoutBtn").style.display = "block";
    document.getElementById("accountMessage").innerText =
        "Welcome, " + user.name + "!";

    document.querySelectorAll(".role-section").forEach(section => {
        section.style.display = "none";
    });

    if (user.role === "Customer") {
        document.getElementById("booking").style.display = "block";
    } 
    else if (user.role === "Driver") {
        document.getElementById("driverDashboard").style.display = "block";
        displayRideRequests();
    } 
    else if (user.role === "Admin") {
        document.getElementById("adminDashboard").style.display = "block";
        updateAdminDashboard();
    }
}

function logoutUser() {
    localStorage.removeItem("loggedInUser");

    document.querySelectorAll(".role-section").forEach(section => {
        section.style.display = "none";
    });

    document.getElementById("logoutBtn").style.display = "none";

    document.getElementById("accountMessage").innerText =
        "You have successfully logged out.";

    document.getElementById("loginEmail").value = "";
    document.getElementById("loginPassword").value = "";
}

function completeRide(id) {
    let bookings = JSON.parse(localStorage.getItem("bookings")) || [];

    let booking = bookings.find(item => item.id === id);

    if (booking && booking.status === "Accepted") {
        booking.status = "Completed";

        localStorage.setItem("bookings", JSON.stringify(bookings));

        displayRideRequests();
        updateDriverStats();
        updateAdminDashboard();

        alert("Destination reached! Earnings updated.");
    }
}

function updateDriverStats() {
    let bookings = JSON.parse(localStorage.getItem("bookings")) || [];

    let driver = JSON.parse(localStorage.getItem("loggedInUser"));

    if (!driver || driver.role !== "Driver") return;

    let myBookings = bookings.filter(
        booking => booking.driverEmail === driver.email
    );

    let completed = myBookings.filter(
        booking => booking.status === "Completed"
    );

    let active = myBookings.filter(
        booking => booking.status === "Accepted"
    );

    let earnings = completed.reduce(
        (total, booking) => total + Number(booking.fare), 0
    );

    document.getElementById("completedRides").innerText = completed.length;
    document.getElementById("activeRides").innerText = active.length;
    document.getElementById("driverEarnings").innerText = "₹" + earnings;
}
