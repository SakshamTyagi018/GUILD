# GUILD – AI Development Conversation

**Project:** GUILD – Together. Sorted.  
**Technology:** React Native, Expo, TypeScript, Expo Router  
**Conversation Type:** Reconstructed AI-assisted development record

---

## Conversation 01 – Project Vision and Product Requirements

**USER:**

I want to build a proper Android application called GUILD. It should not look or behave like a basic website. The goal is to solve the problem of managing shared expenses when friends go out together.

In real situations, one person often pays the complete bill, and the others need to reimburse that person. Calculating individual shares, remembering who has paid and managing partial contributions can become confusing.

I want the application to provide a complete group expense coordination experience. Help me establish the product requirements before implementation. Think about actual users, their workflows, edge cases and the features that would make the application useful.

**AI:**

The application should be designed around a complete expense lifecycle rather than a single bill-splitting calculation.

The proposed product structure is:

1. **Home:** Overview of groups, pending contributions and recent activity.
2. **Groups:** Create and manage groups and their shared expenses.
3. **Expense creation:** Enter the bill amount, payer and participating members.
4. **Split calculation:** Support equal, custom, percentage and item-wise allocation.
5. **FlexPay:** Allow members to record partial contributions.
6. **Activity:** Maintain a history of recorded expense and contribution events.
7. **Profile:** Provide user-level information and application preferences.

The key design principle should be clarity. Users must understand the original bill, their calculated share, recorded contributions and remaining amount without confusing these different values.

---

## Conversation 02 – Technology Selection and Architecture

**USER:**

I want this to be a native-feeling Android app. I am considering React Native and Expo. I also want the codebase to remain organised because the application will have multiple screens and several interconnected features.

Suggest a suitable architecture. Avoid unnecessary backend infrastructure and dependencies at the prototype stage.

**AI:**

React Native with Expo and TypeScript is a reasonable choice for this prototype.

Recommended architecture:

- Expo Router for file-based navigation.
- TypeScript for structured data and type checking.
- Reusable UI components for consistent presentation.
- Separate modules for expense calculations and payment coordination.
- Local persistence for the prototype.
- A clearly defined boundary between recorded payment information and verified transactions.

The project should avoid putting all application logic inside individual screen files. Calculation utilities and data transformations should remain separate wherever practical.

A backend can be introduced later when authentication, cloud synchronisation and multi-device collaboration become necessary.

---

## Conversation 03 – Interface and User Experience

**USER:**

The application must look polished and professional. I do not want a generic dashboard with randomly placed cards.

I want a consistent visual system across Home, Groups, Activity and Profile. The most important actions should be easy to understand. Review the information hierarchy and suggest how to avoid clutter.

**AI:**

The interface should establish a consistent hierarchy across all four navigation areas.

The Home screen should prioritise the most useful information instead of displaying every available metric.

The Groups screen should make it easy to identify a group and understand its shared expense activity.

The Activity screen should distinguish expense creation, contribution records and settlement-related events.

The Profile screen should remain focused on account-level information and settings.

Spacing, typography, icon placement and component behaviour should remain consistent.

During implementation, visual validation should happen on an actual Android device because some layout issues may not be apparent from static code inspection.

---

## Conversation 04 – Expense Splitting Logic

**USER:**

The application needs more than equal splitting. Different groups divide bills differently, so I want equal, custom, percentage-based and item-wise splitting.

Explain the calculation requirements and important edge cases before implementing the logic.

**AI:**

Each split type should have its own validation rules.

**Equal splitting:** Divide the total bill among the selected participants. Handle currency rounding so the allocated shares reconcile with the original total.

**Custom splitting:** Allow the organiser to enter individual amounts and validate that the allocations match the bill total.

**Percentage splitting:** Validate the percentage distribution and calculate individual shares from the total.

**Item-wise splitting:** Associate bill items with selected participants and calculate the resulting allocations.

Important validation cases include:

- Empty participant lists.
- Zero or negative amounts.
- Invalid percentage totals.
- Rounding differences.
- Missing item assignments.
- Allocations exceeding the original bill.

The application should avoid silently accepting inconsistent totals.

---

## Conversation 05 – Group Management and FlexPay

**USER:**

I want users to coordinate contributions without requiring everyone to pay their complete share immediately.

The application should support partial contributions and provide a clearer view of how much each person has contributed.

Help me define the FlexPay workflow.

**AI:**

FlexPay should distinguish between the original calculated share and the amount recorded as contributed.

For each participant, the application should maintain:

- Original allocated share.
- Recorded contribution amount.
- Remaining amount based on recorded information.
- Relevant contribution history.

For example, if a person's calculated share is ₹300 and they record a contribution of ₹100, the remaining amount shown by the application would be ₹200.

This is a record-keeping calculation, not independent confirmation that a payment occurred.

The interface should clearly communicate that contributions are recorded based on user-provided information.

---

## Conversation 06 – QR Scanning and UPI Workflow

**USER:**

I want GUILD to support scanning merchant UPI QR codes. The application should be able to read available merchant information and use it in the expense workflow.

Explain the implementation considerations and avoid claiming that scanning a QR code verifies a payment.

**AI:**

