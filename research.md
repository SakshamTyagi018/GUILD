# GUILD — Problem Research and Solution Analysis

**Project Name:** GUILD  
**Tagline:** Together. Sorted.  
**Document Type:** Initial Problem Research  
**Project Category:** Mobile Application / Expense Coordination  
**Platform:** Android  
**Technology:** React Native, Expo, TypeScript

---

## 1. Introduction and Background

Sharing expenses is a common part of everyday social activities. Friends often visit cafeterias, restaurants, food corners and other places together. Although the group shares the experience, payment responsibilities are not always distributed equally at the time of purchase.

In many situations, one member pays the entire bill on behalf of the group. The remaining members are expected to contribute their respective shares afterwards. This creates a need to calculate individual contributions, communicate payment requests and remember which members have completed their payments.

The initial idea for GUILD emerged from personal experiences involving visits to cafeterias and food outlets with my brother and friend Suraj. In these situations, one person generally handles the bill, while dividing the expense and requesting money from everyone afterwards can feel uncomfortable.

This observation led to the exploration of a mobile application that could make group expense coordination more organised, transparent and convenient.

## 2. Problem Statement

The problem being explored is the lack of a simple, consistent expense-coordination workflow in everyday small-group outings.

The main difficulties identified through personal experience include:

1. **Single-person payment responsibility:** One member often pays the complete bill, temporarily taking responsibility for the group's shared expense.

2. **Uncomfortable reimbursement requests:** Asking friends individually for their contributions can sometimes feel awkward, particularly when there is no structured way to communicate the amount.

3. **Manual calculation:** Dividing the total bill among multiple people requires calculations, especially when members have different orders or contributions.

4. **Unclear payment status:** When contributions are handled through informal conversations, it can become difficult to remember who has paid, who has contributed partially and who still has an outstanding amount.

5. **Lack of a consistent workflow:** The group may use messaging applications and UPI payment applications separately, requiring multiple steps to coordinate one shared expense.

The objective is to explore a solution that connects expense entry, fair splitting, contribution requests and payment-status tracking in one mobile application.

## 3. Target Users and Usage Context

### 3.1 Primary Target Users

GUILD is initially designed for:

- Groups of friends who regularly visit cafeterias and food outlets.
- Students who share expenses during outings.
- Small groups that take turns paying for common expenses.
- People who want to divide bills using equal or individual contributions.
- Groups that prefer using their existing UPI applications for payments.

### 3.2 Initial Problem Discovery

The initial problem discovery came from my own experience with my brother and friend Suraj.

During group visits to food outlets, one person often handles the payment. The group may intend to divide the expense fairly, but asking everyone to calculate and send their contribution afterwards introduces an additional coordination step.

The difficulty is not necessarily the calculation alone. It also involves communication, remembering outstanding contributions and making the reimbursement process comfortable.

This personal experience provides the starting point for the project. It should not be treated as a representative survey of all students or social groups. Further structured fieldwork and feedback are needed to validate how frequently these problems occur among other users.

### 3.3 Example Usage Scenario

Consider a group of three friends visiting a food outlet.

The total bill is ₹900, and one member pays the complete amount at the counter.

If the expense is shared equally, each member's contribution is ₹300.

The person who paid the bill must communicate the individual amounts and collect the remaining contributions.

If one friend sends ₹100 initially and the remaining ₹200 later, the group also needs a way to track the partial contribution accurately.

GUILD explores a workflow in which the organiser can create the expense, calculate each person's share and maintain a record of contributions.

_Note: This is an illustrative scenario, not a recorded survey result._

## 4. Existing Solutions and Competitive Research

Before proposing a new application, it is important to understand the capabilities of existing products. GUILD does not claim to be the first expense-splitting application. Instead, it explores a particular workflow for coordinating small-group outings.

### 4.1 Solution One — Splitwise

**Official Website:** https://www.splitwise.com/

Splitwise is an established expense-sharing application designed to help friends, roommates, families and travel groups manage shared expenses.

Its publicly documented features include:

- Creating groups and adding friends.
- Recording shared expenses and debts.
- Equal and unequal expense splitting.
- Percentage-based and share-based calculations.
- Tracking balances between group members.
- Simplifying debts to reduce the number of repayments.
- Recording repayments and maintaining expense history.
- Receipt scanning and itemisation among its additional features.

**Analysis in relation to GUILD:**

Splitwise already provides extensive expense-management functionality. It is a strong solution for groups that want to maintain a continuing record of shared expenses.

