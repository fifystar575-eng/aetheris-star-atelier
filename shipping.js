// ========================================
// AETHERIS STAR ATELIER
// SHIPPING + PAYMENT FEE SYSTEM
// ========================================


// ========================================
// SHIPPING SETTINGS
// ========================================
//
// THESE ARE CURRENTLY TEST RATES.
//
// Replace them with your actual rates
// once your packaging + courier service
// are confirmed.
// ========================================

const SHIPPING_RATES = {

    malaysia: {

        standard: 8.00,
        express: 15.00

    },

    asia: {

        standard: 20.00,
        express: 40.00

    },

    australia_nz: {

        standard: 30.00,
        express: 55.00

    },

    north_america: {

        standard: 35.00,
        express: 65.00

    },

    europe_uk: {

        standard: 35.00,
        express: 65.00

    },

    rest_of_world: {

        standard: 40.00,
        express: 75.00

    }

};


// ========================================
// COUNTRY GROUPS
// ========================================

const SHIPPING_ZONES = {

    malaysia: [

        "Malaysia"

    ],


    asia: [

        "Singapore",
        "Indonesia",
        "Thailand",
        "Philippines",
        "Vietnam",
        "Brunei",
        "Cambodia",
        "Laos",
        "Myanmar",
        "China",
        "Hong Kong",
        "Taiwan",
        "Japan",
        "South Korea",
        "India"

    ],


    australia_nz: [

        "Australia",
        "New Zealand"

    ],


    north_america: [

        "United States",
        "Canada"

    ],


    europe_uk: [

        "United Kingdom",
        "France",
        "Germany",
        "Italy",
        "Spain",
        "Netherlands",
        "Belgium",
        "Switzerland",
        "Sweden",
        "Norway",
        "Denmark",
        "Finland",
        "Ireland",
        "Portugal",
        "Austria",
        "Poland"

    ]

};


// ========================================
// PAYMENT FEE SETTINGS
// ========================================
//
// These are CONSERVATIVE ESTIMATES.
//
// We are NOT using these as official
// PayPal fees for every transaction.
//
// They are simply a safety buffer so
// your shop doesn't accidentally absorb
// payment/conversion costs.
//
// We can adjust these later.
// ========================================

const PAYMENT_FEE_SETTINGS = {

    paypal: {

        percentage: 0.05,

        fixed: 2.00

    }

};


// ========================================
// FIND SHIPPING ZONE
// ========================================

function getShippingZone(country) {

    for (
        const zone in SHIPPING_ZONES
    ) {

        if (
            SHIPPING_ZONES[zone]
                .includes(country)
        ) {

            return zone;

        }

    }


    return "rest_of_world";

}


// ========================================
// DETERMINE SHIPPING CLASS
// ========================================

function getCartShippingClass(cart) {

    let highestClass = "flat";


    cart.forEach(item => {

        const product =
            products[item.productId];


        if (!product) {

            return;

        }


        const shippingClass =
            product.shippingClass ||
            "flat";


        if (
            shippingClass === "heavy"
        ) {

            highestClass = "heavy";

        }

        else if (
            shippingClass === "medium" &&
            highestClass !== "heavy"
        ) {

            highestClass = "medium";

        }

        else if (
            shippingClass === "small" &&
            highestClass === "flat"
        ) {

            highestClass = "small";

        }

    });


    return highestClass;

}


// ========================================
// CALCULATE SHIPPING
// ========================================

function calculateShipping(
    country,
    method,
    cart
) {

    const zone =
        getShippingZone(country);


    const shippingClass =
        getCartShippingClass(cart);


    // ------------------------------------
    // FUTURE HEAVY ITEM HANDLING
    // ------------------------------------

    if (
        shippingClass === "heavy"
    ) {

        return null;

    }


    const rates =
        SHIPPING_RATES[zone];


    if (!rates) {

        return 0;

    }


    if (
        method === "express"
    ) {

        return rates.express;

    }


    return rates.standard;

}


// ========================================
// CALCULATE PAYPAL FEE
// ========================================
//
// Only applies when:
// 1. Payment method is PayPal
// 2. Customer is outside Malaysia
//
// Formula:
//
// Customer payment =
// (amount + fixed fee)
// /
// (1 - percentage)
//
// This "grosses up" the amount so the
// expected processing cost doesn't eat
// your intended revenue.
// ========================================

function calculatePayPalAdjustment(
    amount,
    country,
    paymentMethod
) {

    // ------------------------------------
    // No PayPal
    // ------------------------------------

    if (
        paymentMethod !== "paypal"
    ) {

        return 0;

    }


    // ------------------------------------
    // Malaysia
    // ------------------------------------

    if (
        country === "Malaysia"
    ) {

        return 0;

    }


    const percentage =
        PAYMENT_FEE_SETTINGS
            .paypal
            .percentage;


    const fixed =
        PAYMENT_FEE_SETTINGS
            .paypal
            .fixed;


    const grossAmount =
        (
            amount + fixed
        ) /
        (
            1 - percentage
        );


    const adjustment =
        grossAmount - amount;


    return Number(
        adjustment.toFixed(2)
    );

}


// ========================================
// FORMAT MONEY
// ========================================

function formatMoney(amount) {

    return Number(amount)
        .toFixed(2);

}