const products = {
  mat: { name: "Quilted Rest Mat", cents: 3800 },
  rope: { name: "Pocket Play Kit", cents: 1800 },
  lick: { name: "Slow Moment Lick Mat", cents: 1600 }
};
const shippingCents = 650;
const storageKey = "alder-paw-demo-v1";
const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
const displayPrice = cents => money.format(cents / 100);
const $ = selector => document.querySelector(selector);
const dialog = $("#drawer");
const drawerTitle = $("#drawer-title");
const drawerContent = $("#drawer-content");
const emptyCart = () => ({ mat: 0, rope: 0, lick: 0 });

function readCart() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) || "{}");
    return Object.fromEntries(Object.keys(products).map(id => [
      id, Math.min(9, Math.max(0, Number.parseInt(saved?.cart?.[id], 10) || 0))
    ]));
  } catch {
    return emptyCart();
  }
}

let cart = readCart();
let delivery = "pickup";
let returnFocus = null;

function save() {
  try {
    localStorage.setItem(storageKey, JSON.stringify({ cart }));
  } catch {
    // The bag still works for the current visit.
  }
}

function element(tag, text, className) {
  const node = document.createElement(tag);
  node.textContent = text;
  if (className) node.className = className;
  return node;
}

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
  form.append(label, method, element("p", "Demo checkout. No charge.", "fine"), message, pay);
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

function updateBag() {
  $("[data-count]").textContent = String(Object.values(cart).reduce((sum, quantity) => sum + quantity, 0));
}

function renderBag() {
  drawerTitle.textContent = "Your bag";
  drawerContent.replaceChildren();
  const lines = Object.entries(cart).filter(([, quantity]) => quantity > 0);
  let subtotal = 0;
  for (const [id, quantity] of lines) {
    const line = element("div", "", "drawer-line");
    const left = element("div", "");
    left.append(element("strong", products[id].name));
    const controls = element("div", "", "qty");
    for (const [change, label, verb] of [[-1, "−", "Remove one"], [1, "+", "Add one"]]) {
      const counter = action(label, () => {
        cart[id] += change;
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
    cart = emptyCart();
    save();
    updateBag();
    drawerTitle.textContent = "Demo order complete";
    drawerContent.replaceChildren(row("Order", reference("AP-SHOP")), row("Demo payment", displayPrice(subtotal + fee)),
      element("p", delivery === "ship" ? "Sample shipping" : "Clinic pickup", "fine"),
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
    if (cart[id] < 9) {
      cart[id] += 1;
      save();
      updateBag();
      $("#shop-status").textContent = `${products[id].name} added to your bag.`;
    }
    openDrawer("Your bag", button);
    renderBag();
  });
});
const schedule = $("#schedule-button");
const note = $("#referral-note");
const navLinks = document.querySelectorAll("nav [data-view]");

function showReferral(show) {
  schedule.setAttribute("aria-expanded", String(show));
  note.hidden = !show;
  note.textContent = show ? "By referral only" : "";
}

schedule.addEventListener("click", () => showReferral(note.hidden));
document.addEventListener("click", event => {
  if (!note.hidden && !event.target.closest(".schedule")) showReferral(false);
});
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && !note.hidden && !dialog.open) {
    showReferral(false);
    schedule.focus();
  }
});

function showView(focusHeading = false) {
  const store = location.hash === "#store";
  $("#about-us").hidden = store;
  $("#store").hidden = !store;
  for (const link of navLinks) {
    if (link.dataset.view === (store ? "store" : "about-us")) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  }
  showReferral(false);
  if (focusHeading) $(store ? "#store-title" : "#about-title").focus({ preventScroll: true });
}

document.querySelectorAll("[data-view]").forEach(link => {
  link.addEventListener("click", event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (location.hash !== link.hash) history.pushState(null, "", link.hash);
    showView(true);
  });
});
window.addEventListener("popstate", () => showView());
window.addEventListener("hashchange", () => showView());
window.addEventListener("storage", event => {
  if (event.key === storageKey && !dialog.open) {
    cart = readCart();
    updateBag();
  }
});

showView();
updateBag();
