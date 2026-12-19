var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __commonJS = (cb, mod) => function __require() {
  return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
};
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// app/function-codes.cjs
var require_function_codes = __commonJS({
  "app/function-codes.cjs"(exports2, module2) {
    var rows = [
      ["010", "Municipal Body / All"],
      ["011", "Municipal Body / General Body"],
      ["012", "Municipal Body / Mayor / President"],
      ["013", "Municipal Body / Standing Committee"],
      ["014", "Municipal Body / Subject Committee"],
      ["015", "Municipal Body / Ward Committees"],
      ["016", "Municipal Body / Corporators / Councillors"],
      ["017", "Municipal Body / Municipal Secretary"],
      ["018", "Municipal Body / Municipal Elections"],
      ["019", "Municipal Body / Others"],
      ["020", "Commissioner / Chief Officer / All"],
      ["030", "General Administration / All"],
      ["031", "General Administration / General Administration"],
      ["032", "General Administration / Establishment Branch"],
      ["033", "General Administration / Public Relations"],
      ["034", "General Administration / Vigilance"],
      ["035", "General Administration / Record Room"],
      ["039", "General Administration / Others"],
      ["040", "Finance / Accounts / Audit / All"],
      ["041", "Finance / Accounts / Audit / Finance"],
      ["042", "Finance / Accounts / Audit / Budget"],
      ["043", "Finance / Accounts / Audit / Accounts"],
      ["044", "Finance / Accounts / Audit / Audit"],
      ["049", "Finance / Accounts / Audit / Others"],
      ["050", "Ward Administration / All"],
      ["060", "Election & Census / All"],
      ["070", "Common Services / All"],
      ["071", "Common Services / Public grievances"],
      ["072", "Common Services / Computerisation"],
      ["073", "Common Services / Common Stores"],
      ["074", "Common Services / Purchase"],
      ["075", "Common Services / Common Workshop"],
      ["076", "Common Services / Legal Services"],
      ["077", "Common Services / Estate Department"],
      ["078", "Common Services / Security Services"],
      ["079", "Common Services / Others"],
      ["080", "Common Activities of Municipal Body / All"],
      ["090", "Others / All"],
      ["110", "City Planning / All"],
      ["111", "City Planning / City and Town Planning"],
      ["112", "City Planning / Economic Planning"],
      ["113", "City Planning / GIS Survey & Mapping"],
      ["120", "Building Permission / All"],
      ["121", "Building Permission / Building Permissions / Regulations"],
      ["122", "Building Permission / Layout"],
      ["129", "Building Permission / Others"],
      ["130", "Encroachment of Public Lands / All"],
      ["131", "Encroachment of Public Lands / Municipal Lands"],
      ["132", "Encroachment of Public Lands / State Government Lands"],
      ["133", "Encroachment of Public Lands / State Public Sector Undertakings Land"],
      ["134", "Encroachment of Public Lands / Central Government Lands"],
      ["135", "Encroachment of Public Lands / Central Government Public Sector Undertakings Land"],
      ["136", "Encroachment of Public Lands / Wakf Board & Public Trust Land"],
      ["139", "Encroachment of Public Lands / Others"],
      ["140", "Unauthorised construction on Private Lands / All"],
      ["141", "Unauthorised construction on Private Lands / Trust & Wakfs Board"],
      ["150", "Heritage Conservation / All"],
      ["210", "Roads / All"],
      ["211", "Roads / Bridges and Fly Overs"],
      ["212", "Roads / Cement Concrete Roads"],
      ["213", "Roads / Cement Roads"],
      ["214", "Roads / Asphalt / Tar Roads"],
      ["215", "Roads / WBM Roads"],
      ["216", "Roads / Paver Blocks"],
      ["217", "Roads / Murrum Roads"],
      ["219", "Roads / Others"],
      ["220", "Pedestrian Facilities / All"],
      ["221", "Pedestrian Facilities / Pavements / Foot paths"],
      ["222", "Pedestrian Facilities / Causeways & Subways"],
      ["229", "Pedestrian Facilities / Others"],
      ["230", "Storm Water Drains / All"],
      ["231", "Storm Water Drains / Road Side Drains"],
      ["232", "Storm Water Drains / Nallah Works"],
      ["233", "Storm Water Drains / Flood Prevention Works"],
      ["234", "Storm Water Drains / Holding Ponds"],
      ["239", "Storm Water Drains / Others"],
      ["240", "Street Lighting / All"],
      ["241", "Street Lighting / Street Lightings"],
      ["242", "Street Lighting / Traffic Signals"],
      ["249", "Street Lighting / Others"],
      ["250", "Parking Facilities / All"],
      ["251", "Parking Facilities / Parking Facilities"],
      ["259", "Parking Facilities / Others"],
      ["260", "Central Verge / All"],
      ["270", "Traffic Islands / All"],
      ["280", "Street Furniture / All"],
      ["310", "Piped Water Supply / All"],
      ["311", "Piped Water Supply / Water Source"],
      ["312", "Piped Water Supply / Purchase of Water"],
      ["313", "Piped Water Supply / Transmission Mains"],
      ["314", "Piped Water Supply / Water Treatment"],
      ["315", "Piped Water Supply / ESR / GSR"],
      ["316", "Piped Water Supply / Distribution Pipelines"],
      ["319", "Piped Water Supply / Others"],
      ["320", "Other Water Supply / All"],
      ["321", "Other Water Supply / Tankers Supply"],
      ["322", "Other Water Supply / Tubewells"],
      ["323", "Other Water Supply / Open wells"],
      ["324", "Other Water Supply / Ground Water Services"],
      ["325", "Other Water Supply / Small Piped Water Supply"],
      ["329", "Other Water Supply / Others"],
      ["330", "Sewerage and Sullage / All"],
      ["331", "Sewerage and Sullage / Sewage Treatment Plant"],
      ["332", "Sewerage and Sullage / Sewage Lines"],
      ["333", "Sewerage and Sullage / Sewage Pumping Stations"],
      ["339", "Sewerage and Sullage / Others"],
      ["340", "Solid Waste Management / All"],
      ["341", "Solid Waste Management / Collection & Transportation"],
      ["342", "Solid Waste Management / Secondary Storage"],
      ["343", "Solid Waste Management / Road Cleaning"],
      ["344", "Solid Waste Management / Litter Bins"],
      ["345", "Solid Waste Management / Cleaning of Gutters, Nallahs etc."],
      ["346", "Solid Waste Management / Waste Processing"],
      ["347", "Solid Waste Management / Dumping Grounds"],
      ["349", "Solid Waste Management / Others"],
      ["350", "Public Conveniences / All"],
      ["351", "Public Conveniences / Public Washing Places"],
      ["352", "Public Conveniences / Public Toilets in slums"],
      ["353", "Public Conveniences / Toilets in Public Places"],
      ["354", "Public Conveniences / Urinals in Public Places"],
      ["355", "Public Conveniences / Mobile Toilets"],
      ["356", "Public Conveniences / Mobile Urinals"],
      ["359", "Public Conveniences / Others"],
      ["410", "Licensing Services / All"],
      ["411", "Licensing Services / Hotels"],
      ["412", "Licensing Services / Clinics, Hospitals & Nursing Homes etc."],
      ["413", "Licensing Services / Industry"],
      ["414", "Licensing Services / Shops & Profession"],
      ["415", "Licensing Services / Trade"],
      ["416", "Licensing Services / Hawkers"],
      ["417", "Licensing Services / Storage"],
      ["418", "Licensing Services / Explosives"],
      ["419", "Licensing Services / Others"],
      ["420", "Foods and Drugs / All"],
      ["430", "Shops and Establishment / All"],
      ["440", "Municipal Markets / All Municipal Markets"],
      ["441", "Municipal Markets / General Municipal Markets"],
      ["442", "Municipal Markets / Vegetables and Fruit Markets"],
      ["443", "Municipal Markets / Meat and Fish Markets"],
      ["444", "Municipal Markets / Weekly Markets"],
      ["445", "Municipal Markets / Hawking Zones"],
      ["449", "Municipal Markets / Others"],
      ["450", "Municipal Property on Rent / All"],
      ["451", "Municipal Property on Rent / Shopping Premises"],
      ["452", "Municipal Property on Rent / Office Premises"],
      ["453", "Municipal Property on Rent / Industrial Premises"],
      ["454", "Municipal Property on Rent / Other Premises"],
      ["455", "Municipal Property on Rent / Grounds"],
      ["456", "Municipal Property on Rent / Street Premises"],
      ["457", "Municipal Property on Rent / Other Open Spaces"],
      ["458", "Municipal Property on Rent / Aerial projection on Municipal Lands"],
      ["459", "Municipal Property on Rent / Others"],
      ["460", "Advertising on Municipal Property / All"],
      ["510", "Community Amenities / All"],
      ["511", "Community Amenities / Community Halls"],
      ["512", "Community Amenities / Marriage Halls"],
      ["513", "Community Amenities / Rest House"],
      ["514", "Community Amenities / Dharamshala / Sarai"],
      ["519", "Community Amenities / Others"],
      ["520", "Art & Culture / All"],
      ["521", "Art & Culture / Library"],
      ["522", "Art & Culture / Art Gallery"],
      ["523", "Art & Culture / Museum"],
      ["524", "Art & Culture / Public Festivals"],
      ["529", "Art & Culture / Others"],
      ["530", "Recreation / All"],
      ["531", "Recreation / Auditorium"],
      ["532", "Recreation / Open Theatre"],
      ["539", "Recreation / Others"],
      ["540", "Sports / All"],
      ["541", "Sports / Playgrounds"],
      ["542", "Sports / Stadiums"],
      ["543", "Sports / Gymnasium"],
      ["544", "Sports / Swimming Pool"],
      ["545", "Sports / Open Grounds"],
      ["546", "Sports / Events (Competition)"],
      ["549", "Sports / Others"],
      ["550", "Parks & Gardens / All"],
      ["551", "Parks & Gardens / Parks & Gardens"],
      ["552", "Parks & Gardens / Nurseries"],
      ["553", "Parks & Gardens / Lakes and Ponds"],
      ["554", "Parks & Gardens / Roadside Plantation"],
      ["555", "Parks & Gardens / Rotaries / Islands"],
      ["556", "Parks & Gardens / Open Spaces (Mangroves, Forests etc.)"],
      ["557", "Parks & Gardens / Rivers & Ghats"],
      ["558", "Parks & Gardens / Zoos"],
      ["559", "Parks & Gardens / Others"],
      ["560", "Environment Conservation / All Environment Conservation"],
      ["561", "Environment Conservation / Air Pollution Control"],
      ["562", "Environment Conservation / Noise Pollution Control"],
      ["566", "Environment Conservation / Wet lands"],
      ["569", "Environment Conservation / Others"],
      ["570", "Tourism Development / All"],
      ["580", "Burial and Cremations / All"],
      ["581", "Burial and Cremations / Crematorium"],
      ["582", "Burial and Cremations / Burial Grounds (Christian)"],
      ["583", "Burial and Cremations / Muslim Cemetery"],
      ["589", "Burial and Cremations / Others"],
      ["610", "Hospital Services / All"],
      ["611", "Hospital Services / General OPD"],
      ["612", "Hospital Services / Speciality Services"],
      ["613", "Hospital Services / IPD"],
      ["614", "Hospital Services / ICCU"],
      ["615", "Hospital Services / Operation Theatres"],
      ["616", "Hospital Services / Investigation Services"],
      ["617", "Hospital Services / Medicines"],
      ["618", "Hospital Services / Linen / Diet etc."],
      ["619", "Hospital Services / Others"],
      ["620", "Public Health Services / All"],
      ["621", "Public Health Services / Primary Health Centres"],
      ["622", "Public Health Services / School Health"],
      ["623", "Public Health Services / MCH Services"],
      ["624", "Public Health Services / Water Quality Monitoring"],
      ["629", "Public Health Services / Others"],
      ["630", "National Health Programmes / All"],
      ["631", "National Health Programmes / Family Planning"],
      ["632", "National Health Programmes / Malaria Control"],
      ["633", "National Health Programmes / Immunisation"],
      ["634", "National Health Programmes / Pulse Polio"],
      ["635", "National Health Programmes / T.B. Control"],
      ["636", "National Health Programmes / Leprosy"],
      ["639", "National Health Programmes / Others"],
      ["640", "Vital Statistics (Birth & Death) / All"],
      ["660", "Animal Control Services / All"],
      ["661", "Animal Control Services / Cattle Pounding"],
      ["662", "Animal Control Services / Dog Control"],
      ["663", "Animal Control Services / Mosquito Control"],
      ["664", "Animal Control Services / Rodent Control"],
      ["665", "Animal Control Services / Pig Control"],
      ["666", "Animal Control Services / Poultry & birds"],
      ["669", "Animal Control Services / Others"],
      ["670", "Veterinary Services / All"],
      ["671", "Veterinary Services / Slaughter Houses"],
      ["672", "Veterinary Services / Veterinary Dispensary"],
      ["679", "Veterinary Services / Others"],
      ["710", "Urban Poverty Alleviation / All"],
      ["720", "Social Welfare / All"],
      ["721", "Social Welfare / Welfare of Women"],
      ["722", "Social Welfare / Welfare of Children"],
      ["723", "Social Welfare / Welfare of Aged"],
      ["724", "Social Welfare / Welfare of Handicapped"],
      ["725", "Social Welfare / Welfare of SC/ST"],
      ["730", "Slum Improvements / All"],
      ["740", "Housing / All"],
      ["810", "Disaster Management / All"],
      ["811", "Disaster Management / Fire Services"],
      ["812", "Disaster Management / Fire Safety"],
      ["813", "Disaster Management / Fire Services Outside Municipal Area"],
      ["814", "Disaster Management / Natural Calamities"],
      ["819", "Disaster Management / Others"],
      ["820", "Education / All"],
      ["821", "Education / Education Services"],
      ["822", "Education / Balwadis / Anganwadis"],
      ["823", "Education / Primary Schools"],
      ["824", "Education / Secondary Schools"],
      ["825", "Education / Higher Secondary Education"],
      ["826", "Education / Vocational Education (Diploma, Certificate)"],
      ["827", "Education / Higher Education (Degree)"],
      ["828", "Education / Medical Education"],
      ["829", "Education / Adult Literacy"],
      ["830", "Municipal Transport / All"],
      ["831", "Municipal Transport / Bus Services"],
      ["832", "Municipal Transport / Rail"],
      ["833", "Municipal Transport / Water"],
      ["834", "Municipal Transport / Air"],
      ["835", "Municipal Transport / Sky Bus"],
      ["840", "Electric Supply / All"],
      ["850", "Air Transport / All"],
      ["910", "Consolidated Tax on Property / All Property Taxes"],
      ["911", "Consolidated Tax on Property / General Tax"],
      ["912", "Consolidated Tax on Property / General Water Tax"],
      ["913", "Consolidated Tax on Property / Lighting Tax"],
      ["914", "Consolidated Tax on Property / General Sanitary Tax"],
      ["915", "Consolidated Tax on Property / Special Latrine Tax"],
      ["916", "Consolidated Tax on Property / Fire Tax"],
      ["917", "Consolidated Tax on Property / Environment Tax"],
      ["919", "Consolidated Tax on Property / Others"],
      ["920", "Advertisement Tax / All"],
      ["930", "Taxes on Performances & Shows / All"],
      ["940", "Voluntary Municipal Taxes / All"],
      ["941", "Voluntary Municipal Taxes / Tax on Animals"],
      ["942", "Voluntary Municipal Taxes / Tax on Vehicles"],
      ["943", "Voluntary Municipal Taxes / Special Sanitary Tax"],
      ["944", "Voluntary Municipal Taxes / Drainage Tax"],
      ["945", "Voluntary Municipal Taxes / Special Water Tax"],
      ["946", "Voluntary Municipal Taxes / Tax on Pilgrims"],
      ["947", "Voluntary Municipal Taxes / Special Education Tax"],
      ["948", "Voluntary Municipal Taxes / Tree Tax"],
      ["949", "Voluntary Municipal Taxes / Others"],
      ["970", "Tolls / Entry Tax / All"],
      ["971", "Tolls / Entry Tax / Toll"],
      ["972", "Tolls / Entry Tax / Entry Tax"],
      ["980", "State Government Cesses / All"],
      ["981", "State Government Cesses / Education Cess"],
      ["982", "State Government Cesses / EGS Cess"],
      ["983", "State Government Cesses / Large Premises Cess"],
      ["989", "State Government Cesses / Other Cess"],
      ["990", "Other Taxes / All"]
    ];
    var FUNCTION_CODES2 = rows.map(([code, name]) => ({ code, name, source: "Appendix IA" }));
    module2.exports = { FUNCTION_CODES: FUNCTION_CODES2 };
  }
});

