// ========================================
// AETHERIS STAR ATELIER
// PAYMENT PAGE
// PAYMENT SYSTEM v15
// ========================================


// ========================================
// GOOGLE APPS SCRIPT WEB APP URL
// ========================================

const GOOGLE_SCRIPT_URL =
    "https://script.google.com/macros/s/AKfycbwegbhcmH8wsWBRoGRVqx1yvu_ThP2GczN2bo8Y637uTLWYLlSux-6Y7NgC1PZ85Yw5kA/exec";


// ========================================
// CONFIGURATION
// ========================================

const MAX_FILE_SIZE = 5 * 1024 * 1024;
const MAX_IMAGE_DIMENSION = 1800;
const IMAGE_QUALITY = 0.82;


// ========================================
// CURRENT ORDER
// ========================================

let currentOrder = null;


// ========================================
// LOAD CURRENT ORDER
// ========================================

function loadCurrentOrder() {
    const savedOrder = localStorage.getItem("aetherisCurrentOrder");

    if (!savedOrder) {
        console.error("Aetheris: No current order found.");
        return false;
    }

    try {
        currentOrder = JSON.parse(savedOrder);
        console.log("Aetheris order loaded:", currentOrder);
        return true;
    } catch (error) {
        console.error("Aetheris order could not be parsed:", error);
        currentOrder = null;
        return false;
    }
}


// ========================================
// DISPLAY ORDER
// ========================================

function displayOrder() {
    if (!currentOrder) {
        alert("No active order was found. Please return to your cart.");
        return;
    }

    const orderId = document.getElementById("payment-order-id");
    if (orderId) orderId.textContent = currentOrder.orderId || "N/A";

    const subtotal = document.getElementById("payment-subtotal");
    if (subtotal) subtotal.textContent = Number(currentOrder.subtotal || 0).toFixed(2);

    const shipping = document.getElementById("payment-shipping");
    if (shipping) shipping.textContent = Number(currentOrder.shipping || 0).toFixed(2);

    const total = document.getElementById("payment-total");
    const orderTotal = Number(currentOrder.total || 0);
    if (total) total.textContent = orderTotal.toFixed(2);


    // PAYMENT ADJUSTMENT
    const adjustment = Number(currentOrder.paymentAdjustment || 0);
    const adjustmentRow = document.getElementById("payment-adjustment-row");
    const adjustmentAmount = document.getElementById("payment-adjustment");

    if (adjustment !== 0 && adjustmentRow && adjustmentAmount) {
        adjustmentRow.style.display = "block";
        adjustmentAmount.textContent = adjustment.toFixed(2);
    }


    // ITEMS
    const itemsContainer = document.getElementById("payment-items");
    if (itemsContainer) {
        itemsContainer.innerHTML = `<p><strong>${escapeHtml(currentOrder.items || "No items found")}</strong></p>`;
    }


    // ORDER IDs
    const orderIdValue = currentOrder.orderId || "";
    ["paypal-order-id", "tng-order-id", "bank-order-id"].forEach(function(id) {
        const element = document.getElementById(id);
        if (element) element.textContent = orderIdValue;
    });


    // PAYMENT TOTALS
    const formattedTotal = orderTotal.toFixed(2);
    ["paypal-total", "tng-total", "bank-total"].forEach(function(id) {
        const element = document.getElementById(id);
        if (element) element.textContent = formattedTotal;
    });


    // PROOF FORM
    const proofOrderId = document.getElementById("proof-order-id");
    const proofEmail = document.getElementById("proof-email");
    const proofAmount = document.getElementById("proof-amount");

    if (proofOrderId) proofOrderId.value = currentOrder.orderId || "";
    if (proofEmail) proofEmail.value = currentOrder.email || "";
    if (proofAmount) proofAmount.value = formattedTotal;
}


// ========================================
// ESCAPE HTML
// ========================================

function escapeHtml(value) {
    return String(value)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}


