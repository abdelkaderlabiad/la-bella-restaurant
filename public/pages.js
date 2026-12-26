// Buttons that used to scroll to a section now open its page
(() => {
  for (const [id, file] of [["delivery", "order.html"], ["reservation", "reservation.html"]]) {
    if (!location.pathname.includes(file.replace(".html", "")))
      document.getElementById(id).scrollIntoView = () => location.assign(file);
  }
})();
