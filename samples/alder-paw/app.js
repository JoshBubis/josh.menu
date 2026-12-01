const products = {
  mat: { name: "Quilted Rest Mat", cents: 3800 },
  rope: { name: "Pocket Play Kit", cents: 1800 },
  lick: { name: "Slow Moment Lick Mat", cents: 1600 }
};
const visits = {
  first: { name: "First consultation", minutes: 60, cents: 13500 },
  follow: { name: "Follow-up visit", minutes: 30, cents: 8500 }
};
const slots = ["09:00", "10:15", "13:30"];
const depositCents = 2500;
const shippingCents = 650;
const storageKey = "alder-paw-demo-v1";
const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
const clinicZone = "America/Chicago";
const displayPrice = cents => money.format(cents / 100);
const $ = selector => document.querySelector(selector);
const dialog = $("#drawer");
const drawerTitle = $("#drawer-title");
const drawerContent = $("#drawer-content");
const dateInClinic = new Intl.DateTimeFormat("en-US", { timeZone: clinicZone, year: "numeric", month: "2-digit", day: "2-digit" });
const dateLabel = new Intl.DateTimeFormat("en-US", { timeZone: "UTC", weekday: "short", month: "short", day: "numeric" });

function readSaved() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) || "{}") || {};
    return {
      cart: Object.fromEntries(Object.keys(products).map(id => [id, Math.min(9, Math.max(0, Number.parseInt(saved.cart?.[id], 10) || 0))])),
      bookings: Array.isArray(saved.bookings) ? saved.bookings.filter(key => typeof key === "string") : []
    };
  } catch {
    return { cart: { mat: 0, rope: 0, lick: 0 }, bookings: [] };
  }
}

let saved = readSaved();

function save() {
  try { localStorage.setItem(storageKey, JSON.stringify(saved)); } catch { /* Keep the current demo usable in memory. */ }
}

function scheduleDays() {
  const parts = Object.fromEntries(dateInClinic.formatToParts(new Date()).map(({ type, value }) => [type, value]));
  const start = new Date(Date.UTC(+parts.year, +parts.month - 1, +parts.day));
  return Array.from({ length: 28 }, (_, offset) => {
    const date = new Date(start);
    date.setUTCDate(date.getUTCDate() + offset + 1);
    return date;
  }).filter(date => [2, 3, 4, 6].includes(date.getUTCDay()));
}

const dates = scheduleDays();
const timesFor = date => date?.getUTCDay() === 6 ? slots.slice(0, 2) : slots;
const dateKey = date => date.toISOString().slice(0, 10);
const slotKey = (date, time) => `${dateKey(date)}T${time}`;
const labelTime = time => {
  const [hours, minutes] = time.split(":").map(Number);
  return `${hours % 12 || 12}:${String(minutes).padStart(2, "0")} ${hours < 12 ? "AM" : "PM"}`;
};

let datePage = 0;
let selectedDay = dates.find(date => timesFor(date).some(time => !saved.bookings.includes(slotKey(date, time)))) || dates[0];
let selectedTime = null;
let appointment = null;
let delivery = "pickup";
let returnFocus = null;
const pageSize = 4;

function element(tag, text, className) {
  const node = document.createElement(tag);
  node.textContent = text;
  if (className) node.className = className;
  return node;
}

function renderDates() {
  const days = $("#days");
  days.replaceChildren();
  for (const day of dates.slice(datePage * pageSize, (datePage + 1) * pageSize)) {
    const [weekday, label] = dateLabel.format(day).split(", ");
    const button = element("button", weekday);
    button.type = "button";
    button.append(element("span", label));
    button.setAttribute("aria-label", dateLabel.format(day));
    button.setAttribute("aria-pressed", String(selectedDay === day));
    button.disabled = timesFor(day).every(time => saved.bookings.includes(slotKey(day, time)));
    button.addEventListener("click", () => {
      selectedDay = day;
      selectedTime = null;
      $("#booking-error").textContent = "";
      renderDates();
      days.querySelector("[aria-pressed=true]")?.focus({ preventScroll: true });
    });
    days.append(button);
  }
  $("#prev-days").disabled = datePage === 0;
  $("#next-days").disabled = (datePage + 1) * pageSize >= dates.length;

  const times = $("#times");
  times.replaceChildren();
  for (const time of timesFor(selectedDay)) {
    const button = element("button", labelTime(time));
    button.type = "button";
    button.setAttribute("aria-pressed", String(selectedTime === time));
    button.disabled = saved.bookings.includes(slotKey(selectedDay, time));
    if (button.disabled) button.setAttribute("aria-label", `${labelTime(time)}, reserved`);
    button.addEventListener("click", () => {
      selectedTime = time;
      $("#booking-error").textContent = "";
      renderDates();
      times.querySelector("[aria-pressed=true]")?.focus({ preventScroll: true });
    });
    times.append(button);
  }
}

