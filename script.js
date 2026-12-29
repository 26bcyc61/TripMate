function searchDestinations() {

    const input = document.getElementById("searchInput")
        .value.trim().toLowerCase();

    const cards = document.querySelectorAll(".card");
    const noResults = document.getElementById("noResults");

    let found = 0;

    cards.forEach(function(card) {

        const destination = card.dataset.name;

        if (destination.includes(input)) {
            card.style.display = "block";
            found++;
        } else {
            card.style.display = "none";
        }

    });

    noResults.hidden = found !== 0;

}

const searchInput = document.getElementById("searchInput");

if (searchInput) {
    searchInput.addEventListener("keydown", function(event) {

        if (event.key === "Enter") {
            searchDestinations();
        }

    });
}
    const destinations = {
    goa: {
        name: "Goa",
        description: "Goa is famous for its beautiful beaches, nightlife, Portuguese architecture and delicious food.",
        attractions: "Baga Beach, Fort Aguada, Calangute Beach",
        time: "November to February",
        image: "https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?w=900"
    },

    manali: {
        name: "Manali",
        description: "Manali is a beautiful hill station surrounded by mountains and scenic landscapes.",
        attractions: "Solang Valley, Hadimba Temple, Rohtang Pass",
        time: "March to June",
        image: "https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?w=900"
    },

    kerala: {
        name: "Kerala",
        description: "Kerala is known for its peaceful backwaters, greenery and beautiful natural landscapes.",
        attractions: "Munnar, Alleppey, Wayanad",
        time: "October to March",
        image: "https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?w=900"
    },

    coorg: {
        name: "Coorg",
        description: "Coorg is famous for coffee plantations, waterfalls and beautiful green hills.",
        attractions: "Abbey Falls, Raja's Seat, Dubare Elephant Camp",
        time: "October to March",
        image: "https://images.unsplash.com/photo-1593693411515-c20261bcad6e?w=900"
    }
};

const params = new URLSearchParams(window.location.search);
const selectedPlace = params.get("place");

const place = destinations[selectedPlace];

if (document.getElementById("placeName")) {

    if (place) {
        document.getElementById("placeName").textContent = place.name;

        document.getElementById("placeDescription").textContent =
            place.description;

        document.getElementById("placeAttractions").textContent =
            place.attractions;

        document.getElementById("placeTime").textContent =
            place.time;

        document.getElementById("placeImage").src = place.image;

        document.title = place.name + " | TripMate";

    } else {
        document.getElementById("placeName").textContent =
            "Destination Not Found";

        document.getElementById("placeDescription").textContent =
            "Please return to the homepage and select a valid destination.";
    }
}
// BOOKING FORM - SAVE TO MONGODB

const bookingForm = document.getElementById("bookingForm");

if (bookingForm) {

    bookingForm.addEventListener("submit", async function(event) {

        event.preventDefault();

        const booking = {
            name: document.getElementById("fullName").value.trim(),
            email: document.getElementById("email").value.trim(),
            phone: document.getElementById("phone").value.trim(),
            destination: document.getElementById("destination").value,
            date: document.getElementById("travelDate").value,
            travellers: Number(document.getElementById("travellers").value),
            specialRequests: document.getElementById("requests").value.trim()
        };

        if (!booking.name || !booking.email ||
            !booking.phone || !booking.destination ||
            !booking.date || !booking.travellers) {

            alert("Please fill all required fields.");
            return;
        }

        if (!/^[0-9]{10}$/.test(booking.phone)) {
            alert("Please enter a valid 10-digit phone number.");
            return;
        }

        if (new Date(booking.date) <= new Date()) {
            alert("Please select a future travel date.");
            return;
        }

        try {

            const response = await fetch("http://localhost:5000/api/bookings", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(booking)
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message || "Booking failed");
            }

            document.getElementById("bookingMessage").textContent =
                "Your booking has been saved successfully!";

            document.getElementById("bookingMessage").style.color = "green";

            bookingForm.reset();

        } catch (error) {

            alert("Could not save booking. Please try again.");
            console.error(error);

        }

    });

}


// DISPLAY BOOKINGS FROM MONGODB

const bookingList = document.getElementById("bookingList");

if (bookingList) {

    async function loadBookings() {

        try {

            const response = await fetch("http://localhost:5000/api/bookings");

            if (!response.ok) {
                throw new Error("Could not fetch bookings");
            }

            const bookings = await response.json();

            bookingList.innerHTML = "";

            if (bookings.length === 0) {

                bookingList.innerHTML = "<p>No bookings found yet.</p>";

            } else {

                bookings.forEach(function(booking) {

                    const card = document.createElement("div");

                    card.style.cssText =
                        "background:white;padding:20px;margin:20px auto;" +
                        "max-width:500px;border-radius:12px;" +
                        "box-shadow:0 4px 12px rgba(0,0,0,0.08);";

                    const title = document.createElement("h3");
                    title.textContent = booking.destination;

                    const name = document.createElement("p");
                    name.textContent = "Name: " + booking.name;

                    const date = document.createElement("p");
                    date.textContent = "Travel Date: " + booking.date;

                    const travellers = document.createElement("p");
                    travellers.textContent =
                        "Travellers: " + booking.travellers;

                    card.append(title, name, date, travellers);
                    const cancelButton = document.createElement("button");
cancelButton.textContent = "Cancel Booking";

cancelButton.addEventListener("click", async function() {

    if (cancelButton.textContent === "Cancel Booking") {
        cancelButton.textContent = "Click again to confirm";
        return;
    }

    const response = await fetch(
        "http://localhost:5000/api/bookings/" + booking._id,
        { method: "DELETE" }
    );

    if (response.ok) {
        loadBookings();
    } else {
        alert("Could not cancel booking.");
    }
});

card.appendChild(cancelButton);

                    bookingList.appendChild(card);

                });

            }

        } catch (error) {

            bookingList.innerHTML =
                "<p>Unable to load bookings. Please try again.</p>";

            console.error(error);

        }

    }

    loadBookings();

}
