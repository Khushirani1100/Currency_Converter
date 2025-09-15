const BASE_URL = "https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies";

const dropdowns = document.querySelectorAll(".dropdown select");
const btn = document.querySelector("form button");
const fromCurr = document.querySelector(".from select");
const toCurr = document.querySelector(".to select");
const msg = document.querySelector(".msg");
const amountInput = document.querySelector(".amount input");
const swapBtn = document.querySelector(".swap-btn");
const errorMsg = document.getElementById("errorMsg");

for (let select of dropdowns) {
    for (let currCode in countryList) {
        let newOption = document.createElement("option");
        newOption.innerText = currCode;
        newOption.value = currCode;
        if (select.name === "from" && currCode === "USD") {
            newOption.selected = "selected";
        } else if (select.name === "to" && currCode === "INR") {
            newOption.selected = "selected";
        }
        select.append(newOption);
    }

    select.addEventListener("change", (evt) => {
        updateFlag(evt.target);
    });
}

// Update exchange rate function with error handling
const updateExchangeRate = async () => {
    // Hide any previous error
   // errorMsg.style.display = "none";
    
    let amtVal = parseFloat(amountInput.value);
    if (isNaN(amtVal) || amtVal < 1) {
        amtVal = 1;
        amountInput.value = "1";
    }
    
    try {
        const URL = `${BASE_URL}/${fromCurr.value.toLowerCase()}.json`;
        let response = await fetch(URL);
        
        if (!response.ok) {
            throw new Error(`HTTP error! Status: ${response.status}`);
        }
        
        const data = await response.json();
        
        // Check if the target currency exists in the response
        const targetCurrency = toCurr.value.toLowerCase();
        if (!data[fromCurr.value.toLowerCase()] || 
            !data[fromCurr.value.toLowerCase()][targetCurrency]) {
            throw new Error(`Exchange rate for ${toCurr.value} not available`);
        }
        
        let rate = data[fromCurr.value.toLowerCase()][targetCurrency];
        let finalAmount = (amtVal * rate).toFixed(2);
        
        msg.innerText = `${amtVal} ${fromCurr.value} = ${finalAmount} ${toCurr.value}`;
    } catch (error) {
        errorMsg.innerText = `Error: ${error.message}. Please try again later.`;
        errorMsg.style.display = "block";
        console.error("Error fetching exchange rate:", error);
    }
};

const updateFlag = (element) => {
    let currCode = element.value;
    let countryCode = countryList[currCode];
    let newSrc = `https://flagsapi.com/${countryCode}/flat/64.png`;
    let img = element.parentElement.querySelector("img");
    img.src = newSrc;
};

// Swap currencies function
const swapCurrencies = () => {
    let temp = fromCurr.value;
    fromCurr.value = toCurr.value;
    toCurr.value = temp;
    
    updateFlag(fromCurr);
    updateFlag(toCurr);
    updateExchangeRate();
};

btn.addEventListener("click", (evt) => {
    evt.preventDefault();
    updateExchangeRate();
});



amountInput.addEventListener("input", () => {
    updateExchangeRate();
});

window.addEventListener("load", () => {
    updateFlag(fromCurr);
    updateFlag(toCurr);
    updateExchangeRate();
});
