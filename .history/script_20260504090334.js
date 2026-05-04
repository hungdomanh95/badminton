const currencyFormatter = new Intl.NumberFormat("vi-VN", {
  style: "currency",
  currency: "VND",
  maximumFractionDigits: 0,
});

const decimalFormatter = new Intl.NumberFormat("vi-VN", {
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});

const form = document.getElementById("cost-form");

const fields = {
  monthLabel: document.getElementById("monthLabel"),
  sessionCount: document.getElementById("sessionCount"),
  courtFee: document.getElementById("courtFee"),
  drinkFee: document.getElementById("drinkFee"),
  shuttlecockCount: document.getElementById("shuttlecockCount"),
  shuttlecockFee: document.getElementById("shuttlecockFee"),
  maleCount: document.getElementById("maleCount"),
  femaleCount: document.getElementById("femaleCount"),
  maleWeight: document.getElementById("maleWeight"),
  femaleWeight: document.getElementById("femaleWeight"),
  maleGuestFactor: document.getElementById("maleGuestFactor"),
  femaleGuestFactor: document.getElementById("femaleGuestFactor"),
};

const outputs = {
  receiptTitle: document.getElementById("receipt-title"),
  grandTotal: document.getElementById("grandTotal"),
  fixedSlotCount: document.getElementById("fixedSlotCount"),
  maleMonthlyFee: document.getElementById("maleMonthlyFee"),
  femaleMonthlyFee: document.getElementById("femaleMonthlyFee"),
  maleGuestFee: document.getElementById("maleGuestFee"),
  femaleGuestFee: document.getElementById("femaleGuestFee"),
  monthDescription: document.getElementById("monthDescription"),
  courtMeta: document.getElementById("courtMeta"),
  drinkMeta: document.getElementById("drinkMeta"),
  shuttlecockMeta: document.getElementById("shuttlecockMeta"),
  courtTotal: document.getElementById("courtTotal"),
  drinkTotal: document.getElementById("drinkTotal"),
  shuttlecockTotal: document.getElementById("shuttlecockTotal"),
  maleCountValue: document.getElementById("maleCountValue"),
  femaleCountValue: document.getElementById("femaleCountValue"),
  formulaText: document.getElementById("formulaText"),
};

function getNumber(field) {
  const value = Number.parseFloat(field.value);
  return Number.isFinite(value) && value >= 0 ? value : 0;
}

function formatCurrency(value) {
  return currencyFormatter.format(Math.round(value || 0));
}

function calculateMonthlyFees(totalCost, maleCount, femaleCount, maleWeight, femaleWeight) {
  const weightedSlots = maleCount * maleWeight + femaleCount * femaleWeight;

  if (!weightedSlots) {
    return {
      maleMonthlyFee: 0,
      femaleMonthlyFee: 0,
    };
  }

  const baseShare = totalCost / weightedSlots;

  return {
    maleMonthlyFee: baseShare * maleWeight,
    femaleMonthlyFee: baseShare * femaleWeight,
  };
}

function updateReceipt() {
  const monthLabel = fields.monthLabel.value.trim() || "Thang nay";
  const sessionCount = getNumber(fields.sessionCount);
  const courtFee = getNumber(fields.courtFee);
  const drinkFee = getNumber(fields.drinkFee);
  const shuttlecockCount = getNumber(fields.shuttlecockCount);
  const shuttlecockFee = getNumber(fields.shuttlecockFee);
  const maleCount = getNumber(fields.maleCount);
  const femaleCount = getNumber(fields.femaleCount);
  const maleWeight = Math.max(getNumber(fields.maleWeight), 0.1);
  const femaleWeight = Math.max(getNumber(fields.femaleWeight), 0.1);
  const maleGuestFactor = Math.max(getNumber(fields.maleGuestFactor), 0.1);
  const femaleGuestFactor = Math.max(getNumber(fields.femaleGuestFactor), 0.1);

  const courtTotal = sessionCount * courtFee;
  const drinkTotal = sessionCount * drinkFee;
  const shuttlecockTotal = shuttlecockCount * shuttlecockFee;
  const totalCost = courtTotal + drinkTotal + shuttlecockTotal;
  const fixedSlots = maleCount + femaleCount;

  const monthlyFees = calculateMonthlyFees(
    totalCost,
    maleCount,
    femaleCount,
    maleWeight,
    femaleWeight,
  );

  const maleGuestFee = sessionCount ? monthlyFees.maleMonthlyFee / sessionCount * maleGuestFactor : 0;
  const femaleGuestFee = sessionCount ? monthlyFees.femaleMonthlyFee / sessionCount * femaleGuestFactor : 0;

  outputs.receiptTitle.textContent = `Bang chi phi ${monthLabel}`;
  outputs.grandTotal.textContent = formatCurrency(totalCost);
  outputs.fixedSlotCount.textContent = decimalFormatter.format(fixedSlots);
  outputs.maleMonthlyFee.textContent = formatCurrency(monthlyFees.maleMonthlyFee);
  outputs.femaleMonthlyFee.textContent = formatCurrency(monthlyFees.femaleMonthlyFee);
  outputs.maleGuestFee.textContent = formatCurrency(maleGuestFee);
  outputs.femaleGuestFee.textContent = formatCurrency(femaleGuestFee);

  outputs.monthDescription.textContent = `${decimalFormatter.format(sessionCount)} buoi trong ${monthLabel}`;
  outputs.courtMeta.textContent = `${formatCurrency(courtFee)} x ${decimalFormatter.format(sessionCount)} buoi`;
  outputs.drinkMeta.textContent = `${formatCurrency(drinkFee)} x ${decimalFormatter.format(sessionCount)} buoi`;
  outputs.shuttlecockMeta.textContent = `${decimalFormatter.format(shuttlecockCount)} ong x ${formatCurrency(shuttlecockFee)}`;
  outputs.courtTotal.textContent = formatCurrency(courtTotal);
  outputs.drinkTotal.textContent = formatCurrency(drinkTotal);
  outputs.shuttlecockTotal.textContent = formatCurrency(shuttlecockTotal);
  outputs.maleCountValue.textContent = `${decimalFormatter.format(maleCount)} nguoi`;
  outputs.femaleCountValue.textContent = `${decimalFormatter.format(femaleCount)} nguoi`;
  outputs.formulaText.textContent = `Tong chi phi chia theo he so: (${decimalFormatter.format(maleCount)} x ${decimalFormatter.format(maleWeight)}) + (${decimalFormatter.format(femaleCount)} x ${decimalFormatter.format(femaleWeight)}). Phi vãng lai moi buoi = muc thu thang / so buoi x he so vãng lai.`;
}

form.addEventListener("input", updateReceipt);
updateReceipt();