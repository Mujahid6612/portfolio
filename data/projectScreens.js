/**
 * Extra screens for the project pages, taken from the real apps with demo data.
 * `phone` files are in public/assets/phone, `web` files in public/assets/laptop.
 */
export const projectScreens = {
  foodly: {
    phone: [
      ["foodly-home", "Home"],
      ["foodly", "Stores that have a product, by price and distance"],
      ["foodly-map", "Stores on the map"],
      ["foodly-store", "Store page"],
    ],
    web: [
      ["foodly-store-portal", "Store portal: overview"],
      ["foodly-store-inventory", "Store portal: inventory"],
      ["foodly-admin", "Admin portal: overview"],
      ["foodly-admin-stores", "Admin portal: stores"],
    ],
  },
  "time-tracker": {
    phone: [
      ["time-tracker", "Today's attendance"],
      ["time-tracker-history", "Attendance history"],
      ["time-tracker-leaves", "Leave"],
      ["time-tracker-reports", "Reports"],
    ],
    web: [
      ["time-tracker-admin", "Admin portal: dashboard"],
      ["time-tracker-admin-live", "Admin portal: live attendance"],
    ],
  },
  blinkride: {
    phone: [
      ["blinkride", "Book a ride"],
      ["blinkride-trips", "My trips"],
      ["blinkride-live", "Live tracking"],
    ],
    web: [["blinkride-website", "Marketing website"]],
  },
  "gold-fintech": {
    web: [
      ["gold-fintech", "Home page"],
      ["gold-fintech-shop", "Shop"],
      ["gold-fintech-prices", "Live prices"],
    ],
  },
  "removal-connect": {
    phone: [
      ["removal-connect", "Home"],
      ["removal-connect-board", "Job board"],
      ["removal-connect-jobs", "Unassigned jobs"],
    ],
    web: [["removal-connect-admin", "Admin: jobs"]],
  },
  elite: {
    phone: [
      ["elite", "Home"],
      ["elite-trips", "My trips"],
      ["elite-book", "Book a ride"],
    ],
  },
};