// ========================================
// SHOW PAYMENT METHOD
// ========================================

function showPaymentMethod(method) {
    document.querySelectorAll(".payment-section").forEach(function(section) {
        section.style.display = "none";
    });

    const section = document.getElementById(`${method}-section`);
    if (section) section.style.display = "block";

    const proofSection = document.getElementById("payment-proof-section");
    if (proofSection) proofSection.style.display = "block";

    let methodName = "";
    if (method === "paypal") methodName = "PayPal";
    else if (method === "tng") methodName = "Touch 'n Go";
    else if (method === "bank") methodName = "Bank Transfer";

    const proofMethod = document.getElementById("proof-method");
    if (proofMethod) proofMethod.value = methodName;

    if (method === "paypal") {
        const paypalButton = document.getElementById("paypal-button");
        if (paypalButton) {
            paypalButton.href = "https://paypal.me/missyfify07";
            paypalButton.target = "_blank";
            paypalButton.rel = "noopener noreferrer";
        }
    }
}


// ========================================
// THANK YOU POPUP
// ========================================

function showThankYouPopup() {
    const popup = document.getElementById("thank-you-popup");
    if (popup) popup.classList.add("show");
}

function closeThankYouPopup() {
    const popup = document.getElementById("thank-you-popup");
    if (popup) popup.classList.remove("show");
}


// ========================================
// CONVERT FILE TO BASE64
// ========================================

function convertFileToBase64(file) {
    return new Promise(function(resolve, reject) {
        if (!file) {
            reject(new Error("No receipt file was selected."));
            return;
        }

        const reader = new FileReader();
        reader.onload = function() {
            if (!reader.result) {
                reject(new Error("Receipt file could not be converted."));
                return;
            }
            resolve(reader.result);
        };
        reader.onerror = function() {
            reject(new Error("Could not read the receipt file."));
        };
        reader.readAsDataURL(file);
    });
}


// ========================================
// COMPRESS IMAGE RECEIPT
// ========================================

function compressImage(file) {
    return new Promise(function(resolve, reject) {
        const reader = new FileReader();
        reader.onload = function(event) {
            const img = new Image();
            img.onload = function() {
                let width = img.width;
                let height = img.height;

                if (width > MAX_IMAGE_DIMENSION || height > MAX_IMAGE_DIMENSION) {
                    const ratio = Math.min(
                        MAX_IMAGE_DIMENSION / width,
                        MAX_IMAGE_DIMENSION / height
                    );
                    width = Math.round(width * ratio);
                    height = Math.round(height * ratio);
                }

                const canvas = document.createElement("canvas");
                canvas.width = width;
                canvas.height = height;

                const context = canvas.getContext("2d");
                context.drawImage(img, 0, 0, width, height);

                canvas.toBlob(
                    function(blob) {
                        if (!blob) {
                            reject(new Error("Receipt image compression failed."));
                            return;
                        }

                        const compressedFile = new File(
                            [blob],
                            file.name.replace(/\.[^/.]+$/, ".jpg"),
                            { type: "image/jpeg", lastModified: Date.now() }
                        );

                        resolve(compressedFile);
                    },
                    "image/jpeg",
                    IMAGE_QUALITY
                );
            };

            img.onerror = function() {
                reject(new Error("The receipt image could not be processed."));
            };

            img.src = event.target.result;
        };

        reader.onerror = function() {
            reject(new Error("Could not read the receipt image."));
        };

        reader.readAsDataURL(file);
    });
}


// ========================================
// PREPARE RECEIPT FILE
// ========================================

async function prepareReceiptFile(file) {
    if (!file) {
        throw new Error("No receipt file was selected.");
    }

    const isImage = file.type.startsWith("image/");
    if (isImage && file.size > 1024 * 1024) {
        const compressed = await compressImage(file);
        console.log("Receipt compressed:", {
            originalSize: file.size,
            compressedSize: compressed.size
        });

        if (compressed.size < file.size) {
            return compressed;
        }
    }

    return file;
}