function setDatePage(change) {
  datePage += change;
  const shown = dates.slice(datePage * pageSize, (datePage + 1) * pageSize);
  selectedDay = shown.find(date => timesFor(date).some(time => !saved.bookings.includes(slotKey(date, time)))) || shown[0];
  selectedTime = null;
  $("#booking-error").textContent = "";
  renderDates();
  $("#days button:not(:disabled)")?.focus({ preventScroll: true });
}

function describeAppointment(info) {
  return `${info.visit.name} · ${dateLabel.format(info.date)} at ${labelTime(info.time)} CT · ${info.visit.minutes} min`;
}

function showDetails(show) {
  $("#booking-fields").hidden = show;
  $("#booking-details").hidden = !show;
  $("#pet").disabled = !show;
  if (show) $("#details-title").focus();
}

$("#prev-days").addEventListener("click", () => setDatePage(-1));
$("#next-days").addEventListener("click", () => setDatePage(1));
$("#book-next").addEventListener("click", () => {
  if (!selectedTime) {
    $("#booking-error").textContent = "Choose an available time to continue.";
    return;
  }
  $("#booking-summary").textContent = describeAppointment({ visit: visits[$("#visit").value], date: selectedDay, time: selectedTime });
  showDetails(true);
});
$("#booking-back").addEventListener("click", () => {
  showDetails(false);
  $("#book-next").focus();
});
$("#sample-pet").addEventListener("click", () => { $("#pet").value = "Maple"; $("#pet").focus(); });
$("#booking-form").addEventListener("submit", event => {
  event.preventDefault();
  if (!selectedTime) return;
  const pet = $("#pet").value.trim();
  if (!pet) {
    $("#details-error").textContent = "Enter a sample pet name.";
    $("#pet").focus();
    return;
  }
  $("#details-error").textContent = "";
  appointment = { pet, visit: visits[$("#visit").value], date: selectedDay, time: selectedTime, deposit: $("#deposit").checked };
  const reference = event.submitter || document.activeElement;
  openDrawer(appointment.deposit ? "Review and pay" : "Review appointment", reference);
  drawerContent.replaceChildren(element("p", describeAppointment(appointment)), element("p", `Pet: ${pet}`, "fine"));
  drawerContent.append(row("Visit price", displayPrice(appointment.visit.cents)));
  if (appointment.deposit) {
    drawerContent.append(row("Demo deposit today", displayPrice(depositCents)));
    drawerContent.append(row("Balance at visit", displayPrice(appointment.visit.cents - depositCents)));
    addPaymentForm(depositCents, finishBooking);
  } else {
    drawerContent.append(row("Due today", displayPrice(0)));
    drawerContent.append(action("Confirm demo appointment", finishBooking));
  }
});

function openDrawer(title, trigger) {
  if (!dialog.open) {
    returnFocus = trigger;
    dialog.showModal();
  }
  drawerTitle.textContent = title;
  drawerTitle.focus();
}
$("[data-close]").addEventListener("click", () => dialog.close());
dialog.addEventListener("close", () => {
  if (returnFocus?.isConnected && !returnFocus.closest("[hidden]")) returnFocus.focus();
  returnFocus = null;
});

function row(label, value) {
  const line = element("div", "", "receipt-row");
  line.append(element("span", label), element("strong", value));
  return line;
}

function action(label, handler, className = "button") {
  const button = element("button", label, className);
  button.type = "button";
  button.addEventListener("click", handler);
  return button;
}

function addPaymentForm(total, onApproved) {
  const form = document.createElement("form");
  const label = element("label", "Sample payment method");
  label.htmlFor = "demo-method";
  const method = document.createElement("select");
  method.id = "demo-method";
  method.append(new Option("Demo card •••• 4242 · approve", "approved"), new Option("Demo card •••• 0002 · decline", "declined"));
  const message = element("p", "", "error");
  message.setAttribute("role", "alert");
  const pay = element("button", `Pay ${displayPrice(total)} in demo`, "button");
  pay.type = "submit";
  form.append(label, method, element("p", "Sample cards only. No payment is collected.", "fine"), message, pay);
  method.addEventListener("change", () => { message.textContent = ""; });
  form.addEventListener("submit", event => {
    event.preventDefault();
    if (method.value === "declined") {
      message.textContent = "Demo payment declined. Choose the approved sample card to try again.";
      return;
    }
    onApproved();
  });
  drawerContent.append(form);
}

const reference = prefix => `${prefix}-${crypto.randomUUID().slice(0, 8).toUpperCase()}`;