However, the initial GUILD concept focuses on a more immediate outing-based workflow: entering or scanning a merchant bill, selecting participants, calculating contributions and preparing reimbursement requests.

For the initial target group, the opportunity being explored is to make these steps feel like one connected activity rather than a separate expense-recording task.

This is a workflow hypothesis based on personal experience, not evidence that Splitwise is unsuitable for all small groups.

### 4.2 Solution Two — Google Pay: Split Bills

**Official Help Page:** https://support.google.com/pay/india/answer/11420982?hl=en-IN

Google Pay India provides a feature for splitting group expenses and requesting money from selected members.

Its documented capabilities include:

- Creating a bill for a group.
- Selecting members who should contribute.
- Requesting money from group members.
- Viewing who has paid and who still owes money.
- Tracking unpaid, partially paid and paid bill statuses.
- Making payments through Google Pay.

Google Pay also supports group expense tracking, including amounts owed by users, amounts owed to users and settled expenses.

**Analysis in relation to GUILD:**

Google Pay provides a useful combination of payment functionality and group expense coordination.

GUILD explores a different application-centred workflow that begins with merchant QR scanning or manual bill entry and offers several splitting methods, including equal, custom, percentage-based and item-wise splitting.

It also explores flexible partial contributions and a separate group ledger.

These differences describe the intended prototype workflow; they do not imply that Google Pay lacks all group expense-management capabilities.

### 4.3 Comparative Analysis

| Capability                                 | Splitwise                           | Google Pay                                 | GUILD Prototype              |
| ------------------------------------------ | ----------------------------------- | ------------------------------------------ | ---------------------------- |
| Group expense tracking                     | Yes                                 | Yes                                        | Yes, locally                 |
| Equal splitting                            | Yes                                 | Yes                                        | Yes                          |
| Unequal/custom splitting                   | Yes                                 | Documented bill splitting                  | Yes                          |
| Percentage splitting                       | Yes                                 | Not established by cited documentation     | Yes                          |
| Item-wise splitting                        | Available as itemisation feature    | Not established by cited documentation     | Yes                          |
| Contribution tracking                      | Yes                                 | Yes                                        | Yes, locally                 |
| Partial contribution workflow              | Expense/payment tracking            | Partial bill status                        | Flexible local contributions |
| Merchant QR scanning as starting workflow  | Not the central documented workflow | UPI QR payment supported                   | Yes                          |
| Android UPI payment handoff                | Payment options vary                | Native payment functionality               | External UPI app handoff     |
| Automatic verified payment status in GUILD | Not applicable                      | Google Pay manages its own payment records | Not implemented              |

**Interpretation:**

The comparison demonstrates that expense splitting and balance tracking are already established capabilities.

GUILD's proposed differentiation is the combination of merchant QR-based bill entry, multiple splitting methods, flexible contribution records and reimbursement coordination in a focused mobile experience.

The comparison is based on publicly documented product features and the current GUILD prototype. It is not a controlled usability or performance comparison.

## 5. Technology and Payment Context

### 5.1 UPI QR Codes

UPI QR codes are commonly used in merchant payment workflows. The National Payments Corporation of India (NPCI) explains that merchant information, including the merchant UPI ID and potentially the transaction amount, can be encoded in a QR-based integration.

Official reference: https://www.npci.org.in/what-we-do/upi/faqs

This makes QR scanning a relevant starting point for GUILD.

The application can read supported UPI payment information and present it for confirmation or editing. However, reading a QR code is not the same as completing or verifying a payment.

### 5.2 Payment Coordination

GUILD is designed around a reimbursement coordination model.

One member can pay the merchant, while other members contribute their respective shares to the organiser.

The application can prepare payment requests and hand off payment information to compatible UPI applications. The actual payment must still be authorised by the user.

### 5.3 Payment Transparency and Safety

A reliable expense application should distinguish between:

- **Pending:** No contribution has been recorded.
- **Reported:** A member has indicated that a payment was made, but it has not been independently verified.
- **Verified:** A payment has been confirmed through an appropriate verification mechanism.
- **Partially settled:** Some of the required amount has been contributed.
- **Fully settled:** The recorded obligation has been completed.

This distinction is important because opening a UPI application or receiving a manual confirmation does not independently prove that money was transferred successfully.

## 6. Proposed Solution — GUILD

GUILD is a native Android application designed to simplify shared expense coordination among small groups of friends.

Its objective is to connect the steps involved in creating a shared expense, calculating contributions, communicating requests and tracking settlement progress.

### 6.1 Core Features

**1. QR-Based Bill Entry**

Users can scan a merchant UPI QR code to read supported payment details. They can also enter or edit bill information manually.

