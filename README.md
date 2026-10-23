# Neural Atlas

An iOS-first React Native app for studying neural networks and deep learning
through interactive simulations. Its secondary purpose is to be a reference
implementation of a **scroll-driven status bar**:

- **At rest**, the status bar sits on the brand-coloured hero, with light
  (white) time, signal, Wi-Fi and battery icons.
- **After scrolling down**, the area behind the status bar turns white and the
  icons switch to dark so they stay visible.

| Home at rest | Home scrolled | Topic at rest | Topic scrolled |
| :---: | :---: | :---: | :---: |
| ![](docs/screenshots/home-hero.jpg) | ![](docs/screenshots/home-scrolled.jpg) | ![](docs/screenshots/topic-hero.jpg) | ![](docs/screenshots/topic-scrolled.jpg) |

## Curriculum

Each chapter has a live simulation, study notes, a key formula, takeaways and a quiz.

| # | Topic | Simulation |
| --- | --- | --- |
| 01 | The Perceptron | Drag weights and bias to move the decision line, or let the perceptron rule learn it |
| 02 | Activation Functions | The curve morphs between ReLU, sigmoid, tanh, leaky ReLU and GELU; a draggable probe shows f(x) and f′(x) |
| 03 | Forward Propagation | Signals flow layer by layer; softmax outputs update live |
| 04 | Backpropagation | Step through the forward and backward passes on a computational graph |
| 05 | Gradient Descent | A ball rolls on a double-well loss; compare plain GD with momentum and see what a high learning rate does |
| 06 | Training Playground | A real MLP trains on the phone; a decision heat-map and loss curve update as it learns (XOR, circle, moons, spiral) |
| 07 | Convolutions | A 3×3 kernel sweeps an image; tap any output cell to see its sum |
| 08 | Attention | Attention arcs for a sentence, with a softmax temperature slider |

## How the status bar works

The status bar behaviour is implemented entirely in React Native and
Reanimated, with no Swift or Java.

- **`src/hooks/useScrollStatusBar.ts`**
  - An animated scroll handler tracks the scroll offset on the UI thread.
  - A `useAnimatedReaction` notices when the offset crosses the threshold
    (the point where the hero has slid under the top chrome). It then calls
    RN's `StatusBar.setBarStyle('dark-content' | 'light-content', true)`
    through `scheduleOnRN`.
  - On screen focus it reapplies the style, so navigating back restores the
    right style for that screen's scroll position.
- **`src/components/ScrollChrome.tsx`**
  - A white Reanimated `View` behind the status bar, plus a compact header
    row, fades in over the same scroll range. iOS has no status bar
    background colour, so this view supplies one.
  - It also renders an invisible `status-bar-probe` element whose
    accessibility label reports the current style, for UI tests.

Configuration only, not native code:

- `Info.plist` sets `UIViewControllerBasedStatusBarAppearance = NO`, which RN's
  `StatusBar` API needs to control the bar app-wide.
- `Info.plist` also sets `UIStatusBarStyle = LightContent`, so the launch frame
  already has light icons over the indigo launch screen.

## Stack

The core versions match `tpp-mobile-rn`.

| Package | Version |
| --- | --- |
| react-native | 0.82.0 (New Architecture, Hermes) |
| react | 19.1.1 |
| react-native-reanimated | 4.1.3 |
| react-native-worklets | 0.6.1 |
| react-native-screens | 4.18.0 |
| react-native-safe-area-context | 5.6.1 |
| react-native-gesture-handler | 2.28.0 |
| react-native-svg | 15.14.0 |
| @react-navigation/native / native-stack | 7.5.1 / 7.21.0 |

Typography is Instrument Serif for display text and Inter for UI text, both
bundled under `assets/fonts` with their OFL licences. Design references are in
[`docs/inspiration`](docs/inspiration/README.md).

## Getting started

Requirements: Node ≥ 22.12, Xcode 26+, CocoaPods.

```sh
npm install
npm run pods            # bundle exec pod install
npm start               # Metro
npm run ios             # or open ios/NeuralAtlas.xcworkspace in Xcode
```

### Running on a physical iPhone

Use a Release build so the JS bundle ships inside the app and Metro isn't needed:

```sh
cd ios
xcodebuild -workspace NeuralAtlas.xcworkspace -scheme NeuralAtlas \
  -configuration Release -destination 'id=<DEVICE_UDID>' -derivedDataPath build \
  DEVELOPMENT_TEAM=<TEAM_ID> -allowProvisioningUpdates -allowProvisioningDeviceRegistration
xcrun devicectl device install app --device <DEVICE_UDID> \
  build/Build/Products/Release-iphoneos/NeuralAtlas.app
```

With a free (Personal Team) account, trust the developer once on the phone
under **Settings → General → VPN & Device Management**. Free-team builds expire
after 7 days.

## Testing

```sh
npm test                # Jest: datasets, MLP training, gradient checks, activation maths
npm run typecheck
npm run lint
```

### End-to-end status bar test (Appium)

`e2e/status-bar.e2e.mjs` drives the app with Appium (XCUITest) on a simulator
or device. At each step it checks both the in-app probe and the real
status-bar pixels in a screenshot:

- **At rest:** the background is the brand colour and the clock glyphs are lighter than it.
- **After scrolling:** the background is white and the clock glyphs are darker than it.

It runs this on the home and topic screens, then checks that the right style
comes back after navigating back.

```sh
npm run e2e:server      # terminal 1: local Appium (XCUITest driver lives in ./.appium)
UDID=<sim-or-device-udid> APP=<path/to/NeuralAtlas.app> npm run e2e:ios
# For a real device, also set XCODE_ORG_ID=<TEAM_ID> so WebDriverAgent can be signed.
```

First-time setup of the driver:
`APPIUM_HOME=./.appium npx appium driver install xcuitest`.
Screenshots are written to `e2e/artifacts/` (gitignored).

## Project layout

```
src/
  hooks/useScrollStatusBar.ts   scroll → status bar style (the core of this repo)
  components/                   ScrollChrome, NeuralHero, Slider, Segmented, Quiz, …
  screens/                      HomeScreen, TopicScreen
  simulations/                  one file per interactive chapter
  lib/                          math + a tiny MLP (tanh/sigmoid, BCE, full-batch GD)
  data/topics.ts                curriculum content
  theme/                        colour, type, spacing and motion tokens
e2e/                            Appium end-to-end tests
docs/                           inspiration board and screenshots
```

## Conventions

Commits follow [Conventional Commits](https://www.conventionalcommits.org/):
`feat:`, `fix:`, `chore:`, `test:`, `docs:`, `style:`, with an optional scope,
for example `feat(sim): …`.