function finishBooking() {
  const key = slotKey(appointment.date, appointment.time);
  const latest = readSaved();
  if (latest.bookings.includes(key) || saved.bookings.includes(key)) {
    saved.bookings = [...new Set([...saved.bookings, ...latest.bookings])];
    dialog.close();
    showDetails(false);
    selectedTime = null;
    renderDates();
    $("#booking-error").textContent = "That demo time was just reserved. Choose another time.";
    $("#book-next").focus();
    return;
  }
  saved.bookings = [...new Set([...saved.bookings, ...latest.bookings, key])];
  save();
  const result = $("#booking-confirmation");
  result.replaceChildren();
  const heading = element("h3", `${appointment.pet} is on the demo calendar.`, "dialog-title");
  heading.tabIndex = -1;
  result.append(heading, element("p", describeAppointment(appointment)),
    element("p", `${reference("AP")} · ${appointment.deposit ? "Demo deposit recorded" : "Pay at visit"}`));
  result.append(action("Book another demo visit", () => {
    result.hidden = true;
    $("#booking-form").hidden = false;
    $("#booking-form").reset();
    showDetails(false);
    selectedTime = null;
    renderDates();
    $("#visit").focus();
  }, "button outline"));
  $("#booking-form").hidden = true;
  result.hidden = false;
  dialog.close();
  heading.focus();
}

function updateBag() {
  $("[data-count]").textContent = String(Object.values(saved.cart).reduce((sum, quantity) => sum + quantity, 0));
}

function renderBag() {
  drawerTitle.textContent = "Your bag";
  drawerContent.replaceChildren();
  const lines = Object.entries(saved.cart).filter(([, quantity]) => quantity > 0);
  let subtotal = 0;
  for (const [id, quantity] of lines) {
    const line = element("div", "", "drawer-line");
    const left = element("div", "");
    left.append(element("strong", products[id].name));
    const controls = element("div", "", "qty");
    for (const [change, label, verb] of [[-1, "−", "Remove one"], [1, "+", "Add one"]]) {
      const counter = action(label, () => {
        saved.cart[id] += change;
        save();
        updateBag();
        renderBag();
        (drawerContent.querySelector(`[data-focus-id="${id}-${change}"]:not(:disabled)`) || drawerTitle).focus();
      }, "");
      counter.dataset.focusId = `${id}-${change}`;
      counter.setAttribute("aria-label", `${verb} ${products[id].name}`);
      counter.disabled = change > 0 && quantity >= 9;
      controls.append(counter);
      if (change === -1) controls.append(element("span", String(quantity)));
    }
    left.append(controls);
    subtotal += products[id].cents * quantity;
    line.append(left, element("span", displayPrice(products[id].cents * quantity)));
    drawerContent.append(line);
  }
  if (!lines.length) {
    drawerContent.append(element("p", "Your bag is empty."), action("Continue shopping", () => dialog.close(), "button outline"));
    return;
  }
  drawerContent.append(row("Subtotal", displayPrice(subtotal)), action("Continue to checkout", () => renderCheckout(subtotal)));
}

function renderCheckout(subtotal) {
  drawerTitle.textContent = "Shop checkout";
  drawerContent.replaceChildren();
  const deliveryLabel = element("label", "Delivery");
  deliveryLabel.htmlFor = "delivery";
  const method = document.createElement("select");
  method.id = "delivery";
  method.append(new Option("Clinic pickup · free", "pickup"), new Option("Sample shipping · $6.50", "ship"));
  method.value = delivery;
  method.addEventListener("change", () => {
    delivery = method.value;
    renderCheckout(subtotal);
    $("#delivery").focus();
  });
  const fee = delivery === "ship" ? shippingCents : 0;
  drawerContent.append(action("← Back to bag", () => { renderBag(); drawerTitle.focus(); }, "back-button"), deliveryLabel, method, row("Subtotal", displayPrice(subtotal)),
    row("Shipping", displayPrice(fee)), row("Demo total", displayPrice(subtotal + fee)));
  addPaymentForm(subtotal + fee, () => {
    saved.cart = { mat: 0, rope: 0, lick: 0 };
    save();
    updateBag();
    drawerTitle.textContent = "Demo order complete";
    drawerContent.replaceChildren(row("Order", reference("AP-SHOP")), row("Demo payment", displayPrice(subtotal + fee)),
      element("p", delivery === "ship" ? "Sample shipping selected. No items will ship." : "Clinic pickup selected for this demo.", "fine"),
      action("Done", () => dialog.close()));
    drawerTitle.focus();
  });
  drawerTitle.focus();
}

$("[data-cart]").addEventListener("click", event => {
  openDrawer("Your bag", event.currentTarget);
  renderBag();
});
document.querySelectorAll("[data-add]").forEach(button => {
  button.addEventListener("click", () => {
    const id = button.dataset.add;
    if (saved.cart[id] < 9) {
      saved.cart[id] += 1;
      save();
      updateBag();
      $("#shop-status").textContent = `${products[id].name} added to your bag.`;
    }
    openDrawer("Your bag", button);
    renderBag();
  });
});
window.addEventListener("storage", event => {
  if (event.key !== storageKey) return;
  saved = readSaved();
  if (selectedTime && saved.bookings.includes(slotKey(selectedDay, selectedTime))) selectedTime = null;
  renderDates();
  updateBag();
});

datePage = Math.floor(dates.indexOf(selectedDay) / pageSize);
renderDates();
updateBag();
