// ========================================
// AETHERIS STAR ATELIER
// CHECKOUT + SHIPPING + ORDER SUBMISSION
// ========================================


// ========================================
// GOOGLE APPS SCRIPT
// ========================================

const GOOGLE_SCRIPT_URL =
    "https://script.google.com/macros/s/AKfycbywcsbDZERCbdrxIUoPDEzULVziAOflKLdOhAWEmOeiFbBR_AIKj39lyscDjrVDDJ8JpA/exec";


// ========================================
// LOAD CART
// ========================================

const checkoutCart =
    JSON.parse(
        localStorage.getItem("aetherisCart")
    ) || [];


// ========================================
// SHIPPING VARIABLES
// ========================================

let currentShipping = 0;

let currentShippingMethod = "";


// ========================================
// CALCULATE SUBTOTAL
// ========================================

function calculateSubtotal() {

    return checkoutCart.reduce(

        (total, item) => {

            return total +
                (
                    item.price *
                    item.quantity
                );

        },

        0

    );

}


// ========================================
// DISPLAY CHECKOUT ITEMS
// ========================================

function displayCheckout() {

    const container =
        document.getElementById(
            "checkout-items"
        );


    if (!container) {

        return;

    }


    container.innerHTML = "";


    if (checkoutCart.length === 0) {

        container.innerHTML =
            "<p>Your cart is empty ♡</p>";

        updateTotals();

        return;

    }


    checkoutCart.forEach(item => {

        const itemTotal =
            item.price *
            item.quantity;


        const itemElement =
            document.createElement("div");


        itemElement.innerHTML = `

            <p>

                <strong>
                    ${item.name}
                </strong>

            </p>

            <p>

                Size:
                ${item.variant}

            </p>

            <p>

                Quantity:
                ${item.quantity}

            </p>

            <p>

                RM
                ${itemTotal.toFixed(2)}

            </p>

            <hr>

        `;


        container.appendChild(
            itemElement
        );

    });


    updateTotals();

}


// ========================================
// GET SELECTED COUNTRY
// ========================================

function getSelectedCountry() {

    const countryElement =
        document.getElementById(
            "country"
        );


    if (!countryElement) {

        return "";

    }


    return countryElement.value;

}


// ========================================
// GET SELECTED SHIPPING METHOD
// ========================================

function getSelectedShippingMethod() {

    const shippingElement =
        document.getElementById(
            "shipping-method"
        );


    if (!shippingElement) {

        return "";

    }


    return shippingElement.value;

}


// ========================================
// UPDATE SHIPPING
// ========================================

function updateShipping() {

    const country =
        getSelectedCountry();


    const method =
        getSelectedShippingMethod();


    const shippingPriceElement =
        document.getElementById(
            "shipping-price"
        );


    // ------------------------------------
    // No country or shipping method
    // ------------------------------------

    if (
        !country ||
        !method
    ) {

        currentShipping = 0;

        currentShippingMethod = "";


        if (shippingPriceElement) {

            shippingPriceElement.textContent =
                "Shipping: Please choose a shipping method";

        }


        updateTotals();

        return;

    }


    // ------------------------------------
    // Calculate shipping
    // ------------------------------------

    const shipping =
        calculateShipping(
            country,
            method,
            checkoutCart
        );


    // ------------------------------------
    // Heavy item handling
    // ------------------------------------

    if (shipping === null) {

        currentShipping = 0;


        if (shippingPriceElement) {

            shippingPriceElement.textContent =
                "Shipping: Please contact us for a shipping quote ♡";

        }


        updateTotals();

        return;

    }


    // ------------------------------------
    // Save shipping
    // ------------------------------------

    currentShipping =
        Number(shipping);


    currentShippingMethod =
        method;


    // ------------------------------------
    // Display shipping
    // ------------------------------------

    if (shippingPriceElement) {

        shippingPriceElement.textContent =
            `Shipping: RM ${currentShipping.toFixed(2)}`;

    }


    updateTotals();

}


// ========================================
// UPDATE TOTALS
// ========================================

function updateTotals() {

    const subtotal =
        calculateSubtotal();


    const total =
        subtotal +
        currentShipping;


    const subtotalElement =
        document.getElementById(
            "checkout-subtotal"
        );


    const shippingElement =
        document.getElementById(
            "checkout-shipping"
        );


    const totalElement =
        document.getElementById(
            "checkout-total"
        );


    if (subtotalElement) {

        subtotalElement.textContent =
            subtotal.toFixed(2);

    }


    if (shippingElement) {

        shippingElement.textContent =
            currentShipping.toFixed(2);

    }


    if (totalElement) {

        totalElement.textContent =
            total.toFixed(2);

    }

}


// ========================================
// CREATE ORDER ITEMS TEXT
// ========================================

function createItemsDescription() {

    return checkoutCart
        .map(item => {

            return `${item.name} | ${item.variant} | Qty: ${item.quantity} | RM ${item.price.toFixed(2)}`;

        })
        .join(" || ");

}


