# Spec: Site menu

**Milestone:** M4 follow-up · **Status:** Draft

## 1. Why

As a traveller, I want a simple site menu so I can learn what the planner does, find answers and contact information, and see that login is upcoming.

## 2. Done when

- [ ] I can open and close the dropdown using a keyboard, mouse, or touch.
- [ ] I see **About**, **Contact Us**, **FAQ**, and **Login** in the dropdown.
- [ ] About and FAQ open readable sections on the home page. Contact Us shows the public address or link supplied by the site owner.
- [ ] Login displays **Coming soon**.

## 3. Not now

Proposed for approval: authentication, accounts, and a contact form that sends messages.

## 4. Plan

- Add a **Menu** button to the home page header with a dropdown that closes when an item is selected or Escape is pressed.
- Link About, Contact Us, and FAQ to short sections that describe the planner, show the owner's contact channel, and answer common questions about the existing features.
- Show **Login** with a **Coming soon** label. Keep the menu usable on small screens and when navigating with Tab.

## 5. Tasks

- [ ] Add the dropdown and connect it to the information sections.
- [ ] Check keyboard and touch interaction, section links, and the upcoming login label.
- [ ] Run lint and the no-key production build and review the critic checklist.
