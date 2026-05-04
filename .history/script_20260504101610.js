const currencyFormatter = new Intl.NumberFormat("vi-VN", {
  style: "currency",
  currency: "VND",
  maximumFractionDigits: 0,
});

const decimalFormatter = new Intl.NumberFormat("vi-VN", {
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});

const moneyInputFormatter = new Intl.NumberFormat("vi-VN", {
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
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
  maleGuestFeeInput: document.getElementById("maleGuestFeeInput"),
  femaleGuestFeeInput: document.getElementById("femaleGuestFeeInput"),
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
  maleMemberList: document.getElementById("maleMemberList"),
  femaleMemberList: document.getElementById("femaleMemberList"),
  exportStatus: document.getElementById("exportStatus"),
};

const exportButton = document.getElementById("exportReceiptBtn");
const receiptElement = document.getElementById("receipt");
const receiptPanelElement = document.querySelector("section.panel.panel--receipt");

function getNumber(field) {
  const value = Number.parseFloat(field.value);
  return Number.isFinite(value) && value >= 0 ? value : 0;
}

function parseMoney(value) {
  const number = Number.parseInt(String(value).replace(/[^\d]/g, ""), 10);
  return Number.isFinite(number) && number >= 0 ? number : 0;
}

function formatMoneyInput(field) {
  const amount = parseMoney(field.value);
  field.value = amount ? moneyInputFormatter.format(amount) : "";
}

function formatCurrency(value) {
  return currencyFormatter.format(Math.round(value || 0));
}

function roundToNearestFiveThousand(value) {
  if (!value) {
    return 0;
  }

  return Math.round(value / 5000) * 5000;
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
    return { maleMonthlyFee: 0, femaleMonthlyFee: 0 };
  }

  const baseShare = totalCost / weightedSlots;

  if (maleCount > 0 && femaleCount > 0) {
    if (maleWeight >= femaleWeight) {
      // Nam hệ số cao hơn → nam được làm tròn 5k trước, nữ nhảy theo phần dư
      const maleFee = roundToNearestFiveThousand(baseShare * maleWeight);
      const femaleFee = roundToNearestFiveThousand((totalCost - maleCount * maleFee) / femaleCount);
      return { maleMonthlyFee: maleFee, femaleMonthlyFee: femaleFee };
    } else {
      // Nữ hệ số cao hơn → nữ được làm tròn 5k trước, nam nhảy theo phần dư
      const femaleFee = roundToNearestFiveThousand(baseShare * femaleWeight);
      const maleFee = roundToNearestFiveThousand((totalCost - femaleCount * femaleFee) / maleCount);
      return { maleMonthlyFee: maleFee, femaleMonthlyFee: femaleFee };
    }
  }

  return {
    maleMonthlyFee: roundToNearestFiveThousand(baseShare * maleWeight),
    femaleMonthlyFee: roundToNearestFiveThousand(baseShare * femaleWeight),
  };
}

function updateReceipt() {
  const monthLabel = fields.monthLabel.value.trim() || "Tháng này";
  const sessionCount = getNumber(fields.sessionCount);
  const courtFee = parseMoney(fields.courtFee.value);
  const drinkFee = parseMoney(fields.drinkFee.value);
  const shuttlecockCount = getNumber(fields.shuttlecockCount);
  const shuttlecockFee = parseMoney(fields.shuttlecockFee.value);
  const maleNames = parseNames(fields.maleNames.value);
  const femaleNames = parseNames(fields.femaleNames.value);
  const maleCount = maleNames.length;
  const femaleCount = femaleNames.length;
  const maleWeight = Math.max(getNumber(fields.maleWeight), 0.1);
  const femaleWeight = Math.max(getNumber(fields.femaleWeight), 0.1);
  const maleGuestFee = parseMoney(fields.maleGuestFeeInput.value);
  const femaleGuestFee = parseMoney(fields.femaleGuestFeeInput.value);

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
  renderMemberList(outputs.maleMemberList, maleNames, "Chưa có thành viên nam cố định");
  renderMemberList(outputs.femaleMemberList, femaleNames, "Chưa có thành viên nữ cố định");
}

