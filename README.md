# GUILD

**Together. Sorted.** A native-feeling Android app for coordinating shared expenses. Built with Expo, React Native, TypeScript and Expo Router.

## Requirements

- Node.js 22.13+ (Node 22 LTS recommended)
- Android Studio with an Android emulator, or an Android phone with Expo Go
- npm

## Run on Android

```bash
npm install
npx expo install --fix
npx expo install --check
npm run android
```

Alternatively run `npx expo start` and scan the Expo Go QR code with an Android device. Camera scanning needs camera permission and should be tried on a physical device for the most reliable results. The first Android run downloads the Expo development dependencies as needed.

## Checks

```bash
npm run typecheck
npm test
```

The tests cover equal/custom split arithmetic, UPI QR parsing and payment state transitions.

## What’s included

- Four primary tabs: Home, Groups, Activity and Profile.
- Camera QR scanning with permission handling, UPI parameter parsing, confirmation/editing, and malformed-code feedback. Scanning never starts a payment.
- Equal and custom shares with cent-level remainder distribution and exact total validation.
- Locally saved friends, groups, profile, sessions and payment-request states using AsyncStorage.
- Friend and group creation/editing/removal, including reusable group selection in a new split.
- Invite Friend opens Android's native share sheet with a clear, unique conversation reference. The organiser chooses a recipient and sends the message; it does not create an account or claim delivery/acceptance.
- Android share sheet payment invitations, UPI deep-link handoff, and explicit “payment reported · unverified” state.
- Sessions remain pending/reported until a future payment-provider integration can legitimately verify settlement.

## Data and provider boundary

Initial data is stored only on the device. Friend IDs are local storage keys, not backend-generated account IDs. There is no backend, bank connection, payment provider, settlement verification or automatic WhatsApp delivery. Invite and payment requests open the Android system chooser with prefilled text; the organiser chooses where and to whom to send it. UPI handoff requires a valid organiser UPI ID and a compatible installed app. GUILD never stores UPI PINs, OTPs or banking passwords.

No environment variables or secret credentials are required for the local app.
