// ========================================
// AETHERIS STAR ATELIER - CART SYSTEM
// ========================================


// ========================================
// LOAD SAVED CART
// ========================================

let cart = [];

try {

    cart =
        JSON.parse(
            localStorage.getItem("aetherisCart")
        ) || [];

} catch (error) {

    console.error(
        "Cart loading error:",
        error
    );

    cart = [];

}


// ========================================
// SAVE CART
// ========================================

function saveCart() {

    localStorage.setItem(
        "aetherisCart",
        JSON.stringify(cart)
    );

}


// ========================================
// NORMALIZE OLD CART ITEMS
// ========================================
// This makes old cart items compatible
// with the new product structure.
// Because apparently data structures also
// enjoy changing identities halfway through
// a project.

function normalizeCartItem(item) {

    if (!item) {
        return null;
    }


    return {

        productId:
            item.productId ||
            "",

        productName:
            item.productName ||
            item.name ||
            "Unknown Product",

        name:
            item.productName ||
            item.name ||
            "Unknown Product",

        category:
            item.category ||
            "Product",

        variant:
            item.variant ||
            "",

        price:
            Number(
                item.price || 0
            ),

        quantity:
            Math.max(
                1,
                Number(
                    item.quantity || 1
                )
            ),

        image:
            item.image ||
            ""

    };

}


// Normalize existing cart immediately

cart = cart
    .map(normalizeCartItem)
    .filter(function(item) {

        return item !== null;

    });


// Save normalized cart

saveCart();


// ========================================
// ADD PRODUCT TO CART
// ========================================
// Legacy-compatible function.
// Your new product page already handles
// adding items directly, but this function
// remains available for older pages.

function addToCart(
    productId,
    variant
) {

    // Check whether "products" exists

    if (
        typeof products === "undefined"
    ) {

        alert(
            "Product database is not available."
        );

        return;

    }


    const product =
        products[productId];


    // Product does not exist

    if (!product) {

        alert(
            "Product not found."
        );

        return;

    }


    let price = 0;


    // ====================================
    // NEW VARIANT FORMAT
    // ====================================
    // [
    //   { name: "A4", price: 20 },
    //   { name: "A5", price: 15 }
    // ]

    if (
        Array.isArray(
            product.variants
        )
    ) {

        const selectedVariant =
            product.variants.find(
                function(item) {

                    return (
                        String(
                            item.name
                        )
                        .trim()
                        .toLowerCase()
                        ===
                        String(
                            variant
                        )
                        .trim()
                        .toLowerCase()
                    );

                }
            );


        if (!selectedVariant) {

            alert(
                "This product variant is not available."
            );

            return;

        }


        price =
            Number(
                selectedVariant.price || 0
            );

    }

    // ====================================
    // OLD VARIANT FORMAT
    // ====================================
    // {
    //   "A4": 20,
    //   "A5": 15
    // }

    else if (
        product.variants &&
        typeof product.variants === "object"
    ) {

        price =
            Number(
                product.variants[variant]
            );


        if (
            Number.isNaN(price)
        ) {

            alert(
                "This product variant is not available."
            );

            return;

        }

    }


    // ====================================
    // PRODUCT NAME
    // ====================================

    const productName =
        product.productName ||
        product.name ||
        "Unknown Product";


    // ====================================
    // PRODUCT IMAGE
    // ====================================

    let image = "";


    if (
        Array.isArray(
            product.images
        ) &&
        product.images.length > 0
    ) {

        image =
            product.images[0];

    }


    // ====================================
    // CHECK EXISTING ITEM
    // ====================================

    const existingItem =
        cart.find(
            function(item) {

                return (

                    String(
                        item.productId
                    ) ===
                    String(
                        productId
                    )

                    &&

                    String(
                        item.variant || ""
                    ) ===
                    String(
                        variant || ""
                    )

                );

            }
        );


    if (existingItem) {

        existingItem.quantity += 1;

    } else {

        cart.push({

            productId:
                productId,

            productName:
                productName,

            name:
                productName,

            category:
                product.category ||
                "Product",

            variant:
                variant || "",

            price:
                price,

            quantity:
                1,

            image:
                image

        });

    }


    // ====================================
    // SAVE
    // ====================================

    saveCart();


    // ====================================
    // CONFIRMATION
    // ====================================

    alert(

        `${productName}` +

        (
            variant
                ? ` (${variant})`
                : ""
        ) +

        " added to cart!"

    );


    // ====================================
    // UPDATE DISPLAY
    // ====================================

    displayCart();

}


// ========================================
// DROPDOWN → ADD TO CART
// ========================================

function addSelectedProduct(
    productId,
    selectId
) {

    const dropdown =
        document.getElementById(
            selectId
        );


    if (!dropdown) {

        alert(
            "Size selector not found."
        );

        return;

    }


    const selectedVariant =
        dropdown.value;


    if (!selectedVariant) {

        alert(
            "Please select a variant."
        );

        return;

    }


    addToCart(
        productId,
        selectedVariant
    );

}


// ========================================
// REMOVE ITEM
// ========================================

function removeFromCart(index) {

    if (
        index < 0 ||
        index >= cart.length
    ) {

        return;

    }


    cart.splice(
        index,
        1
    );


    saveCart();

    displayCart();

}