async function exportReceiptImage() {
  if (!outputs.exportStatus) {
    return;
  }

  outputs.exportStatus.textContent = "Đang xuất ảnh...";

  if (typeof window.html2canvas !== "function") {
    outputs.exportStatus.textContent = "Không tải được thư viện xuất ảnh.";
    return;
  }

  if (!receiptElement) {
    outputs.exportStatus.textContent = "Không tìm thấy phiếu để xuất.";
    return;
  }

  const exportWrapper = document.createElement("div");
  exportWrapper.style.position = "fixed";
  exportWrapper.style.left = "-10000px";
  exportWrapper.style.top = "0";

  if (receiptPanelElement) {
    const panelStyles = window.getComputedStyle(receiptPanelElement);
    exportWrapper.style.padding = panelStyles.padding;
    exportWrapper.style.borderRadius = panelStyles.borderRadius;
    exportWrapper.style.border = panelStyles.border;
    exportWrapper.style.background = panelStyles.background;
    exportWrapper.style.width = `${receiptPanelElement.clientWidth}px`;
  } else {
    exportWrapper.style.padding = "22px";
    exportWrapper.style.borderRadius = "28px";
    exportWrapper.style.border = "1px solid rgba(26, 53, 35, 0.12)";
    exportWrapper.style.background = "rgba(255, 252, 246, 0.88)";
    exportWrapper.style.width = `${receiptElement.clientWidth + 44}px`;
  }

  const receiptClone = receiptElement.cloneNode(true);
  receiptClone.style.margin = "0";
  exportWrapper.appendChild(receiptClone);
  document.body.appendChild(exportWrapper);

  const canvas = await window.html2canvas(exportWrapper, {
    backgroundColor: null,
    scale: 2,
    useCORS: true,
  });
  exportWrapper.remove();

  const month = (fields.monthLabel.value.trim() || "thang").toLowerCase().replace(/\s+/g, "-");
  const link = document.createElement("a");
  link.href = canvas.toDataURL("image/png");
  link.download = `phieu-chi-phi-${month}.png`;
  link.click();
  outputs.exportStatus.textContent = "Đã xuất ảnh thành công.";
}

const moneyFields = [
  fields.courtFee,
  fields.drinkFee,
  fields.shuttlecockFee,
  fields.maleGuestFeeInput,
  fields.femaleGuestFeeInput,
];

// QR upload
const qrUploadArea = document.getElementById("qrUploadArea");
const qrFileInput = document.getElementById("qrFileInput");
const qrPreview = document.getElementById("qrPreview");
const qrPlaceholder = document.getElementById("qrPlaceholder");
const receiptQrSection = document.getElementById("receiptQrSection");
const receiptQrImage = document.getElementById("receiptQrImage");

if (qrUploadArea && qrFileInput) {
  qrUploadArea.addEventListener("click", () => qrFileInput.click());
  qrFileInput.addEventListener("change", () => {
    const file = qrFileInput.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      const src = e.target.result;
      qrPreview.src = src;
      qrPreview.style.display = "block";
      qrPlaceholder.style.display = "none";
      receiptQrImage.src = src;
      receiptQrSection.style.display = "";
    };
    reader.readAsDataURL(file);
  });
}

moneyFields.forEach((field) => {
  formatMoneyInput(field);
  field.addEventListener("blur", () => {
    formatMoneyInput(field);
    updateReceipt();
  });
});

form.addEventListener("input", updateReceipt);

if (exportButton) {
  exportButton.addEventListener("click", () => {
    exportReceiptImage().catch(() => {
      if (outputs.exportStatus) {
        outputs.exportStatus.textContent = "Xuất ảnh thất bại. Vui lòng thử lại.";
      }
    });
  });
}

updateReceipt();