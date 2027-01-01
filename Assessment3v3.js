const readline = require("readline");

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

const vehicles = [
  { name: "Small Car",  pricePerDay: 45 },
  { name: "Sedan",      pricePerDay: 60 },
  { name: "SUV",        pricePerDay: 85 },
  { name: "Luxury Car", pricePerDay: 120 },
  { name: "Van",        pricePerDay: 100 }
];

const services = [
  { name: "GPS Navigation", price: 10 },
  { name: "Child Seat",     price: 8 },
  { name: "Insurance",      price: 15 }
];

const DISCOUNT_THRESHOLD = 300;
const DISCOUNT_AMOUNT = 30;

const vehicleQuantities = [];
const serviceChoices = [];
let rentalDays = 0;

const isValidWholeNumber = (text, minValue) => {
  const value = Number(text);
  return text.trim() !== "" && Number.isFinite(value) && Number.isInteger(value) && value >= minValue;
};

const calcVehicleCost = (quantity, pricePerDay, days) => quantity * pricePerDay * days;

function askVehicle(index) {
  if (index >= vehicles.length) {
    askRentalDays();
    return;
  }

  rl.question(`How many ${vehicles[index].name}s? `, (answer) => {
    if (!isValidWholeNumber(answer, 0)) {
      console.log("Invalid quantity. Please enter a whole number of 0 or more.");
      askVehicle(index); 
      return;
    }

    vehicleQuantities[index] = Number(answer);
    askVehicle(index + 1);
  });
}

function askRentalDays() {
  rl.question("How many days do you want to rent? ", (answer) => {
    if (!isValidWholeNumber(answer, 1)) {
      console.log("Invalid rental period. Please enter a whole number of days (at least 1).");
      askRentalDays();
      return;
    }

    rentalDays = Number(answer);
    askService(0); 
  });
}

function askService(index) {
  if (index >= services.length) {
    printReceipt(); 
    return;
  }

  rl.question(`Do you want ${services[index].name}? (1=Yes, 0=No): `, (answer) => {
    if (answer.trim() !== "1" && answer.trim() !== "0") {
      console.log("Invalid choice. Please enter 1 for Yes or 0 for No.");
      askService(index); 
      return;
    }

    serviceChoices[index] = Number(answer);
    askService(index + 1); 
  });
}

function printReceipt() {
  console.log("===== CITYDRIVE RENTAL RECEIPT =====");

  let vehicleRentalTotal = 0;
  for (let i = 0; i < vehicles.length; i++) {
    const itemCost = calcVehicleCost(vehicleQuantities[i], vehicles[i].pricePerDay, rentalDays);
    vehicleRentalTotal += itemCost; 
    console.log(`${vehicles[i].name}: ${vehicleQuantities[i]} x $${vehicles[i].pricePerDay} x ${rentalDays} days = $${itemCost}`);
  }

  let additionalServicesTotal = 0;
  console.log("Additional Services:");
  for (let i = 0; i < services.length; i++) {
    const serviceCost = serviceChoices[i] === 1 ? services[i].price : 0;
    additionalServicesTotal += serviceCost;
    console.log(`${services[i].name}: $${serviceCost}`);
  }


  let discount = 0;
  if (vehicleRentalTotal >= DISCOUNT_THRESHOLD) {
    discount = DISCOUNT_AMOUNT;
  } else {
    discount = 0;
  }

  const finalAmount = vehicleRentalTotal + additionalServicesTotal - discount;
  console.log("-----------------------------------");
  console.log(`Vehicle rental total: $${vehicleRentalTotal}`);
  console.log(`Additional services: $${additionalServicesTotal}`);
  console.log(`Discount: $${discount}`);
  console.log(`Final amount: $${finalAmount}`);
  console.log("-----------------------------------");

  askPayment(finalAmount);
}

function askPayment(finalAmount) {
  rl.question("Enter payment amount: $", (answer) => {
    if (!isValidWholeNumber(answer, 0)) {
      console.log("Invalid payment amount. Please enter a whole-dollar amount.");
      askPayment(finalAmount);
      return;
    }

    const payment = Number(answer);
    if (payment < finalAmount) {
      console.log(`Insufficient payment. You still need $${finalAmount - payment}. Please enter another payment amount.`);
      askPayment(finalAmount); 
      return;
    }

    console.log(`Payment received: $${payment}`);
    console.log(`Change: $${payment - finalAmount}`);
    console.log("Thank you for choosing CityDrive!");
    rl.close();
  });
}

console.log("Welcome to CityDrive Car Rental!");
askVehicle(0);