// ========================================
// CHANGE QUANTITY
// ========================================

function changeQuantity(
    index,
    amount
) {

    if (
        !cart[index]
    ) {

        return;

    }


    cart[index].quantity =
        Number(
            cart[index].quantity || 1
        ) + Number(amount);


    // Remove item when quantity
    // reaches zero

    if (
        cart[index].quantity <= 0
    ) {

        cart.splice(
            index,
            1
        );

    }


    saveCart();

    displayCart();

}


// ========================================
// DISPLAY CART
// ========================================

function displayCart() {

    const cartContainer =
        document.getElementById(
            "cart-items"
        );


    const totalElement =
        document.getElementById(
            "cart-total"
        );


    // Not on cart page

    if (!cartContainer) {

        return;

    }


    cartContainer.innerHTML = "";


    let total = 0;


    // ====================================
    // EMPTY CART
    // ====================================

    if (
        cart.length === 0
    ) {

        cartContainer.innerHTML = `

            <p>
                Your cart is empty ♡
            </p>

        `;


        if (totalElement) {

            totalElement.textContent =
                "0.00";

        }


        return;

    }


    // ====================================
    // DISPLAY EACH ITEM
    // ====================================

    cart.forEach(
        function(
            item,
            index
        ) {

            // Normalize again in case
            // an old item slipped through

            item =
                normalizeCartItem(
                    item
                );


            const itemTotal =
                Number(
                    item.price
                ) *
                Number(
                    item.quantity
                );


            total +=
                itemTotal;


            const itemElement =
                document.createElement(
                    "div"
                );


            itemElement.className =
                "cart-item";


            // ====================================
            // IMAGE
            // ====================================

            let imageHTML = "";


            if (
                item.image
            ) {

                imageHTML = `

                    <img
                        src="${convertDriveUrl(item.image)}"
                        alt="${escapeHTML(item.productName)}"
                        class="cart-item-image"
                        onerror="this.style.display='none';"
                    >

                `;

            }


            // ====================================
            // ITEM HTML
            // ====================================

            itemElement.innerHTML = `

                ${imageHTML}

                <div class="cart-item-info">

                    <h3>
                        ${escapeHTML(
                            item.productName
                        )}
                    </h3>


                    ${
                        item.variant
                            ? `
                                <p>
                                    Size:
                                    <strong>
                                        ${escapeHTML(
                                            item.variant
                                        )}
                                    </strong>
                                </p>
                            `
                            : ""
                    }


                    <p>
                        Price:
                        RM
                        ${Number(
                            item.price
                        ).toFixed(2)}
                    </p>


                    <div>

                        <button
                            type="button"
                            onclick="changeQuantity(${index}, -1)"
                        >
                            −
                        </button>


                        <span>
                            ${item.quantity}
                        </span>


                        <button
                            type="button"
                            onclick="changeQuantity(${index}, 1)"
                        >
                            +
                        </button>

                    </div>


                    <p>

                        Item total:

                        <strong>
                            RM
                            ${itemTotal.toFixed(2)}
                        </strong>

                    </p>


                    <button
                        type="button"
                        onclick="removeFromCart(${index})"
                    >
                        Remove
                    </button>

                </div>

                <hr>

            `;


            cartContainer.appendChild(
                itemElement
            );

        }
    );


    // ====================================
    // TOTAL
    // ====================================

    if (
        totalElement
    ) {

        totalElement.textContent =
            total.toFixed(2);

    }

}


// ========================================
// ESCAPE HTML
// ========================================
// Prevent product names from breaking
// the cart HTML.

function escapeHTML(value) {

    return String(
        value || ""
    )
    .replace(
        /&/g,
        "&amp;"
    )
    .replace(
        /</g,
        "&lt;"
    )
    .replace(
        />/g,
        "&gt;"
    )
    .replace(
        /"/g,
        "&quot;"
    )
    .replace(
        /'/g,
        "&#039;"
    );

}


// ========================================
// GOOGLE DRIVE IMAGE URL CONVERTER
// ========================================

function convertDriveUrl(url) {

    if (!url) {

        return "";

    }


    const text =
        String(url).trim();


    // /file/d/FILE_ID/

    let match =
        text.match(
            /\/file\/d\/([a-zA-Z0-9_-]+)/
        );


    if (
        match &&
        match[1]
    ) {

        return (
            "https://drive.google.com/thumbnail?id=" +
            match[1] +
            "&sz=w1600"
        );

    }


    // ?id=FILE_ID

    match =
        text.match(
            /[?&]id=([a-zA-Z0-9_-]+)/
        );


    if (
        match &&
        match[1]
    ) {

        return (
            "https://drive.google.com/thumbnail?id=" +
            match[1] +
            "&sz=w1600"
        );

    }


    // Already thumbnail URL

    if (
        text.includes(
            "drive.google.com/thumbnail"
        )
    ) {

        return text;

    }


    return text;

}


// ========================================
// LOAD CART WHEN PAGE OPENS
// ========================================

document.addEventListener(
    "DOMContentLoaded",
    function() {

        displayCart();

    }
);
