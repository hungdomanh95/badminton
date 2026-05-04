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
  maleWeight: document.getElementById("maleWeight"),
  femaleWeight: document.getElementById("femaleWeight"),
  maleGuestFactor: document.getElementById("maleGuestFactor"),
  femaleGuestFactor: document.getElementById("femaleGuestFactor"),
  maleNames: document.getElementById("maleNames"),
  femaleNames: document.getElementById("femaleNames"),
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
  maleMemberList: document.getElementById("maleMemberList"),
  femaleMemberList: document.getElementById("femaleMemberList"),
  costCourtInput: document.getElementById("costCourtInput"),
  costShuttlecockInput: document.getElementById("costShuttlecockInput"),
  costDrinkInput: document.getElementById("costDrinkInput"),
  exportStatus: document.getElementById("exportStatus"),
};

const exportButton = document.getElementById("exportReceiptBtn");
const receiptElement = document.getElementById("receipt");

function getNumber(field) {
  const value = Number.parseFloat(field.value);
  return Number.isFinite(value) && value >= 0 ? value : 0;
}

function formatCurrency(value) {
  return currencyFormatter.format(Math.round(value || 0));
}

function roundUpToThousand(value) {
  if (!value) {
    return 0;
  }

  return Math.ceil(value / 1000) * 1000;
}

function parseNames(value) {
  return value
    .split(/\n|,/)
    .map((name) => name.trim())
    .filter(Boolean);
}

function renderMemberList(element, names, emptyLabel) {
  element.replaceChildren();

  if (!names.length) {
    const item = document.createElement("li");
    item.textContent = emptyLabel;
    item.className = "member-list__empty";
    element.appendChild(item);
    return;
  }

  names.forEach((name) => {
    const item = document.createElement("li");
    item.textContent = name;
    element.appendChild(item);
  });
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
    maleMonthlyFee: roundUpToThousand(baseShare * maleWeight),
    femaleMonthlyFee: roundUpToThousand(baseShare * femaleWeight),
  };
}

function updateReceipt() {
  const monthLabel = fields.monthLabel.value.trim() || "Tháng này";
  const sessionCount = getNumber(fields.sessionCount);
  const courtFee = getNumber(fields.courtFee);
  const drinkFee = getNumber(fields.drinkFee);
  const shuttlecockCount = getNumber(fields.shuttlecockCount);
  const shuttlecockFee = getNumber(fields.shuttlecockFee);
  const maleNames = parseNames(fields.maleNames.value);
  const femaleNames = parseNames(fields.femaleNames.value);
  const maleCount = maleNames.length;
  const femaleCount = femaleNames.length;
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

  const maleGuestFee = sessionCount ? roundUpToThousand((monthlyFees.maleMonthlyFee / sessionCount) * maleGuestFactor) : 0;
  const femaleGuestFee = sessionCount ? roundUpToThousand((monthlyFees.femaleMonthlyFee / sessionCount) * femaleGuestFactor) : 0;

  outputs.receiptTitle.textContent = `Bảng chi phí ${monthLabel}`;
  outputs.grandTotal.textContent = formatCurrency(totalCost);
  outputs.fixedSlotCount.textContent = decimalFormatter.format(fixedSlots);
  outputs.maleMonthlyFee.textContent = formatCurrency(monthlyFees.maleMonthlyFee);
  outputs.femaleMonthlyFee.textContent = formatCurrency(monthlyFees.femaleMonthlyFee);
  outputs.maleGuestFee.textContent = formatCurrency(maleGuestFee);
  outputs.femaleGuestFee.textContent = formatCurrency(femaleGuestFee);

  outputs.monthDescription.textContent = `${decimalFormatter.format(sessionCount)} buổi trong ${monthLabel}`;
  outputs.courtMeta.textContent = `${formatCurrency(courtFee)} x ${decimalFormatter.format(sessionCount)} buổi`;
  outputs.drinkMeta.textContent = `${formatCurrency(drinkFee)} x ${decimalFormatter.format(sessionCount)} buổi`;
  outputs.shuttlecockMeta.textContent = `${decimalFormatter.format(shuttlecockCount)} ống x ${formatCurrency(shuttlecockFee)}`;
  outputs.courtTotal.textContent = formatCurrency(courtTotal);
  outputs.drinkTotal.textContent = formatCurrency(drinkTotal);
  outputs.shuttlecockTotal.textContent = formatCurrency(shuttlecockTotal);
  outputs.maleCountValue.textContent = `${decimalFormatter.format(maleCount)} người`;
  outputs.femaleCountValue.textContent = `${decimalFormatter.format(femaleCount)} người`;
  outputs.formulaText.textContent = `Tổng chi phí chia theo hệ số: (${decimalFormatter.format(maleCount)} x ${decimalFormatter.format(maleWeight)}) + (${decimalFormatter.format(femaleCount)} x ${decimalFormatter.format(femaleWeight)}). Mức thu cố định được làm tròn lên đến 1.000đ gần nhất. Mức vãng lai mỗi buổi = mức thu tháng / số buổi x hệ số vãng lai, sau đó cũng làm tròn lên.`;
  outputs.costCourtInput.textContent = formatCurrency(courtTotal);
  outputs.costShuttlecockInput.textContent = formatCurrency(shuttlecockTotal);
  outputs.costDrinkInput.textContent = formatCurrency(drinkTotal);
  renderMemberList(outputs.maleMemberList, maleNames, "Chưa có thành viên nam cố định");
  renderMemberList(outputs.femaleMemberList, femaleNames, "Chưa có thành viên nữ cố định");
}

async function exportReceiptImage() {
  outputs.exportStatus.textContent = "Đang xuất ảnh...";

  if (typeof window.html2canvas !== "function") {
    outputs.exportStatus.textContent = "Không tải được thư viện xuất ảnh.";
    return;
  }

  const canvas = await window.html2canvas(receiptElement, {
    backgroundColor: "#fffaf0",
    scale: 2,
    useCORS: true,
  });

  const month = (fields.monthLabel.value.trim() || "thang").toLowerCase().replace(/\s+/g, "-");
  const link = document.createElement("a");
  link.href = canvas.toDataURL("image/png");
  link.download = `phieu-chi-phi-${month}.png`;
  link.click();
  outputs.exportStatus.textContent = "Đã xuất ảnh thành công.";
}

form.addEventListener("input", updateReceipt);
exportButton.addEventListener("click", () => {
  exportReceiptImage().catch(() => {
    outputs.exportStatus.textContent = "Xuất ảnh thất bại. Vui lòng thử lại.";
  });
});
updateReceipt();