// === Constants ===
const BASE = "https://fsa-crud-2aa9294fe819.herokuapp.com/api";
const COHORT = "/2506-Angela"; // Make sure to change this!
const API = BASE + COHORT;

// === State ===
let parties = [];
let selectedParty;
let rsvps = [];
let guests = [];

// === API Calls ===

/** Updates state with all parties from the API */
async function getParties() {
  try {
    const response = await fetch(API + "/events");
    const result = await response.json();
    parties = result.data;
  } catch (e) {
    console.error(e);
  }
}

/** Updates state with a single party from the API */
async function getParty(id) {
  try {
    const response = await fetch(API + "/events/" + id);
    const result = await response.json();
    selectedParty = result.data;
    render();
  } catch (e) {
    console.error(e);
  }
}

/** Updates state with all RSVPs from the API */
async function getRsvps() {
  try {
    const response = await fetch(API + "/rsvps");
    const result = await response.json();
    rsvps = result.data;
  } catch (e) {
    console.error(e);
  }
}

/** Updates state with all guests from the API */
async function getGuests() {
  try {
    const response = await fetch(API + "/guests");
    const result = await response.json();
    guests = result.data;
  } catch (e) {
    console.error(e);
  }
}

/** Creates a new party via POST request */
async function createParty(name, description, date, location) {
  try {
    const response = await fetch(API + "/events", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, description, date, location }),
    });
    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.error?.message || "Failed to create party.");
    }

    await getParties();
    render();
  } catch (e) {
    console.error(e);
  }
}

/** Deletes the selected party via DELETE request */
async function deleteParty(id) {
  try {
    const response = await fetch(API + "/events/" + id, {
      method: "DELETE",
    });

    if (!response.ok) {
      throw new Error("Failed to delete party.");
    }

    selectedParty = undefined;
    await getParties();
    render();
  } catch (e) {
    console.error(e);
  }
}

// === Components ===

/** Form to create a new party */
function AddPartyForm() {
  const $form = document.createElement("form");
  $form.innerHTML = `
    <h2>Add a Party</h2>
    <label>
      Name:
      <input type="text" name="name" placeholder="Party name" required />
    </label>
    <label>
      Description:
      <textarea name="description" placeholder="Describe the party..." required></textarea>
    </label>
    <label>
      Date:
      <input type="datetime-local" name="date" required />
    </label>
    <label>
      Location:
      <input type="text" name="location" placeholder="Party location" required />
    </label>
    <button type="submit">Add Party 🎉</button>
  `;

  $form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const name = $form.name.value.trim();
    const description = $form.description.value.trim();
    // Convert local datetime to ISO string for the API
    const date = new Date($form.date.value).toISOString();
    const location = $form.location.value.trim();

    await createParty(name, description, date, location);
    $form.reset();
  });

  return $form;
}

/** Party name that shows more details about the party when clicked */
function PartyListItem(party) {
  const $li = document.createElement("li");

  if (party.id === selectedParty?.id) {
    $li.classList.add("selected");
  }

  $li.innerHTML = `<a href="#selected">${party.name}</a>`;
  $li.addEventListener("click", () => getParty(party.id));
  return $li;
}

/** A list of names of all parties */
function PartyList() {
  const $ul = document.createElement("ul");
  $ul.classList.add("parties");

  const $parties = parties.map(PartyListItem);
  $ul.replaceChildren(...$parties);

  return $ul;
}

/** Delete button for the selected party */
function DeletePartyButton() {
  const $button = document.createElement("button");
  $button.textContent = "❌ Delete Party";
  $button.classList.add("delete-btn");

  $button.addEventListener("click", () => {
    const confirmed = confirm(
      `Are you sure you want to delete "${selectedParty.name}"?`
    );
    if (confirmed) {
      deleteParty(selectedParty.id);
    }
  });

  return $button;
}

/** List of guests attending the selected party */
function GuestList() {
  const $section = document.createElement("section");
  $section.innerHTML = `<h4>Guests Attending</h4>`;

  const $ul = document.createElement("ul");
  const guestsAtParty = guests.filter((guest) =>
    rsvps.find(
      (rsvp) =>
        rsvp.guestId === guest.id && rsvp.eventId === selectedParty.id
    )
  );

  if (guestsAtParty.length === 0) {
    const $empty = document.createElement("p");
    $empty.textContent = "No guests have RSVP'd yet.";
    $section.append($empty);
    return $section;
  }

  const $guests = guestsAtParty.map((guest) => {
    const $guest = document.createElement("li");
    $guest.textContent = guest.name;
    return $guest;
  });

  $ul.replaceChildren(...$guests);
  $section.append($ul);
  return $section;
}

/** Detailed information about the selected party */
function SelectedParty() {
  if (!selectedParty) {
    const $p = document.createElement("p");
    $p.textContent = "Please select a party to learn more.";
    return $p;
  }

  const $party = document.createElement("section");
  $party.innerHTML = `
    <h3>${selectedParty.name} <span class="party-id">#${selectedParty.id}</span></h3>
    <time datetime="${selectedParty.date}">
      📅 ${new Date(selectedParty.date).toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
      })}
    </time>
    <address>📍 ${selectedParty.location}</address>
    <p>${selectedParty.description}</p>
  `;

  $party.append(GuestList());
  $party.append(DeletePartyButton());

  return $party;
}

// === Render ===
function render() {
  const $app = document.querySelector("#app");
  $app.innerHTML = `
    <h1>🎊 Party Planner</h1>
    <main>
      <section id="add-party">
        <AddPartyForm></AddPartyForm>
      </section>
      <section id="party-list">
        <h2>Upcoming Parties</h2>
        <PartyList></PartyList>
      </section>
      <section id="selected">
        <h2>Party Details</h2>
        <SelectedParty></SelectedParty>
      </section>
    </main>
  `;

  $app.querySelector("AddPartyForm").replaceWith(AddPartyForm());
  $app.querySelector("PartyList").replaceWith(PartyList());
  $app.querySelector("SelectedParty").replaceWith(SelectedParty());
}

// === Init ===
async function init() {
  await getParties();
  await getRsvps();
  await getGuests();
  render();
}

init();
