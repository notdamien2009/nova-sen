# Local test checklist

Extract the zip to your Desktop (it makes `C:\Users\PC Deals\Desktop\routine-studio-v2`), double-click **RUN_SITE.bat**, and wait for http://localhost:3000 to open. Tick each box as you go. Test on the PC first. To test on a phone, open the same address in Chrome with the device toolbar, or see the note at the bottom.

## 1. Landing page — http://localhost:3000
- [ ] Logo, "Calmer mornings, one picture at a time." and the phone + chart picture show.
- [ ] "Make a routine — it's free" opens the studio.
- [ ] "See how it works" scrolls to the 3 steps.
- [ ] The FAQ questions open and close.
- [ ] The footer links work: Studio, How it works, Pricing, Privacy, FAQ.

## 2. Studio — /studio
- [ ] The top shows "Morning routine", **Start routine**, **First / Then** and the 4 routine tiles with pictures.
- [ ] Tap **Bedtime**. It switches straight away, a "Switched to Bedtime" message with **Undo** appears, and "My routines & family" still says **1 saved**.
- [ ] Add **Snack** from the library, then tap **Morning**. A box asks before switching. Try each choice:
  - **Switch routine** replaces the steps.
  - **Keep this one and add as new** makes a second saved routine.
  - **Keep editing** closes the box.
- [ ] Move a step up and down, remove one, then press **Undo**.
- [ ] Set Breakfast's timer to **1 min**, reload the page, and check it's still 1 min.
- [ ] The library shows 12 popular cards. Open **Learning**: Maths, English, Science, Art and Music all have different pictures.
- [ ] Search "bus" and **Bus ride** appears.
- [ ] Open **More tools → Make your own card**. Type a name, pick a symbol, then tap Create. It joins the routine and appears under "My cards".
- [ ] Open **More tools → Change wording or use your own photos**, add a photo to one step, then switch it back with "Use picture".
- [ ] Open **More tools → Share this routine** and copy the link. Open it in a new tab: you see "shared routine", and your saved routines are unchanged until you press **Save a copy**.
- [ ] Each display option changes the look: **Light, Dark, High contrast, Low sensory**.

## 3. Child mode
- [ ] Press **Start routine**. There's no header or tabs, just Now / Next / Then, progress dots, a soft timer bar with no numbers, and a big **Done**.
- [ ] When the 1-minute bar fills, it says "tap Done when you are ready". It does not move on by itself.
- [ ] **Calm Reset** shows the pause screen, and "Back to the routine" returns to the same step.
- [ ] Press Done through every step. You should see **All done**, "Morning is finished. That is enough.", Start again and Back to parent.
- [ ] The **Parent** button (top right) goes back to the builder.
- [ ] With "Read aloud" ticked in More tools → Child mode options, a Read aloud button appears and speaks.

## 4. First / Then
- [ ] Press **First / Then** (no header or tabs). Press Done with First, then Done with Then, and you should see **Both done**.
- [ ] Remove steps until only one is left, then press First / Then. A friendly message asks for two steps, and nothing crashes.

## 5. Print — Print button, or /print
- [ ] There are 4 layouts: List, Strip, Cut-out cards and First / Then. The preview changes for each one.
- [ ] "Print this page" opens the print preview on A4 with big pictures and no buttons. Tick **Background graphics** to get the coloured tiles.

## 6. Pricing, sign-in and privacy
- [ ] **/pricing** shows Free £0 and Family £3.99/month or £29/year. The Family button says **Coming soon** and can't be clicked, and the box below says "not collecting email addresses yet".
- [ ] **/login** (Sign in in the top menu) says **Accounts are on the way**, with buttons to the studio and pricing.
- [ ] **/privacy** reads in plain English: on your device, no tracking, no ads.
- [ ] A made-up address like /hello shows the friendly "Change of plan" page.

## 7. Phone check
- [ ] Every page fits the width with no sideways scrolling: Chrome → F12 → device toolbar → iPhone 12 Pro.
- [ ] To use a real phone on the same Wi-Fi, run `npm run dev -- -H 0.0.0.0` and open `http://<your-PC-IP>:3000` on the phone. Find your IP with `ipconfig`. Windows may ask to allow Node through the firewall.

## 8. Your old routines (if you used the first version on this PC)
- [ ] Open http://localhost:3000/studio in the **same browser** you used before. Your old routine is still there, now with the new pictures.