// ========================================
// PLACE ORDER
// ========================================

document
    .getElementById("place-order")
    .addEventListener(
        "click",
        async function () {


            // --------------------------------
            // CUSTOMER INFORMATION
            // --------------------------------

            const name =
                document
                    .getElementById(
                        "customer-name"
                    )
                    .value
                    .trim();


            const email =
                document
                    .getElementById(
                        "customer-email"
                    )
                    .value
                    .trim();


            const phone =
                document
                    .getElementById(
                        "customer-phone"
                    )
                    .value
                    .trim();


            // --------------------------------
            // SHIPPING INFORMATION
            // --------------------------------

            const address =
                document
                    .getElementById(
                        "address"
                    )
                    .value
                    .trim();


            const city =
                document
                    .getElementById(
                        "city"
                    )
                    .value
                    .trim();


            const state =
                document
                    .getElementById(
                        "state"
                    )
                    .value
                    .trim();


            const postcode =
                document
                    .getElementById(
                        "postcode"
                    )
                    .value
                    .trim();


            const country =
                document
                    .getElementById(
                        "country"
                    )
                    .value;


            // --------------------------------
            // PAYMENT METHOD
            // --------------------------------

            const payment =
                document.querySelector(
                    'input[name="payment"]:checked'
                );


            // --------------------------------
            // VALIDATION
            // --------------------------------

            if (
                !name ||
                !email ||
                !phone ||
                !address ||
                !city ||
                !state ||
                !postcode ||
                !country
            ) {

                alert(
                    "Please complete all shipping information."
                );

                return;

            }


            if (!currentShippingMethod) {

                alert(
                    "Please choose a shipping method."
                );

                return;

            }


            if (!payment) {

                alert(
                    "Please choose a payment method."
                );

                return;

            }


            if (checkoutCart.length === 0) {

                alert(
                    "Your cart is empty ♡"
                );

                return;

            }


            // --------------------------------
            // CALCULATE FINAL TOTAL
            // --------------------------------

            const subtotal =
                calculateSubtotal();


            const total =
                subtotal +
                currentShipping;


            // --------------------------------
            // CREATE ORDER ID
            // --------------------------------

            const orderId =
                "ASA-" +
                Date.now();


            // --------------------------------
            // CREATE ORDER
            // --------------------------------

            const order = {

                orderId: orderId,

                date:
                    new Date().toLocaleString(),

                customerName:
                    name,

                email:
                    email,

                phone:
                    phone,

                address:
                    address,

                city:
                    city,

                state:
                    state,

                postcode:
                    postcode,

                country:
                    country,

                items:
                    createItemsDescription(),

                subtotal:
                    subtotal.toFixed(2),

                shipping:
                    currentShipping.toFixed(2),

                shippingMethod:
                    currentShippingMethod,

                total:
                    total.toFixed(2),

                currency:
                    "MYR",

                paymentMethod:
                    payment.value,

                paymentStatus:
                    "Pending",

                orderStatus:
                    "New"

            };


            // --------------------------------
            // SHOW PROCESSING
            // --------------------------------

            const button =
                document.getElementById(
                    "place-order"
                );


            button.disabled = true;


            button.textContent =
                "Sending Order... ♡";


            try {


                // --------------------------------
                // SEND TO GOOGLE SHEETS
                // --------------------------------

                const response =
                    await fetch(
                        GOOGLE_SCRIPT_URL,
                        {

                            method: "POST",

                            body:
                                JSON.stringify(
                                    order
                                )

                        }
                    );


                const result =
                    await response.json();


                // --------------------------------
                // SUCCESS
                // --------------------------------

                if (result.success) {


                    // Save order locally

                    localStorage.setItem(

                        "aetherisCurrentOrder",

                        JSON.stringify(
                            order
                        )

                    );


                    console.log(
                        "Order submitted:",
                        order
                    );


                    // --------------------------------
                    // GO TO PAYMENT
                    // --------------------------------

                    window.location.href =
                        "payment.html";


                }

                else {


                    throw new Error(

                        result.error ||
                        "Order submission failed."

                    );

                }


            }

            catch (error) {


                console.error(
                    "Order submission error:",
                    error
                );


                alert(
                    "Something went wrong while submitting your order. Please try again."
                );


                button.disabled = false;


                button.textContent =
                    "✦ Continue to Payment ✦";

            }

        }
    );


// ========================================
// SHIPPING EVENT LISTENERS
// ========================================

document.addEventListener(
    "DOMContentLoaded",
    function () {


        const countryElement =
            document.getElementById(
                "country"
            );


        const shippingElement =
            document.getElementById(
                "shipping-method"
            );


        if (countryElement) {

            countryElement.addEventListener(
                "change",
                updateShipping
            );

        }


        if (shippingElement) {

            shippingElement.addEventListener(
                "change",
                updateShipping
            );

        }


        displayCheckout();


    }
);