QR scanning should be separated into three stages:

1. Reading the QR content.
2. Parsing supported merchant information.
3. Passing the parsed information to the expense workflow.

The application should validate the information before using it.

Merchant information and transaction confirmation are separate concepts. Reading a QR code does not establish that a payment has been completed.

The prototype should therefore communicate the distinction between merchant details, payment handoff and user-recorded payment status.

---

## Conversation 07 – Debugging Merchant Information Transfer

**USER:**

I identified a problem in the QR workflow.

The QR parsing utility returns `payeeName`, but the split screen reads `name`. This means the merchant name may not appear correctly after scanning.

Review the data flow and explain the correct way to resolve this inconsistency.

**AI:**

The issue is a mismatch in the property contract between the producer and consumer.

The parsing utility and split screen need to agree on the same property name.

There are two reasonable approaches:

- Update the consumer to read the existing `payeeName` property.
- Define a consistent internal data structure and map the parsed QR response into it before passing it to the screen.

The second approach is preferable when multiple modules consume the same information.

After correcting the mismatch, test the complete flow rather than checking only whether the parser returns the expected value.

---

## Conversation 08 – Testing and Interface Review

**USER:**

The application is running on my Android phone. I have reviewed the interface and captured screenshots.

Some interface elements appeared to overlap, so I want to ensure that icons, navigation controls and important information remain visible.

What should I validate before considering the interface complete?

**AI:**

Review the application in its actual device environment.

Important checks include:

- Navigation controls remain visible.
- Icons do not overlap other interactive elements.
- Text remains readable.
- Cards maintain consistent spacing.
- Screen transitions preserve the expected information.
- Empty and populated states are handled properly.
- Important buttons remain accessible.

A screenshot can help document the interface, but interactive testing is necessary to validate actual behaviour.

---

## Conversation 09 – Development Environment and Troubleshooting

**USER:**

During development, some troubleshooting suggestions involved additional commands and setup operations.

I want to avoid changing a working environment unnecessarily. How should I approach debugging when an application issue occurs?

**AI:**

Start by identifying the exact failure and reproducing it.

Use the following sequence:

1. Capture the actual error message.
2. Identify the file and operation associated with the error.
3. Check whether the problem is related to application logic, dependencies or environment configuration.
4. Prefer the smallest targeted change.
5. Run the relevant test or application workflow again.
6. Verify that the change did not introduce a regression.

Avoid installing additional packages or changing network configuration unless the evidence indicates that such a change is required.

---

## Conversation 10 – Project Documentation and Python Expense Analysis

**USER:**

The assignment requires a research document, fieldwork documentation, a CSV file, working code that reads the CSV, a README and a demonstration recording.

I want the repository to explain both the mobile application and the expense-analysis script.

Help me organise the documentation and explain what the Python script should demonstrate.

**AI:**

The repository should separate application implementation from assignment documentation.

The Python script should read the CSV file using Python's CSV functionality and calculate useful summaries.

Potential outputs include:

- Number of records.
- Total recorded expense amount.
- Average bill amount.
- Payer-wise totals.
- Category-wise totals.
- Recent records.

The README should explain how to run the application and the analysis script.

The dataset's origin must be stated accurately. Demonstration data must not be represented as verified field observations.

---

## Conversation 11 – Git and GitHub Deployment

**USER:**

The application and documentation are ready to be organised in a Git repository. I want to publish the project in a public GitHub repository.

Guide me through staging the required files, reviewing Git status, committing and connecting the remote repository.

**AI:**

A controlled Git workflow is preferable.

First, review the project files and ensure environment files and generated dependencies are excluded through `.gitignore`.

Then stage the intended deliverables and review `git status` before committing.

After creating the public GitHub repository, connect it as the `origin` remote.

The local branch can then be pushed using the appropriate Git command.

Authentication should use Git Credential Manager or another supported GitHub authentication method rather than a normal account password.

---

## Conversation 12 – Authentication and Successful Push

**USER:**

The first push attempt failed with an authentication error stating that password authentication is not supported.

Git Credential Manager is installed. How should I authenticate and retry?

**AI:**

Use Git Credential Manager's GitHub login flow.

Complete the browser-based authentication and authorise Git Credential Manager.

After authentication, retry the push command.

The successful push should confirm that the local branch is tracking the corresponding remote branch.

**USER:**

The push completed successfully. GitHub reports that 78 objects were enumerated and written, with the master branch successfully tracking `origin/master`.

**AI:**

That confirms the initial upload completed.

The next verification should be performed on GitHub itself. Check the README, source files, screenshots, demonstration video and documentation.

Also verify that the repository is publicly accessible and that all linked assets use the correct filenames.

---

## Final Development Summary

The GUILD development process covered product planning, mobile application architecture, user-interface implementation, expense splitting, group coordination, partial contributions, QR information handling, debugging, testing and GitHub deployment.

AI assistance was useful for structuring technical work and investigating implementation issues. However, its suggestions required independent verification.

The project also demonstrated the importance of documenting prototype limitations honestly. Local storage, unverified payment records and incomplete production infrastructure should not be described as fully implemented production features.

**End of reconstructed development conversation.**