// app/budget-parts.cjs
var require_budget_parts = __commonJS({
  "app/budget-parts.cjs"(exports2, module2) {
    var BUDGET_PARTS2 = ["Revenue receipt", "Revenue expenditure", "Capital receipt", "Capital expenditure"];
    function expenditureBudget2(budget) {
      return !budget.budgetType || budget.budgetType.endsWith("expenditure");
    }
    function acceptsObject(part, category) {
      if (part === "Revenue receipt") return category === "Revenue receipts";
      if (part === "Revenue expenditure") return category === "Revenue expenses";
      return BUDGET_PARTS2.includes(part);
    }
    module2.exports = { BUDGET_PARTS: BUDGET_PARTS2, expenditureBudget: expenditureBudget2, acceptsObject };
  }
});

// app/payment-rules.ts
var payment_rules_exports = {};
__export(payment_rules_exports, {
  FUNCTIONS: () => FUNCTIONS,
  FUNDS: () => FUNDS,
  OBJECTS: () => OBJECTS,
  RECOVERIES: () => RECOVERIES,
  ROLES: () => ROLES,
  STAGES: () => STAGES,
  account: () => account,
  amount: () => amount,
  apply: () => apply,
  budgetUsed: () => budgetUsed,
  emptyState: () => emptyState,
  event: () => event,
  fy: () => fy,
  validate: () => validate,
  visibleState: () => visibleState
});
module.exports = __toCommonJS(payment_rules_exports);
var import_function_codes = __toESM(require_function_codes());
var import_budget_parts = __toESM(require_budget_parts());
var ROLES = { hod: "Head of Department", auditor: "Internal Auditor", accounts: "Accounts Officer", chief: "Chief Officer", cashier: "Cashier" };
var STAGES = { draft: "Draft", auditor: "Internal audit", accounts: "Accounts review", chief: "Chief approval", approved: "Ready for payment", returned: "Returned", paid: "Paid" };
var FUNCTIONS = import_function_codes.FUNCTION_CODES.map((x) => [x.code, x.name, 0]);
var OBJECTS = [
  ["2211", "Water Charges", 106],
  ["2212", "Electricity Charges", 106],
  ["2213", "Expenditure on Refreshment", 106],
  ["2214", "Printing and Stationery", 106],
  ["2215", "Purchases of Office Consumables", 106],
  ["2216", "Insurance of Property", 106],
  ["2219", "Other Office Expenses", 106],
  ["2221", "Telephones", 106],
  ["2222", "Mobiles", 106],
  ["2223", "Fax and Telegrams", 106],
  ["2271", "Audit Fees", 108],
  ["2272", "Legal Fees", 108],
  ["2273", "Engineering Services", 108],
  ["2274", "Other Professionals", 108],
  ["2279", "Other Fees", 108],
  ["2281", "General Advertisements", 108],
  ["2282", "Publicity of Schemes", 108],
  ["2283", "Advertisements on Special Occasions", 108],
  ["2310", "Interest on Loan from GoI", 109],
  ["2320", "Interest on Loan from GoM", 109],
  ["2330", "Interest on Loan from Bank", 109],
  ["2340", "Bank Charges", 109],
  ["2410", "Repairs: Lands", 109],
  ["2420", "Repairs: Buildings & Premises", 109],
  ["2431", "Repairs: Bridges", 109],
  ["2432", "Repairs: Gutters & Nallahs", 109],
  ["2433", "Repairs: Roads & Foot Paths", 109],
  ["2434", "Repairs: Toilets", 109],
  ["2440", "Repairs: Plant and Machineries", 109],
  ["2450", "Repairs: Electrical Installations", 110],
  ["2460", "Repairs: Vehicles", 110],
  ["2470", "Repairs: Office Equipment / Computers", 110],
  ["2480", "Repairs: Furniture and Fixtures", 110],
  ["2490", "Repairs: Other Assets", 110],
  ["2510", "Purchase of Water for Supply", 111],
  ["2520", "Purchase of Consumables", 111],
  ["2531", "Books for Distribution to Public", 111],
  ["2532", "Medicines for Distribution to Public", 111],
  ["2533", "Water Meters", 111],
  ["2540", "Maintenance of Premises (other than R&M)", 111],
  ["2550", "Works & Operation Contract", 111],
  ["2560", "Hire Charges", 111],
  ["2571", "Felicitations and Functions", 111],
  ["2572", "Security Expenses", 111],
  ["2579", "Other Programme Expenses", 111],
  ["2580", "Municipal and Other Government Taxes", 111]
];
var FUNDS = ["General Fund", "Education Fund", "Transport Fund", "Water Supply and Sewerage Fund", "General Provident Fund", "Pension Fund", "Tree Authority Fund", "Salary Reserve Fund", "Woman and Child Welfare Fund", "Economically Weaker Section Fund", "Sinking Fund"];
var RECOVERIES = [["3620", "Security Deposits", 122], ["3670", "Deductions", 122], ["3819", "Other Recoveries on Behalf of Government", 123]];
function emptyState() {
  return { settings: { name: "Municipal Council", delegation: "", softwareAuthority: "", languageOrder: "" }, members: [], departments: ["Public Works", "Water Supply", "Sanitation", "General Administration", "Street Lighting", "Education", "Health"], bills: [], vouchers: [], budgets: [], events: [] };
}
function fy(date) {
  const d = /* @__PURE__ */ new Date(date + "T12:00:00Z");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !Number.isFinite(+d) || d.toISOString().slice(0, 10) !== date) throw Error("Enter a valid date.");
  const y = d.getUTCFullYear() - (d.getUTCMonth() < 3 ? 1 : 0);
  return `${y}-${String(y + 1).slice(-2)}`;
}
function amount(v) {
  const gross = v.lines.reduce((s, l) => s + Math.round(l.qty * l.rate), 0), deductions = v.deductions.reduce((s, d) => s + d.amount, 0), beforeRound = gross - deductions, net = Math.round(beforeRound / 100) * 100;
  if (![gross, deductions, net].every(Number.isSafeInteger) || gross > 1e12 || deductions > 1e12) throw Error("Voucher totals exceed the supported monetary range.");
  return { gross, deductions, net, rounding: net - beforeRound };
}
var account = (v) => v.functionCode + v.objectCode;
function budgetUsed(s, b, exclude = "") {
  return b.openingUsed + s.vouchers.filter((v) => v.id !== exclude && account(v) === b.account && v.fund === b.fund && fy(v.date) === b.fy && !["returned", "draft"].includes(v.status)).reduce((n, v) => n + amount(v).gross, 0);
}
function event(m, action, note = "", voucherId) {
  return { id: crypto.randomUUID(), at: (/* @__PURE__ */ new Date()).toISOString(), actor: m.name, actorId: m.id, role: m.role, action, note, voucherId };
}
function text(v, max = 300) {
  if (typeof v !== "string" || !v.trim() || v.length > max) throw Error(`A required text field is missing or exceeds ${max} characters.`);
  return v.trim();
}
function money(v) {
  if (!Number.isSafeInteger(v) || Number(v) < 0 || Number(v) > 1e12) throw Error("Enter a valid non-negative amount in paise.");
  return Number(v);
}
function access(m, v) {
  if (m.role === "hod" && m.department !== v.department) throw Error("This voucher belongs to another department.");
}
function validate(s, v) {
  const bill = s.bills.find((b2) => b2.id === v.billId);
  if (!bill || bill.department !== v.department) throw Error("Select a bill registered by the Accounts Officer (Form 13).");
  if (bill.payee !== v.payee || bill.invoice !== v.invoice) throw Error("Payee and invoice must match the bill register.");
  text(v.workOrder, 80);
  text(v.sanction, 160);
  text(v.ward, 60);
  text(v.functionary, 80);
  fy(v.date);
  if (v.date < bill.date || v.date > (/* @__PURE__ */ new Date()).toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" })) throw Error("Voucher date must be on or after the bill and cannot be in the future.");
  if (!FUNCTIONS.some((x) => x[0] === v.functionCode) || !/^[0-9]{4}$/.test(v.objectCode)) throw Error("Choose a valid Appendix IA function and enter a four-digit object code. Appendix IB validation will be applied after import.");
  if (!FUNDS.includes(v.fund)) throw Error("Choose a prescribed fund.");
  if (!["First", "Running", "Final"].includes(v.kind)) throw Error("Choose First, Running or Final bill.");
  if (!v.lines?.length || v.lines.length > 50) throw Error("Enter between one and 50 voucher item lines.");
  v.lines.forEach((l) => {
    text(l.description, 600);
    text(l.unit, 30);
    money(l.rate);
    if (!Number.isFinite(l.qty) || l.qty <= 0 || l.qty > 1e7) throw Error("Quantity must be greater than zero.");
  });
  if (!v.deductions || v.deductions.length > 50) throw Error("Use up to 50 itemised deductions or recoveries.");
  v.deductions.forEach((d) => {
    text(d.name, 150);
    text(d.basis, 600);
    if (!/^\d{7}$/.test(d.code) || !FUNCTIONS.some((x) => x[0] === d.code.slice(0, 3)) || !(d.code[3] === "3" || d.code.slice(3, 5) === "47")) throw Error("Every recovery needs a verified liability or loan/advance account head.");
    money(d.amount);
  });
  const a = amount(v);
  if (a.gross <= 0 || a.deductions > a.gross || a.net <= 0) throw Error("The bill must have a positive net amount; deductions cannot exceed gross.");
  if (!v.measurement.trim() || !v.stock.trim()) throw Error("Enter measurement and stock book references, or a reason why each is not applicable.");
  if (v.kind !== "First" && !v.previousPayments.trim()) throw Error("Running and final bills require the prior payment and retention schedule (rule 154).");
  if (v.kind === "Final" && !v.completion.trim()) throw Error("Final bills require completion / asset-ready / defect liability details (rule 155).");
  if (!v.checks) throw Error("Confirm the HOD verification checklist.");
  const b = s.budgets.find((b2) => (0, import_budget_parts.expenditureBudget)(b2) && b2.account === account(v) && b2.fund === v.fund && b2.fy === fy(v.date));
  if (!b) throw Error("No sanctioned budget exists for this account, fund and financial year.");
  if (b.amount - budgetUsed(s, b, v.id) < a.gross) throw Error("Insufficient uncommitted budget.");
}
function apply(s, m, action, p) {
  const now = (/* @__PURE__ */ new Date()).toISOString();
  if (!m.active) throw Error("Your access is disabled.");
  if (action === "settings") {
    if (m.role !== "chief") throw Error("Only the Chief Officer can configure the council.");
    s.settings = { name: text(p.name, 100), delegation: text(p.delegation, 200), softwareAuthority: String(p.softwareAuthority || "").slice(0, 200), languageOrder: String(p.languageOrder || "").slice(0, 200) };
    s.events.push(event(m, "Council settings updated"));
    return s;
  }
  if (action === "department") {
    if (m.role !== "chief") throw Error("Only the Chief Officer can add departments.");
    const name = text(p.name, 70);
    if (s.departments.includes(name)) throw Error("Department already exists.");
    s.departments.push(name);
    s.events.push(event(m, "Department added", name));
    return s;
  }
  if (action === "member") {
    if (m.role !== "chief") throw Error("Only the Chief Officer can manage access.");
    if (!Object.keys(ROLES).includes(p.role)) throw Error("Choose a valid role.");
    const email = text(p.email, 150).toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw Error("Enter a valid email.");
    if (s.members.some((x) => x.email === email)) throw Error("An access record for this email already exists.");
    if (p.role === "hod" && !s.departments.includes(p.department)) throw Error("Choose a department.");
    s.members.push({ id: crypto.randomUUID(), email, name: text(p.name, 100), role: p.role, department: p.role === "hod" ? p.department : "All departments", active: true });
    s.events.push(event(m, "Staff access added", `${email} \xB7 ${ROLES[p.role]}`));
    return s;
  }
  if (action === "toggleMember") {
    if (m.role !== "chief") throw Error("Only the Chief Officer can manage access.");
    const target = s.members.find((x) => x.id === p.id);
    if (!target || target.id === m.id) throw Error("Your own account cannot be disabled.");
    target.active = !target.active;
    s.events.push(event(m, target.active ? "Staff access enabled" : "Staff access disabled", target.email));
    return s;
  }
  if (action === "bill") {
    if (m.role !== "accounts") throw Error("Bills are first registered by the Accounts Department (rule 145).");
    if (!s.departments.includes(p.department)) throw Error("Choose a department.");
    const invoice = text(p.invoice, 70), payee = text(p.payee, 100);
    if (s.bills.some((b2) => b2.invoice.toLowerCase() === invoice.toLowerCase() && b2.payee.toLowerCase() === payee.toLowerCase())) throw Error("This payee / invoice is already registered.");
    fy(p.date);
    fy(p.received);
    if (p.received < p.date) throw Error("Receipt date cannot precede the invoice.");
    const period = p.received.slice(5, 7) + p.received.slice(2, 4), seq = s.bills.filter((b2) => b2.received.slice(0, 7) === p.received.slice(0, 7)).length + 1;
    const b = { id: crypto.randomUUID(), number: `${seq}-${period}`, invoice, payee, date: p.date, received: p.received, department: p.department };
    s.bills.push(b);
    s.events.push(event(m, "Bill registered", `${b.number} \xB7 ${payee}`));
    return s;
  }
  if (action === "budget") {
    if (m.role !== "accounts") throw Error("Only Accounts can record sanctioned budget allocations.");
    const { account: account2, budgetType, fund, fy: year, amount: amount2, openingUsed, sanction } = p;
    if (!/^\d{7}$/.test(account2) || !import_budget_parts.BUDGET_PARTS.includes(budgetType)) throw Error("Choose an account and budget part.");
    if (!FUNDS.includes(fund) || !/^\d{4}-\d{2}$/.test(year)) throw Error("Choose a fund and financial year.");
    money(amount2);
    money(openingUsed);
    text(sanction, 160);
    if (amount2 < openingUsed) throw Error("Opening utilisation exceeds the allocation.");
    if (s.budgets.some((b) => b.account === account2 && b.fund === fund && b.fy === year)) throw Error("Allocation exists. Reappropriation requires a separate authorised process.");
    s.budgets.push({ id: crypto.randomUUID(), account: account2, functionCode: account2.slice(0, 3), objectCode: account2.slice(3), budgetType, fund, fy: year, amount: amount2, openingUsed, sanction });
    s.events.push(event(m, "Sanctioned budget recorded", account2 + " \xB7 " + sanction));
    return s;
  }
  if (action === "saveVoucher") {
    if (m.role !== "hod") throw Error("Only an HOD can prepare vouchers.");
    const bill = s.bills.find((b) => b.id === p.billId && b.department === m.department);
    if (!bill) throw Error("Select a registered bill for your department.");
    let v2 = s.vouchers.find((v3) => v3.id === p.id);
    if (v2) {
      access(m, v2);
      if (v2.creator !== m.id || !["draft", "returned"].includes(v2.status)) throw Error("Only your own draft / returned voucher may be revised.");
      if (v2.version !== p.version) throw Error("This voucher changed. Refresh before editing.");
    } else {
      if (s.vouchers.some((v3) => v3.billId === bill.id)) throw Error("A voucher already exists for this bill.");
    }
    const allowed = ["date", "workOrder", "sanction", "kind", "functionCode", "objectCode", "fund", "ward", "functionary", "lines", "deductions", "measurement", "stock", "previousPayments", "completion", "checks", "attachments"];
    const fields = {};
    allowed.forEach((k) => fields[k] = p[k]);
    const next = { ...fields, id: v2?.id || crypto.randomUUID(), ref: v2?.ref || `PV-${fy(p.date)}/${String(s.vouchers.length + 1).padStart(4, "0")}`, billId: bill.id, payee: bill.payee, invoice: bill.invoice, department: bill.department, status: "draft", creator: m.id, created: v2?.created || now, updated: now, version: (v2?.version || 0) + 1, history: [...v2?.history || [], event(m, v2 ? "Draft revised" : "Draft created", "", v2?.id)] };
    if (!Array.isArray(next.lines) || !Array.isArray(next.deductions) || !Array.isArray(next.attachments)) throw Error("Invalid voucher data.");
    const audit = next.history[next.history.length - 1];
    audit.voucherId = next.id;
    if (v2) {
      const { history, ...before } = v2;
      audit.before = JSON.stringify(before);
      audit.note = "Previous voucher values retained in the original-record snapshot.";
      s.vouchers[s.vouchers.indexOf(v2)] = next;
    } else s.vouchers.push(next);
    s.events.push(audit);
    return s;
  }
  const v = s.vouchers.find((v2) => v2.id === p.id);
  if (!v) throw Error("Voucher not found.");
  access(m, v);
  if (v.version !== p.version) throw Error("The voucher changed in another session. Refresh and review it again.");
  let note = String(p.note || "").trim().slice(0, 1e3);
  if (action === "submit") {
    if (m.role !== "hod" || v.creator !== m.id || v.status !== "draft") throw Error("Only the preparing HOD can submit a draft.");
    validate(s, v);
    v.status = "auditor";
    note = "HOD verified claim, sanction, updated deduction basis, measurements, prior bills and budget.";
  } else if (action === "approve") {
    if (m.role !== v.status || !["auditor", "accounts", "chief"].includes(v.status)) throw Error("This voucher is not assigned to your approval stage.");
    if (v.history.some((e2) => e2.action === "approve" && e2.actorId === m.id && e2.role !== m.role)) throw Error("Approval stages require distinct officers.");
    validate(s, v);
    if (!p.confirm) throw Error("Confirm that the required checks are complete.");
    if (m.role === "accounts") {
      v.journalRef = text(p.journalRef, 100);
      note = text(note, 1e3);
    }
    if (m.role === "chief") {
      v.delegation = text(p.delegation || s.settings.delegation, 200);
      if (!s.settings.softwareAuthority) throw Error("Record Government / DMA software authorisation under rule 480 in Council settings before final live approval.");
    }
    v.status = m.role === "auditor" ? "accounts" : m.role === "accounts" ? "chief" : "approved";
  } else if (action === "return") {
    if (m.role !== v.status || !["auditor", "accounts", "chief"].includes(v.status)) throw Error("Only the assigned reviewer can return this voucher.");
    note = text(note, 1e3);
    v.status = "returned";
  } else if (action === "pay") {
    if (m.role !== "cashier" || v.status !== "approved") throw Error("Only the separate Cashier can record payment after all approvals.");
    if (!v.delegation || !v.journalRef) throw Error("Final sanction and journal references are required.");
    if (!["Bank", "Cash"].includes(p.mode)) throw Error("Choose a payment mode.");
    fy(p.date);
    if (p.date > (/* @__PURE__ */ new Date()).toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" })) throw Error("Payment date cannot be in the future.");
    if (p.date < v.date || p.date < new Date(v.updated).toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" })) throw Error("Payment cannot precede the voucher or final approval.");
    const bankCode = p.mode === "Bank" ? text(p.bankCode, 8) : "";
    if (bankCode && !/^\d{1,8}$/.test(bankCode)) throw Error("Bank account code must be numeric.");
    const period = p.date.slice(5, 7) + p.date.slice(2, 4), prefix = p.mode === "Cash" ? "C" : `B${bankCode}`, seq = s.vouchers.filter((x) => x.payment?.mode === p.mode && x.payment?.bankCode === bankCode && x.payment.date.slice(0, 7) === p.date.slice(0, 7)).length + 1;
    const reference = text(p.reference, 100);
    if (s.vouchers.some((x) => x.payment?.mode === p.mode && x.payment?.reference.toUpperCase() === reference.toUpperCase() && x.payment?.bankCode === bankCode)) throw Error("This payment reference was already recorded.");
    v.payment = { mode: p.mode, reference, date: p.date, bankCode, voucherNumber: `${prefix}${String(seq).padStart(4, "0")}${period}`, cashbook: text(p.cashbook, 100), receiver: text(p.receiver, 100) };
    v.status = "paid";
    note = `Net payment ${amount(v).net / 100}; ${p.mode} ${reference}; ${v.payment.cashbook}`;
  } else throw Error("Unknown action.");
  v.version++;
  v.updated = now;
  const e = event(m, action, note, v.id);
  v.history.push(e);
  s.events.push(e);
  return s;
}
function visibleState(s, m) {
  if (m.role === "hod") return { ...s, members: s.members.filter((x) => x.id === m.id), bills: s.bills.filter((b) => b.department === m.department), vouchers: s.vouchers.filter((v) => v.department === m.department), budgets: s.budgets.map((b) => ({ ...b, openingUsed: b.openingUsed + s.vouchers.filter((v) => v.department !== m.department && account(v) === b.account && v.fund === b.fund && fy(v.date) === b.fy && !["draft", "returned"].includes(v.status)).reduce((n, v) => n + amount(v).gross, 0) })), events: s.events.filter((e) => e.voucherId && s.vouchers.some((v) => v.id === e.voucherId && v.department === m.department)) };
  return { ...s, members: m.role === "chief" ? s.members : [] };
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  FUNCTIONS,
  FUNDS,
  OBJECTS,
  RECOVERIES,
  ROLES,
  STAGES,
  account,
  amount,
  apply,
  budgetUsed,
  emptyState,
  event,
  fy,
  validate,
  visibleState
});