// ========================================
// SAVE LOCAL PAYMENT PROOF
// ========================================

function saveLocalPaymentProof(method, paidAmount, reference, file, paymentProofId) {
    const paymentProof = {
        orderId: currentOrder.orderId || "",
        email: currentOrder.email || "",
        paymentMethod: method,
        amountPaid: paidAmount.toFixed(2),
        transactionReference: reference,
        receiptFileName: file.name,
        paymentProofId: paymentProofId || "",
        submittedAt: new Date().toISOString(),
        status: "Verification Required"
    };

    localStorage.setItem("aetherisPaymentProof", JSON.stringify(paymentProof));
}


// ========================================
// SEND PAYMENT PROOF TO GOOGLE APPS SCRIPT
// ========================================

function sendToGoogleAppsScript(paymentProof) {
    return new Promise(function(resolve, reject) {

        try {
            if (!paymentProof || !paymentProof.receiptData) {
                throw new Error("Payment proof data or receipt is missing.");
            }

            if (!GOOGLE_SCRIPT_URL) {
                throw new Error("Google Apps Script URL is missing.");
            }

            console.log("Aetheris: Preparing payment proof...");
            console.log("Order ID:", paymentProof.orderId);
            console.log("Payment Method:", paymentProof.paymentMethod);
            console.log("Receipt:", paymentProof.receiptFileName);

            const payload = JSON.stringify(paymentProof);

            console.log(
                "Aetheris: Payload size:",
                (new Blob([payload]).size / 1024 / 1024).toFixed(2),
                "MB"
            );

            fetch(GOOGLE_SCRIPT_URL, {
                method: "POST",
                mode: "no-cors",
                headers: {
                    "Content-Type": "text/plain;charset=utf-8"
                },
                body: payload
            })
            .then(function() {

                /*
                 * Google Apps Script with no-cors does not expose
                 * the server response to the browser.
                 *
                 * However, reaching this point means the browser
                 * successfully sent the request.
                 */

                console.log(
                    "Aetheris: Payment proof request sent to Apps Script."
                );

                resolve({
                    success: true,
                    sent: true
                });

            })
            .catch(function(error) {

                console.error(
                    "Aetheris: Payment proof request failed:",
                    error
                );

                reject(
                    new Error(
                        "Could not send payment proof to the server."
                    )
                );

            });

        } catch (error) {

            console.error(
                "Aetheris: Payment proof preparation failed:",
                error
            );

            reject(error);
        }
    });
}


// ========================================
// SHOW PAYMENT SUCCESS
// ========================================

function showPaymentSuccess() {
    const proofSection = document.getElementById("payment-proof-section");
    if (proofSection) proofSection.style.display = "none";

    document.querySelectorAll(".payment-section").forEach(function(section) {
        section.style.display = "none";
    });

    const successSection = document.getElementById("payment-success");
    if (successSection) successSection.style.display = "block";

    showThankYouPopup();
}


// ========================================
// SUBMIT PAYMENT PROOF
// ========================================