**2. Multiple Expense-Splitting Methods**

The prototype supports:

- Equal splitting.
- Custom contribution amounts.
- Percentage-based splitting.
- Item-wise splitting.
- Flexible contribution tracking.

**3. Friend and Group Management**

Users can maintain locally saved friends and reusable groups to make creating future expenses easier.

**4. Reimbursement Requests**

The application prepares personalised payment-request messages that users can share through Android's native share sheet, including WhatsApp when available.

**5. UPI Application Handoff**

Users can open a compatible UPI application with supported payment information. They must review and authorise the transaction themselves.

**6. Flexible Contributions**

Members can record contributions in parts instead of being restricted to one full contribution. The application calculates the remaining amount without silently redistributing unpaid balances.

**7. Group Settlement Ledger**

The ledger presents recorded contributions, outstanding amounts and settlement summaries for group expenses.

### 6.2 Expected Benefits

The proposed workflow aims to:

- Reduce manual expense calculations.
- Make individual contributions easier to understand.
- Provide a clearer record of outstanding amounts.
- Make reimbursement requests more organised.
- Support different ways of dividing a bill.
- Reduce the coordination effort involved in everyday group outings.

These are intended benefits and should be evaluated through actual user testing.

## 7. Technical Scope and Current Limitations

The current GUILD prototype is built using React Native, Expo, TypeScript and Expo Router.

The prototype uses local device storage for friends, groups, expense sessions and contribution records.

The following limitations are important:

1. The current prototype does not use a central backend for synchronising information across devices.
2. Friend records are locally stored and do not automatically create online user accounts.
3. Sharing a request through WhatsApp or another application requires the user to select the recipient and send the message.
4. UPI handoff does not mean that the payment has been completed.
5. Payment reports are not independently verified by a payment-provider integration.
6. The prototype does not provide automatic bank-account access or automatic payment settlement verification.
7. Receipt OCR and automatic receipt extraction are not currently implemented.

These limitations define the current scope and distinguish implemented functionality from possible future development.

## 8. Research Findings and Design Direction

The initial research identifies three important aspects of the problem.

**Finding 1 — Expense calculation is only one part of the problem.**

Even when a bill can be divided mathematically, the group still needs to communicate each person's share and coordinate reimbursement.

**Finding 2 — Existing applications already solve many parts of the problem.**

Splitwise and Google Pay provide expense-splitting and tracking capabilities. Therefore, GUILD should focus on its workflow, usability and integration of relevant steps instead of claiming that existing solutions do not exist.

**Finding 3 — Payment status must be represented accurately.**

A contribution request, a user-reported payment and a verified transaction are different states. A trustworthy prototype must not confuse them.

### Resulting Design Direction

Based on these findings, GUILD follows a mobile-first design approach centred on:

- Quick expense creation.
- Flexible and transparent bill splitting.
- Clear contribution records.
- Simple reimbursement communication.
- Honest payment-status representation.

## 9. Further Research Required

The initial research is based on personal experience and official product documentation. Additional research is required before making broader conclusions.

The next activities should include:

1. Observing a real group expense-sharing situation.
2. Speaking with actual users about how they currently divide bills.
3. Identifying common difficulties in collecting contributions.
4. Collecting genuine expense-related records or observations.
5. Testing the application with users and recording their feedback.
6. Evaluating whether the proposed workflow reduces confusion and coordination effort.

These activities will help determine whether the proposed solution addresses a recurring problem beyond the initial personal experience.

## 10. References

**[1] Splitwise — Official Website.**  
https://www.splitwise.com/  
Used to understand existing group expense management, splitting methods, balance tracking and debt simplification features.

**[2] Google Pay India — Split Bills Help Documentation.**  
https://support.google.com/pay/india/answer/11420982?hl=en-IN  
Used to understand group bill creation, member selection, reimbursement requests and payment-status tracking.

**[3] Google Pay India — Track Group Expenses.**  
https://support.google.com/pay/india/answer/12025420?hl=en-IN  
Used to examine group expense summaries, amounts owed and settled balances.

**[4] National Payments Corporation of India — UPI Frequently Asked Questions.**  
https://www.npci.org.in/what-we-do/upi/faqs  
Used to understand merchant QR-based UPI payment information and the role of QR codes in payment initiation.

---

## Research Status

This document represents the initial problem research and solution analysis for GUILD.

The problem discovery is grounded in personal experience, while the existing-solution analysis uses official product documentation. Structured fieldwork, additional user feedback and practical evaluation remain necessary to validate the proposed solution.
