# 08. App layout and theme

**Status:** Done
**PRD:** none

## Purpose
Gives every screen the same navigation, style and behaviour on any device.

## Behaviour
- Routes: `/` for Schedule and `/compare` for Compare. Unknown addresses go to Schedule.
- The sidebar becomes a bottom bar on phones.
- The theme follows the device until the user switches it; the choice is remembered in that browser.
- The design takes inspiration from BoldDesk's public screens. It uses no BoldDesk logo, name or code.

## Scenarios
- **Given** the dark theme was chosen, **when** the page reloads, **then** it stays dark.
- **Given** a phone-sized screen, **when** a page opens, **then** it does not scroll sideways.

## Code
| File | Role |
|---|---|
| [app.ts](../src/app/app.ts) | Layout and theme switch |
| [app.routes.ts](../src/app/app.routes.ts) | Routes |
| [styles.css](../src/styles.css) | Colours and shared controls |
| [icon.ts](../src/app/shared/icon.ts) | Icons |

Use the colour variables in `styles.css` instead of fixed colours, so that new screens work in both themes.

## Tests
Routes are used by the screen tests. The theme switch has no automated test.

## Ways to extend
To add a screen: create the component, add its route, then add a link in [app.html](../src/app/app.html).