async function submitPaymentProof() {
    const submitProofButton = document.getElementById("submit-proof");

    if (!currentOrder) {
        alert("No active order was found. Please return to your cart.");
        return;
    }

    const amountInput = document.getElementById("proof-amount");
    const referenceInput = document.getElementById("transaction-reference");
    const receiptInput = document.getElementById("receipt-file");
    const methodInput = document.getElementById("proof-method");

    const amount = amountInput ? amountInput.value.trim() : "";
    const reference = referenceInput ? referenceInput.value.trim() : "";
    const originalFile = receiptInput && receiptInput.files && receiptInput.files.length > 0 ? receiptInput.files[0] : null;
    const method = methodInput ? methodInput.value.trim() : "";

    if (!method) {
        alert("Please choose your payment method first.");
        return;
    }

    if (!amount) {
        alert("Please enter the amount paid.");
        return;
    }

    if (!reference) {
        alert("Please enter your transaction or reference number.");
        return;
    }

    if (!originalFile) {
        alert("Please upload your payment receipt.");
        return;
    }

    const allowedTypes = ["image/jpeg", "image/png", "image/webp", "application/pdf"];
    if (originalFile.type && !allowedTypes.includes(originalFile.type)) {
        alert("Please upload a JPG, PNG, WEBP, or PDF receipt.");
        return;
    }

    const expectedAmount = Number(currentOrder.total || 0);
    const paidAmount = Number(amount);

    if (!Number.isFinite(paidAmount)) {
        alert("Please enter a valid payment amount.");
        return;
    }

    if (Math.abs(paidAmount - expectedAmount) > 0.01) {
        alert(`The amount entered does not match your order total of RM ${expectedAmount.toFixed(2)}.`);
        return;
    }

    if (originalFile.size > MAX_FILE_SIZE) {
        alert("Your receipt file is too large. Please upload a file smaller than 5MB.");
        return;
    }

    if (submitProofButton) {
        submitProofButton.disabled = true;
        submitProofButton.textContent = "Preparing receipt... ♡";
    }

    try {
        const file = await prepareReceiptFile(originalFile);

        if (file.size > MAX_FILE_SIZE) {
            throw new Error("The receipt is still larger than 5MB after processing. Please upload a smaller receipt.");
        }

        if (submitProofButton) {
            submitProofButton.textContent = "Reading receipt... ♡";
        }

        const receiptData = await convertFileToBase64(file);

        if (!receiptData) {
            throw new Error("Receipt could not be converted.");
        }

        const paymentProof = {
            action: "paymentProof",
            orderId: currentOrder.orderId || "",
            email: currentOrder.email || "",
            paymentMethod: method,
            amountPaid: paidAmount.toFixed(2),
            transactionReference: reference,
            receiptFileName: file.name,
            receiptMimeType: file.type || "application/octet-stream",
            receiptData: receiptData,
            submittedAt: new Date().toISOString()
        };

        if (submitProofButton) {
            submitProofButton.textContent = "Submitting payment proof... ♡";
        }

        await sendToGoogleAppsScript(paymentProof);

        saveLocalPaymentProof(method, paidAmount, reference, file, "");

        currentOrder.paymentStatus = "Verification Required";
        currentOrder.paymentMethod = method;
        currentOrder.paymentSubmittedAt = new Date().toISOString();
        currentOrder.paymentReference = reference;
        currentOrder.amountPaid = paidAmount.toFixed(2);

        localStorage.setItem("aetherisCurrentOrder", JSON.stringify(currentOrder));

        showPaymentSuccess();

    } catch (error) {
        console.error("Aetheris payment submission error:", error);
        alert("We could not submit your payment proof.\n\nPlease try again.\n\nTechnical error:\n" + error.message);

        if (submitProofButton) {
            submitProofButton.disabled = false;
            submitProofButton.textContent = "♡ Submit Payment Proof ♡";
        }
    }
}


// ========================================
// INITIALIZE PAGE
// ========================================

document.addEventListener("DOMContentLoaded", function() {
    const orderLoaded = loadCurrentOrder();
    if (orderLoaded) {
        displayOrder();
    }

    const submitProofButton = document.getElementById("submit-proof");
    if (submitProofButton) {
        submitProofButton.addEventListener("click", submitPaymentProof);
    }

    const thankYouClose = document.getElementById("thank-you-close");
    if (thankYouClose) {
        thankYouClose.addEventListener("click", closeThankYouPopup);
    }

    const thankYouPopup = document.getElementById("thank-you-popup");
    if (thankYouPopup) {
        thankYouPopup.addEventListener("click", function(event) {
            if (event.target === thankYouPopup) {
                closeThankYouPopup();
            }
        });
    }
});