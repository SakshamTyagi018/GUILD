# GUILD

**Together. Sorted.**

GUILD is a native-feeling Android application designed to simplify shared expense coordination among friends and small groups. It helps users organise group expenses, split bills, track contributions and coordinate reimbursements through a single interface.

Built using **Expo, React Native, TypeScript and Expo Router**.

## 1. Features

- **Four Primary Tabs:** Home, Groups, Activity and Profile.
- **UPI QR Scanning:** Scan and parse UPI QR codes with camera permission handling, confirmation and editing.
- **Flexible Bill Splitting:** Divide expenses equally or enter custom shares with accurate remainder distribution.
- **Group Management:** Create, edit and manage friends, groups and shared expense sessions.
- **Payment Coordination:** Generate payment invitations and reimbursement messages through the Android native share sheet.
- **UPI Payment Handoff:** Open compatible UPI apps using supported payment links.
- **Payment Status:** Track reported contributions and pending payment states.
- **Local Data Storage:** Save friends, groups, profiles and expense information on the device.

## 2. Technology Stack

| Technology   | Purpose                           |
| ------------ | --------------------------------- |
| React Native | Mobile application development    |
| Expo         | Development and build environment |
| TypeScript   | Application programming           |
| Expo Router  | Screen navigation                 |
| AsyncStorage | Local data persistence            |
| Python       | Expense data analysis             |
| CSV          | Structured expense records        |

## 3. Requirements

- Node.js 22.13+ (Node 22 LTS recommended)
- npm
- Android Studio with an Android emulator, or an Android phone with Expo Go

## 4. Installation and Setup

Clone the repository:

```bash
git clone <YOUR_GITHUB_REPOSITORY_URL>
cd GUILD
```

Install dependencies:

```bash
npm install
```

Check and align Expo dependencies:

```bash
npx expo install --fix
npx expo install --check
```

## 5. Run on Android

Run the application:

```bash
npm run android
```

Alternatively, start the Expo development server:

```bash
npx expo start
```

Scan the displayed QR code using Expo Go on an Android device.

**Note:** Camera scanning requires camera permission. Testing QR scanning on a physical Android device is recommended.

## 6. Testing and Code Quality

Run the TypeScript checks:

```bash
npm run typecheck
```

Run the automated tests:

```bash
npm test
```

The tests cover:

- Equal and custom expense split calculations.
- UPI QR parsing.
- Payment state transitions.

## 7. Python Expense Analysis

GUILD includes a Python script that reads the expense records from `data.csv` and generates useful summaries.

### Run the analysis

Make sure Python is installed and open the project directory in the terminal.

```bash
python analyze_expenses.py
```

### Sample execution output

```text
GUILD EXPENSE ANALYSIS

Total expense records : 20
Total group spending  : Rs. 13,470.00
Average bill amount   : Rs. 673.50

PAYER-WISE SPENDING
Rohit              Rs. 4,930.00
Saksham            Rs. 4,320.00
Suraj              Rs. 4,220.00

CATEGORY-WISE SPENDING
Beverages          Rs. 1,190.00
Food               Rs. 8,930.00
Snacks             Rs. 3,350.00
```

The script reads the CSV file and calculates:

- Total number of expense records.
- Total group spending.
- Average bill amount.
- Payer-wise spending.
- Category-wise spending.
- Recent expense records.

**Dataset note:** The currently included 20 records are illustrative sample data, not verified real-world transactions.

## 8. Project Structure

```text
GUILD/
│
├── app/                    # Application screens and navigation
├── src/                    # Application components and logic
├── tests/                  # Automated tests
├── screenshots/            # Application and fieldwork photographs
├── DEMO/                   # Application screen recording
├── ai-chats/               # AI conversation exports
│
├── research.md             # Problem research and existing solutions
├── fieldwork.md            # Field observation documentation
├── data.csv                # Expense records
├── analyze_expenses.py     # Python expense analysis
├── reflection.md           # Personal project reflection
├── README.md               # Project documentation
└── package.json            # Dependencies and scripts
```

## 9. Data and Payment Limitations

GUILD is currently a local application prototype.

- Data is stored locally on the device.
- There is no backend or cross-device synchronisation.
- There is no direct bank or payment-provider integration.
- Payment completion is not automatically verified.
- A reported payment remains unverified.
- WhatsApp messages are not sent automatically; the Android share sheet lets the organiser choose the recipient and application.
- UPI handoff requires a valid organiser UPI ID and a compatible installed application.
- QR scanning does not itself initiate a payment.
- Receipt OCR is not implemented.

GUILD does not store UPI PINs, OTPs or banking passwords.

## 10. Demo and Screenshots

The repository includes application screenshots and a screen recording in the `screenshots/` and `DEMO/` directories.

Screen recording:

`DEMO/SR-DEMO.mp4`

## 11. Project Objective

The objective of GUILD is to make shared expense coordination clearer and more organised by combining bill splitting, group management, contribution tracking and reimbursement coordination in one mobile application.

The project explores how a simple mobile workflow can reduce manual calculations and make shared expenses easier to manage.

---

**GUILD — Together. Sorted.**
