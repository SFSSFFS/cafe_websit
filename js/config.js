const cafeConfig = {
    name: "NOIR & BEAN",
    slogan: "BEYOND THE ORDINARY CUP.",
    location: "KIGALI · RWANDA",

    contact: {
        // Add the café's verified business number before accepting orders.
        whatsapp: "",
        // Add the café's public profile URL; empty values show a setup notice on the floating button.
        instagram: ""
    },

    // Replace sample location and hours with the buyer's verified details.
    address: "Kigali City Centre, Kigali, Rwanda",

    openingHours: "8:00 AM – 9:00 PM",

    currency: "RWF",

    theme: {
        colors: {
            background: "#171513",
            espresso: "#39271E",
            gold: "#B99562",
            ivory: "#E9E0D2",
            muted: "#A49A8C"
        }
    }
};
// =================================
// PRICE FORMATTING
// =================================

function formatPrice(amount) {
    return `${Number(amount).toLocaleString()} ${cafeConfig.currency}`;
}
